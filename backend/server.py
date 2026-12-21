import base64
import datetime
import jwt
from flask import Flask, request, jsonify, session, make_response, Response
from flask_cors import CORS, cross_origin
import os
from dotenv import load_dotenv
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
from functools import wraps
import hashlib

load_dotenv()

app = Flask(__name__)

CORS(app, origins=["http://localhost:3000", "http://localhost:5173"], supports_credentials=True)
#CORS(
#    app,
#    supports_credentials=True,
#    resources={r"/*": {"origins": "http://localhost:3000"}},
#    allow_headers=["Content-Type", "Authorization"]
#)

app.secret_key = os.getenv("JWT_SECRET", "demo-only-change-this-secret")
app.config['SESSION_TYPE'] = 'filesystem'

hostName = "localhost"

create_table_images = """
CREATE TABLE images (
    id SERIAL PRIMARY KEY,
    description TEXT NOT NULL,
    file_data BYTEA NOT NULL,
    userId BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE
)
"""

create_table_users = """
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL
)
"""

DATABASE_URL = os.getenv("DATABASE_URL")
ACCESS_TOKEN_MINUTES = 15
REFRESH_TOKEN_DAYS = 7

def create_access_token(user_id):
    return jwt.encode({
        "userid": user_id,
        "type": "access",
        "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(minutes=ACCESS_TOKEN_MINUTES),
    }, app.secret_key, algorithm="HS256")

def create_refresh_token(user_id):
    return jwt.encode({
        "userid": user_id,
        "type": "refresh",
        "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=REFRESH_TOKEN_DAYS),
    }, app.secret_key, algorithm="HS256")

def auth_response(user_id, status=200):
    response = jsonify({"success": True, "token": create_access_token(user_id)})
    response.set_cookie(
        "refresh_token",
        create_refresh_token(user_id),
        httponly=True,
        secure=os.getenv("COOKIE_SECURE", "false").lower() == "true",
        samesite="Lax",
        max_age=REFRESH_TOKEN_DAYS * 24 * 60 * 60,
        path="/",
    )
    return response, status

def connection():
    
    try:
        conn = psycopg2.connect(DATABASE_URL)
        print("Database connection established")
        return conn
    except psycopg2.Error as err:
        print(err)
        exit(1)
        

#conn = connection()
#cur = conn.cursor()

#cur.execute(create_table_images)
#conn.commit()
#conn.close()

# Magic code, that checks, if the user is logged in
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if request.method == "OPTIONS":
            return f(*args, **kwargs)

        token = None
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

        if not token:
            return jsonify({'error': 'token is missing'}), 403

        try:
            payload = jwt.decode(token, app.secret_key, algorithms=["HS256"])
            if payload.get("type") != "access":
                return jsonify({'error': 'access token required'}), 401
            user_id = payload.get("userid")
            if not user_id:
                return jsonify({'error': 'token missing userid'}), 403
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'token is expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'token is invalid'}), 401

        return f(user_id, *args, **kwargs)  # välitetään user_id seuraavaan funktioon
    return decorated

@app.route("/refresh", methods=["POST"])
def refresh_token():
    token = request.cookies.get("refresh_token")
    if not token:
        return jsonify({"error": "refresh token is missing"}), 401
    try:
        payload = jwt.decode(token, app.secret_key, algorithms=["HS256"])
        if payload.get("type") != "refresh" or not payload.get("userid"):
            raise jwt.InvalidTokenError
    except jwt.InvalidTokenError:
        response = jsonify({"error": "refresh token is invalid or expired"})
        response.delete_cookie("refresh_token", path="/", samesite="Lax")
        return response, 401
    return auth_response(payload["userid"])

@app.route("/logout", methods=["POST"])
def logout():
    response = jsonify({"success": True})
    response.delete_cookie("refresh_token", path="/", samesite="Lax")
    return response

@app.route("/deletePic/<int:pic_id>", methods=["DELETE"])
@token_required
def delete_pic(user_id, pic_id):
    conn = connection()
    cur = conn.cursor()

    # Varmistetaan että kuva kuuluu kyseiselle käyttäjälle
    cur.execute(
        "DELETE FROM images WHERE id = %s AND userId = %s RETURNING id",
        (pic_id, user_id)
    )
    deleted = cur.fetchone()
    conn.commit()
    conn.close()

    if deleted:
        return jsonify({"success": True, "message": "Picture deleted", "id": deleted[0]})
    else:
        return jsonify({"success": False, "message": "Picture not found or not yours"}), 404

    
