# CS's Creative Solutions - IT Asset Management Portal

A premium, highly responsive Single Page Application (SPA) designed for **CS's Creative Solutions Private Limited** to track and manage IT assets across affiliated hospital facilities.

---

## Key Features

- **Role-Based Access Control**:
  - **Admin**: Full access. View all hospitals, register/edit/delete assets, and manage/resolve faulty reports.
  - **IT Executive**: Full access. View all hospitals, register/edit assets, and manage/resolve faulty reports.
  - **Hospital Executive**: Locked to their assigned hospital. View local inventory, see status details, and report faulty assets.
- **Dynamic Assets Specification Catalog**: 
  - Track detailed specifications for **CPUs, Screens, Laptops, Computers, Routers, Printers, Switches, and UPS systems**.
  - Capture critical configurations: IP Addresses, Wi-Fi SSIDs, MAC Addresses, and hardware-specific configurations.
- **Fault Reporting Notification Feed**:
  - Hospital Executives report issues in real-time, automatically transitioning asset health state to **Faulty**.
  - Admins and IT Executives get instant dashboard alerts and can update status to **Investigating** or **Resolved**.
- **Aesthetic UI**: A modern dark glassmorphism dashboard styled with curated gradients, glowing state badges, and interactive Chart.js widgets.

---

## Default Seeded Accounts

The database is pre-seeded with 5 hospitals and the following test accounts:

| Role | Email | Password | Allowed View scope |
|---|---|---|---|
| **Admin** | `admin@cs.com` | `admin123` | All hospitals & assets, full database write |
| **IT Executive** | `it@cs.com` | `it123` | All hospitals & assets, write assets |
| **Hospital Executive** | `cgh@cs.com` | `cgh123` | City General Hospital only, report faults |
| **Hospital Executive** | `mhc@cs.com` | `mhc123` | Metropolitan Health Clinic only, report faults |
| **Hospital Executive** | `sjc@cs.com` | `sjc123` | St. Jude Children's Research Center only, report faults |

---

## Quickstart Guide

Running the application locally is fully automated.

### 1. Launch automatically (Windows)
Double-click the **`run.bat`** file in the workspace root. The script will automatically:
1. Detect Python and configure a local virtual environment (`.venv`).
2. Upgrade pip and install all required modules.
3. Seed the local SQLite database (`assets.db`) with mock data.
4. Open the web interface at `http://127.0.0.1:8000` in your default browser.
5. Boot the FastAPI server.

### 2. Manual Terminal Commands (Alternative)
If you prefer to run it manually from a terminal:
```powershell
# Create venv and activate
python -m venv .venv
.venv\Scripts\activate

# Install requirements
pip install -r backend/requirements.txt

# Seed the database
python -m backend.app.seed

# Start the server
python -m uvicorn backend.app.main:app --reload
```

---

## Switching to PostgreSQL

To connect the application to a production PostgreSQL database:
1. Copy **`.env.example`** to a new file named **`.env`** in the root directory.
2. Edit the `DATABASE_URL` value:
   ```env
   DATABASE_URL=postgresql://<username>:<password>@<host>:<port>/<dbname>
   ```
3. Delete the local development database file `assets.db` if it exists.
4. Run the seed script:
   ```bash
   python -m backend.app.seed
   ```
   This will automatically build the schema tables on your PostgreSQL server and seed it with the default datasets.

---

## API Documentation

FastAPI automatically generates interactive Swagger API documentation.
With the server running, navigate to:
- **`http://127.0.0.1:8000/docs`** - Swagger UI
- **`http://127.0.0.1:8000/redoc`** - ReDoc Documentation
