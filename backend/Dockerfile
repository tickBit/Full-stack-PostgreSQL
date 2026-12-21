FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip3 install --no-cache-dir -r requirements.txt

COPY init_db.py server.py ./

RUN useradd --create-home appuser
USER appuser

EXPOSE 5000

CMD ["sh", "-c", "python3 init_db.py && exec python3 server.py"]