@app.route("/deleteme", methods=["DELETE"])
@token_required
def deleteMe(user_id):
    
    conn = connection()
    cur = conn.cursor()
    
    cur.execute(f"SELECT * FROM images WHERE userid='{user_id}'")

    try:
        imgs = tuple(cur.fetchone())
    except:
        cur.execute(f"DELETE FROM users WHERE username='{user_id}'")
        conn.commit()
        conn.close()
        return jsonify({'success': True}), 204
    
    else:
        return jsonify({'success': False, 'message': 'There are pics by this user'}), 401

@app.route("/register", methods=["POST"])
def registerUser():
    data = request.get_json()
    
    secret_key = u'TOP_SECRET_KEY_FOR_MY_YOUR_AND_EVERYONES_EYES_ONLY'
    
    try:
        username = data["username"]
        email = data["email"]
        password = hashlib.sha512((secret_key + data["password"]).encode("UTF-8")).hexdigest()
    except:
        return jsonify({'success': False}), 401
    
    conn = connection()
    cur = conn.cursor()
    
    cur.execute("SELECT id FROM users WHERE username = %s", (username,))
    if cur.fetchone():
        conn.close()
        return jsonify({'success': False, 'error': 'username already exists'}), 409

    cur.execute(
        "INSERT INTO users (username, email, password) VALUES (%s, %s, %s) RETURNING id",
        (username, email, password),
    )
    user_id = cur.fetchone()[0]
    conn.commit()
    conn.close()
    return auth_response(user_id, 201)

@app.route("/login", methods=["POST"])
def loginUser():
    data = request.get_json()
    
    secret_key = u'TOP_SECRET_KEY_FOR_MY_YOUR_AND_EVERYONES_EYES_ONLY'
    
    try:
        username = data["username"]
        password = hashlib.sha512((secret_key + data["password"]).encode("UTF-8")).hexdigest()
    except:
        return jsonify({f"success": False}), 401

    conn = connection()
    cur = conn.cursor()
    cur.execute("SELECT id FROM users WHERE username = %s AND password = %s", (username, password))
    user = cur.fetchone()
    if not user:
        conn.close()
        return make_response('Could not Verify', 401, {'WWW-Authenticate': 'Basic realm ="Login Required"'})
    conn.close()
    return auth_response(user[0])

@app.route("/upload", methods=["POST"])
@token_required
def upload_file(user_id):
    file = request.files.get("file")
    description = request.form.get("description")

    if not file or not description:
        return jsonify({"error": "Missing file or description"}), 400

    binary_data = file.read()

    conn = connection()
    cur = conn.cursor()
    cur.execute(
        """INSERT INTO images (userId, description, file_data)
           VALUES (%s, %s, %s) RETURNING id""",
        (user_id, description, psycopg2.Binary(binary_data))
    )
    conn.commit()
    
    # get the ID of just created record
    id = cur.fetchone()[0]
    
    conn.close()
    
    return jsonify({'success': True, 'id': id, 'description': description, 'file_data': base64.b64encode(binary_data).decode("utf-8")}), 201


@app.route("/getUserPics", methods=["GET"])
@token_required
def get_user_pics(user_id):
    
    conn = connection()
    cur = conn.cursor()
    
    try:
        cur.execute(f"""SELECT * FROM images WHERE userId='{user_id}'""")
        data = cur.fetchall()
    except:
        conn.close()
        return jsonify({'success': False, 'message': 'Error with the database'}), 405
    
    conn.close()
        
    images = []
    for row in data:
        img_id = row[0]
        description = row[1]
        file_data = base64.b64encode(row[2]).decode("utf-8")  # memoryview → bytes → base64-string

        images.append({
            "id": img_id,
            "description": description,
            "file_data": file_data
        })

        
    return jsonify(images)

if __name__ == '__main__':
    app.run(host="0.0.0.0", port=5000, debug=False)
