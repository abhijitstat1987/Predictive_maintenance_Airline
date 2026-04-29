# iNxt — AI Predictive Maintenance Platform

Enterprise-grade agentic AI solution for airline MRO (Maintenance, Repair & Overhaul) operations.

## Quick Start

```bash
# 1. Clone
git clone git@github.com:abhijitstat1987/Predictive_maintenance_Airline.git
cd Predictive_maintenance_Airline

# 2. Backend
cd backend-node && cp .env.example .env   # fill in DB credentials
npm install && npm run migrate && npm run seed && npm run dev

# 3. Frontend (new terminal)
cd frontend && npm install && npm run dev
```

Open **http://localhost:5175** in your browser.

---

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for the complete installation and configuration guide.

## Stack

- **Frontend:** React 18 · TypeScript · Vite · Tailwind CSS v4
- **Backend:** Node.js · Express · TypeScript · MySQL · WebSocket
- **Alt Backend:** Python 3 · Flask · Flask-SocketIO · MySQL
- **Database:** MySQL 8.0+

## Features

| Tab | Description |
|-----|-------------|
| Solution Overview | Fleet KPIs, architecture diagram, iNXT marketplace |
| Predictive Alerts | AI-detected faults with severity scores |
| Approval Gate | Multi-level maintenance authorization |
| Workforce | Technician assignment & skill matching |
| Parts & Supply Chain | Inventory, POs, supplier management |
| Agentic AI Workflow | 5-phase autonomous maintenance pipeline |
| Worker View | Field sign-off checklists & work orders |
| Pipeline | Work order pipeline board |
| Complete & New Entry | Checklist completion & WO creation |
| Engineering Authorization | Boeing / Airbus OEM authorization & service bulletins |
