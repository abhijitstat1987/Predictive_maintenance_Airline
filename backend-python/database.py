"""MySQL Database Connection Pool"""

import mysql.connector
from mysql.connector import pooling
from config import config

_pool = None


def get_pool():
    global _pool
    if _pool is None:
        _pool = pooling.MySQLConnectionPool(
            pool_name="mypool",
            pool_size=20,
            pool_reset_session=True,
            host=config["db"]["host"],
            port=config["db"]["port"],
            user=config["db"]["user"],
            password=config["db"]["password"],
            database=config["db"]["database"],
            charset="utf8mb4",
            collation="utf8mb4_unicode_ci",
            autocommit=True,
        )
    return _pool


def get_connection():
    """Get a connection from the pool."""
    return get_pool().get_connection()


def get_raw_connection():
    """Get a raw connection without database selected (for migration)."""
    return mysql.connector.connect(
        host=config["db"]["host"],
        port=config["db"]["port"],
        user=config["db"]["user"],
        password=config["db"]["password"],
        charset="utf8mb4",
        collation="utf8mb4_unicode_ci",
    )


def query(sql, params=None):
    """Execute a query and return rows as list of dicts."""
    conn = get_connection()
    try:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(sql, params or ())
        rows = cursor.fetchall()
        cursor.close()
        return rows
    finally:
        conn.close()


def execute(sql, params=None):
    """Execute an INSERT/UPDATE/DELETE and return affected rows + lastrowid."""
    conn = get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute(sql, params or ())
        conn.commit()
        result = {"affected_rows": cursor.rowcount, "lastrowid": cursor.lastrowid}
        cursor.close()
        return result
    finally:
        conn.close()


def test_connection():
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        cursor.fetchone()
        cursor.close()
        conn.close()
        print("✅ Database connection successful")
        return True
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        return False
