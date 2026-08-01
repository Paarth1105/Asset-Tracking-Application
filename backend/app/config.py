import os
import shutil
from pydantic_settings import BaseSettings

# Resolve workspace root (3 levels up from this file: config.py -> app -> backend -> root)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEFAULT_DB_PATH = os.path.join(BASE_DIR, "assets.db")

# Vercel Serverless environment workaround for writable SQLite DB
if os.getenv("VERCEL"):
    TEMP_DB_PATH = "/tmp/assets.db"
    if not os.path.exists(TEMP_DB_PATH):
        try:
            if os.path.exists(DEFAULT_DB_PATH):
                shutil.copy2(DEFAULT_DB_PATH, TEMP_DB_PATH)
            else:
                with open(TEMP_DB_PATH, 'w') as f:
                    pass
        except Exception as e:
            print(f"Error copying assets.db to /tmp: {e}")
    DEFAULT_DB_PATH = TEMP_DB_PATH

class Settings(BaseSettings):
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_DB_PATH}")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "cs_creative_solutions_super_secret_key_123456")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    class Config:
        env_file = ".env"

settings = Settings()
