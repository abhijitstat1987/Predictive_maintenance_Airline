# iNxt — AI Predictive Maintenance Platform
## Complete Setup Guide

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture](#2-architecture)
3. [Prerequisites](#3-prerequisites)
4. [Repository Structure](#4-repository-structure)
5. [Database Setup (MySQL)](#5-database-setup-mysql)
6. [Backend Setup — Node.js (TypeScript)](#6-backend-setup--nodejs-typescript)
7. [Backend Setup — Python (Flask)](#7-backend-setup--python-flask)
8. [Frontend Setup — React (Vite)](#8-frontend-setup--react-vite)
9. [Running the Full Stack](#9-running-the-full-stack)
10. [Environment Variables Reference](#10-environment-variables-reference)
11. [API Endpoints Reference](#11-api-endpoints-reference)
12. [Troubleshooting](#12-troubleshooting)

---

## 1. Project Overview

**iNxt — AI Predictive Maintenance Platform** is an enterprise-grade agentic AI solution for airline maintenance, repair, and overhaul (MRO) operations. Built for the aviation industry, it enables predictive maintenance workflows, real-time alert management, workforce coordination, and supply chain optimization.

### Key Features

- **Predictive Alerts** — AI-driven fault detection with severity scoring (SWA-XXXX alert IDs)
- **Approval Gate** — Multi-level maintenance authorization workflow
- **Workforce Management** — Real-time technician assignment and skill matching
- **Parts & Supply Chain** — Inventory tracking, PO management, supplier coordination
- **Agentic AI Workflow** — 5-phase autonomous maintenance orchestration pipeline
- **Worker View** — Field technician sign-off checklists and work order management
- **Engineering Authorization** — Boeing / Airbus Service Bulletin compliance and OEM authorization requests
- **Download Report** — One-click HTML maintenance summary report generation
- **Chatbot Assistant** — AI-powered maintenance Q&A interface

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Recharts |
| Backend (primary) | Node.js, Express, TypeScript, MySQL2, WebSocket (ws) |
| Backend (alternative) | Python 3.10+, Flask, Flask-SocketIO, MySQL Connector |
| Database | MySQL 8.0+ |
| Real-time | WebSocket (live simulation updates) |

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (Port 5175)                   │
│              iNxt Premium UI — React/Vite                │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP REST + WebSocket
          ┌──────────────┴──────────────┐
          │                             │
┌─────────▼──────────┐      ┌──────────▼──────────┐
│  Node.js Backend   │      │  Python Backend      │
│  Express + TypeScript│    │  Flask + Flask-SocketIO│
│  Port 3001 (HTTP)  │      │  Port 3001 (HTTP)    │
│  Port 3002 (WS)    │      │  Port 3002 (WS)      │
└─────────┬──────────┘      └──────────┬───────────┘
          │                            │
          └──────────────┬─────────────┘
                         │
              ┌──────────▼──────────┐
              │      MySQL 8.0+     │
              │  southwest_predict.. │
              └─────────────────────┘
```

> **Note:** The Node.js and Python backends are functionally equivalent alternatives. Run either one — you do not need both simultaneously. The Node.js backend is recommended for production.

---

## 3. Prerequisites

### Required Software

| Software | Version | Download |
|---------|---------|----------|
| Node.js | 18.x or 20.x LTS | https://nodejs.org |
| npm | 9.x+ (bundled with Node.js) | — |
| Python | 3.10 or 3.11 | https://www.python.org |
| MySQL | 8.0+ | https://dev.mysql.com/downloads/mysql/ |
| Git | 2.x+ | https://git-scm.com |

### Verify installations

```bash
node --version       # Should print v18.x.x or v20.x.x
npm --version        # Should print 9.x.x or 10.x.x
python --version     # Should print Python 3.10.x or 3.11.x
mysql --version      # Should print mysql  Ver 8.x...
git --version        # Should print git version 2.x.x
```

---

## 4. Repository Structure

```
Predictive_maintenance_Airline/
│
├── frontend/                        # React/Vite iNxt Premium UI
│   ├── src/
│   │   ├── app/
│   │   │   └── App.tsx              # Main application (all 11 tabs)
│   │   ├── styles/
│   │   │   └── index.css            # CSS variables & utility classes
│   │   └── main.tsx                 # React entry point
│   ├── index.html                   # HTML template
│   ├── package.json
│   ├── vite.config.ts
│   └── .gitignore
│
├── backend-node/                    # Node.js / Express / TypeScript backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── index.ts             # App configuration (reads .env)
│   │   │   └── database.ts          # MySQL connection pool
│   │   ├── controllers/
│   │   │   ├── alertsController.ts
│   │   │   ├── partsController.ts
│   │   │   ├── workflowController.ts
│   │   │   └── workforceController.ts
│   │   ├── database/
│   │   │   ├── migrate.ts           # Create database tables
│   │   │   └── seed.ts              # Populate sample data
│   │   ├── routes/
│   │   │   ├── alerts.ts
│   │   │   ├── parts.ts
│   │   │   ├── workflow.ts
│   │   │   └── workforce.ts
│   │   ├── services/
│   │   │   └── simulationService.ts # Live data simulation
│   │   ├── types/
│   │   │   └── index.ts             # TypeScript type definitions
│   │   ├── websocket/
│   │   │   └── liveUpdates.ts       # WebSocket server
│   │   └── server.ts                # Express entry point
│   ├── .env.example                 # Environment variable template
│   ├── package.json
│   └── tsconfig.json
│
├── backend-python/                  # Python / Flask backend (alternative)
│   ├── controllers/
│   │   ├── __init__.py
│   │   ├── alerts_controller.py
│   │   ├── parts_controller.py
│   │   ├── workflow_controller.py
│   │   └── workforce_controller.py
│   ├── config.py                    # Reads from environment variables
│   ├── database.py                  # MySQL connection
│   ├── migrate.py                   # Create database tables
│   ├── seed.py                      # Populate sample data
│   ├── server.py                    # Flask entry point
│   ├── simulation_service.py        # Live data simulation
│   ├── websocket_handler.py         # SocketIO handler
│   ├── .env.example                 # Environment variable template
│   └── requirements.txt
│
├── SETUP_GUIDE.md                   # This file
├── README.md
└── .gitignore
```

---

## 5. Database Setup (MySQL)

### 5.1 Start MySQL Service

**Windows:**
```bash
# Open Services (services.msc) and start MySQL80, OR:
net start mysql80
```

**macOS:**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
```

### 5.2 Create the Database

Log into MySQL and create the database:

```bash
mysql -u root -p
```

Then run:

```sql
CREATE DATABASE IF NOT EXISTS southwest_predictive_maintenance
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'inxt_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON southwest_predictive_maintenance.* TO 'inxt_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

> You can also continue using the `root` user — just set the password in your `.env` file.

### 5.3 Run Migrations

The migration scripts create all necessary tables. Run this after setting up the `.env` file in your chosen backend (see sections 6 or 7).

**Using Node.js backend:**
```bash
cd backend-node
npm run migrate
npm run seed
```

**Using Python backend:**
```bash
cd backend-python
python migrate.py
python seed.py
```

---

## 6. Backend Setup — Node.js (TypeScript)

### 6.1 Install Dependencies

```bash
cd backend-node
npm install
```

### 6.2 Configure Environment

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=southwest_predictive_maintenance

PORT=3001
WS_PORT=3002

FRONTEND_URL=http://localhost:5175
```

### 6.3 Run Database Migration & Seed

```bash
npm run migrate    # Creates all tables
npm run seed       # Inserts sample data (alerts, workforce, parts, workflows)
```

### 6.4 Start the Backend

**Development (with ts-node, auto-reload):**
```bash
npm run dev
```

**Production (compiled JavaScript):**
```bash
npm run build
npm start
```

The API will be available at:
- HTTP API: `http://localhost:3001`
- WebSocket: `ws://localhost:3002`
- Health check: `http://localhost:3001/api/health`

---

## 7. Backend Setup — Python (Flask)

> Use this as an alternative to the Node.js backend. Both expose the same API contract.

### 7.1 Create Virtual Environment

```bash
cd backend-python

# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 7.2 Install Dependencies

```bash
pip install -r requirements.txt
```

`requirements.txt` installs:
- `flask` 3.1.0
- `flask-cors` 5.0.1
- `flask-socketio` 5.5.1
- `mysql-connector-python` 9.2.0
- `python-dotenv` 1.1.0
- `gevent` 24.11.1
- `gevent-websocket` 0.10.1

### 7.3 Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=southwest_predictive_maintenance

PORT=3001
WS_PORT=3002
```

### 7.4 Run Database Migration & Seed

```bash
python migrate.py
python seed.py
```

### 7.5 Start the Backend

```bash
python server.py
```

The Flask API will be available at:
- HTTP API: `http://localhost:3001`
- SocketIO: `http://localhost:3001` (via `/socket.io` namespace)

---

## 8. Frontend Setup — React (Vite)

### 8.1 Install Dependencies

```bash
cd frontend
npm install
```

### 8.2 Start Development Server

```bash
npm run dev
```

The app runs at: **http://localhost:5175**

### 8.3 Production Build

```bash
npm run build
```

Built files are output to `frontend/dist/`. Serve with any static file server:

```bash
# Using Node.js serve package
npx serve dist

# Using Python
cd dist && python -m http.server 8080
```

### 8.4 Login Credentials (Demo)

The frontend uses hardcoded demo credentials (no backend auth required):

| Field | Value |
|-------|-------|
| Username | `admin` or any non-empty value |
| Password | `password` or any non-empty value |

---

## 9. Running the Full Stack

### Option A — Run All Services Manually

Open three terminal windows:

**Terminal 1 — Backend:**
```bash
cd backend-node
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 — (Optional) Python backend instead of Node.js:**
```bash
cd backend-python
source venv/bin/activate    # or venv\Scripts\activate on Windows
python server.py
```

### Option B — Quick Start Script (Windows)

From the repo root, create `start-all.bat`:

```batch
@echo off
echo Starting iNxt Predictive Maintenance Platform...
start "Backend" cmd /k "cd backend-node && npm run dev"
timeout /t 3
start "Frontend" cmd /k "cd frontend && npm run dev"
echo All services started.
echo   Frontend: http://localhost:5175
echo   Backend:  http://localhost:3001
pause
```

### Service Ports Summary

| Service | Port | URL |
|---------|------|-----|
| Frontend (Dev) | 5175 | http://localhost:5175 |
| Node.js API | 3001 | http://localhost:3001 |
| WebSocket | 3002 | ws://localhost:3002 |
| Python API | 3001 | http://localhost:3001 |
| MySQL | 3306 | localhost:3306 |

---

## 10. Environment Variables Reference

### Backend (Node.js & Python)

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | `localhost` | MySQL server hostname |
| `DB_PORT` | `3306` | MySQL server port |
| `DB_USER` | `root` | MySQL username |
| `DB_PASSWORD` | *(required)* | MySQL password |
| `DB_NAME` | `southwest_predictive_maintenance` | Database name |
| `PORT` | `3001` | HTTP API server port |
| `WS_PORT` | `3002` | WebSocket server port |
| `FRONTEND_URL` | `http://localhost:5175` | CORS allowed origin (Node.js only) |

---

## 11. API Endpoints Reference

### Base URL: `http://localhost:3001/api`

#### Alerts

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/alerts` | Get all predictive maintenance alerts |
| GET | `/alerts/:id` | Get alert by ID |
| PATCH | `/alerts/:id/approve` | Approve a maintenance alert |
| PATCH | `/alerts/:id/reject` | Reject a maintenance alert |

#### Workforce

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/workforce` | Get all technicians |
| GET | `/workforce/available` | Get available technicians |
| PATCH | `/workforce/:id/assign` | Assign technician to work order |

#### Parts & Supply Chain

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/scm/parts` | Get all parts inventory |
| GET | `/scm/parts/:id` | Get part by ID |
| POST | `/scm/purchase-orders` | Create purchase order |
| GET | `/scm/suppliers` | Get supplier list |

#### Workflow

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/workflow/phases` | Get agentic workflow phases |
| GET | `/workflow/status` | Get current workflow status |
| POST | `/workflow/advance` | Advance workflow to next phase |

#### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Service health check (DB connectivity) |

---

## 12. Troubleshooting

### Frontend blank screen on startup

**Cause:** React component missing state declarations or incorrect JSX nesting.

**Fix:** Clear build cache and reinstall:
```bash
cd frontend
rm -rf node_modules dist
npm install
npm run dev
```

---

### MySQL connection refused

**Cause:** MySQL service not running or wrong credentials.

**Fix:**
```bash
# Windows — start MySQL
net start mysql80

# Check connection
mysql -u root -p -e "SHOW DATABASES;"
```
Verify `DB_PASSWORD` in your `.env` matches the MySQL root password.

---

### Port already in use

**Cause:** Another process using port 3001 or 5175.

**Fix — find and kill the process:**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# macOS / Linux
lsof -ti:3001 | xargs kill -9
```

Alternatively, change the port in `.env` and `vite.config.ts`.

---

### Python: `ModuleNotFoundError`

**Cause:** Virtual environment not activated or dependencies not installed.

**Fix:**
```bash
# Activate venv first
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Then reinstall
pip install -r requirements.txt
```

---

### Node.js backend: `Cannot find module` after clone

**Cause:** `node_modules` not installed (correctly excluded from git).

**Fix:**
```bash
cd backend-node
npm install
```

---

### WebSocket not connecting

**Cause:** Backend WebSocket port 3002 blocked by firewall or not started.

**Fix:** Ensure the Node.js backend started successfully (look for `WebSocket server listening on port 3002` in console). If using the Python backend, SocketIO runs on the same port as HTTP (3001).

---

## Support

For issues, create a GitHub issue at:
**https://github.com/abhijitstat1987/Predictive_maintenance_Airline/issues**
