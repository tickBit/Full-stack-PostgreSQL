import logging
import os
import time
from contextlib import closing

import psycopg2
from dotenv import load_dotenv


logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

MAX_ATTEMPTS = 30
RETRY_DELAY_SECONDS = 2
CONNECT_TIMEOUT_SECONDS = 3


def initialize_database(database_url):
    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            with closing(psycopg2.connect(database_url, connect_timeout=CONNECT_TIMEOUT_SECONDS)) as connection:
                with connection:
                    with connection.cursor() as cursor:
                        cursor.execute(
                            """
                            CREATE TABLE IF NOT EXISTS users (
                                id SERIAL PRIMARY KEY,
                                username VARCHAR(100) NOT NULL,
                                email VARCHAR(100) NOT NULL,
                                password VARCHAR(255) NOT NULL
                            )
                            """
                        )
                        cursor.execute(
                            """
                            CREATE TABLE IF NOT EXISTS images (
                                id SERIAL PRIMARY KEY,
                                description TEXT NOT NULL,
                                file_data BYTEA NOT NULL,
                                userid BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE
                            )
                            """
                        )
            logger.info("Database tables are ready.")
            return
        except psycopg2.OperationalError as error:
            # Connection/authentication errors with a server error code will not
            # be fixed by retrying. Errors without a code usually mean Postgres
            # is still starting or is not reachable yet.
            if error.pgcode or attempt == MAX_ATTEMPTS:
                logger.exception("Could not initialize the database.")
                raise
            logger.info(
                "Database is not ready (attempt %s/%s); retrying in %s seconds.",
                attempt,
                MAX_ATTEMPTS,
                RETRY_DELAY_SECONDS,
            )
            time.sleep(RETRY_DELAY_SECONDS)


def main():
    load_dotenv()
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise RuntimeError("DATABASE_URL must be set before initializing the database.")
    initialize_database(database_url)


if __name__ == "__main__":
    main()
