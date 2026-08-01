import random
from sqlalchemy.orm import Session
from backend.app.database import engine, Base, SessionLocal
from backend.app import models
from backend.app.api.auth import get_password_hash

def seed_db():
    print("Recreating database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()
    try:
        print("Database initialized as completely empty. Ready for fresh registration.")
    except Exception as e:
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
