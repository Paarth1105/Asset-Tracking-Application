import os
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from backend.app.database import engine, Base
from backend.app.api import auth, hospitals, assets, reports, wifis, users

# Create tables if they don't exist
Base.metadata.create_all(bind=engine)

# Add password_plain column if it doesn't exist (SQLite in-place migration support)
from sqlalchemy import text
with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE users ADD COLUMN password_plain VARCHAR"))
        conn.commit()
    except Exception:
        pass

app = FastAPI(
    title="CS's Creative Solutions IT Asset Management API",
    description="Backend API for managing IT assets across hospitals",
    version="1.0.0"
)

# Enable CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(auth.router)
app.include_router(hospitals.router)
app.include_router(assets.router)
app.include_router(reports.router)
app.include_router(wifis.router)
app.include_router(users.router)

# Mount frontend folders statically
# Ensure paths are resolved relative to the workspace root
frontend_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "frontend")
css_dir = os.path.join(frontend_dir, "css")
js_dir = os.path.join(frontend_dir, "js")

if os.path.exists(css_dir):
    app.mount("/css", StaticFiles(directory=css_dir), name="css")
if os.path.exists(js_dir):
    app.mount("/js", StaticFiles(directory=js_dir), name="js")

# Serve UI static index.html at root
@app.get("/")
def serve_index():
    index_path = os.path.join(frontend_dir, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return JSONResponse(
        status_code=404,
        content={"message": "Frontend index.html not found. Ensure frontend folder exists at workspace root."}
    )
