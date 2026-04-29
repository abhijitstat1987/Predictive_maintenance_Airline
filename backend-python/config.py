"""Configuration for iNxt Predictive Maintenance Python Backend — reads from environment variables."""

import os

config = {
    "db": {
        "host": os.getenv("DB_HOST", "localhost"),
        "port": int(os.getenv("DB_PORT", "3306")),
        "user": os.getenv("DB_USER", "root"),
        "password": os.getenv("DB_PASSWORD", ""),
        "database": os.getenv("DB_NAME", "southwest_predictive_maintenance"),
    },
    "server": {
        "port": int(os.getenv("PORT", "3001")),
    },
    "ws": {
        "port": int(os.getenv("WS_PORT", "3002")),
    },
}
