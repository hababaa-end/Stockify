# Stockify — Inventory Management System

A full-stack inventory management system for small warehouses and teams: track products,
categories, stock movements, and reports with role-based access control.

Built as a learning-to-production project: React + Vite frontend, Express API, PostgreSQL on Neon.

## Features

- **Dashboard** — live totals, 7-day in/out activity chart, low-stock alerts, recent transactions.
- **Products** — create / edit / delete (admin), search, category & status filters, sorting,
  bulk selection, detail drawer, undo after delete.
- **Categories** — color-coded, referential integrity enforced (cannot delete a category in use).
- **Stock In / Stock Out** — atomic stock updates; outgoing stock can never exceed available stock
  (enforced in UI, API, and database CHECK constraint).
- **History** — full audit trail of every movement, filterable and searchable.
- **Reports** — inventory valuation and transaction analytics with date ranges, saved views,
  and export to Excel (SpreadsheetML, dependency-free) and CSV.
- **Auth & roles** — register / login / logout, bcrypt password hashing, JWT sessions,
  admin vs staff permissions enforced server-side, user management with last-admin protection.
- **Responsive** — usable on desktop and mobile.

## Demo accounts

| Role  | Username | Password   |
|-------|----------|------------|
| Admin | `habib`  | `admin123` |
| Staff | `rina`   | `staff123` |

## Tech stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 19, Vite, plain CSS (design system) |
| Backend   | Node.js, Express 5                  |
| Database  | PostgreSQL (Neon), node-postgres    |
| Auth      | bcryptjs, jsonwebtoken              |
| Hosting   | Vercel (frontend), Render (API), Neon (DB) |

## Architecture

```text
Browser (React, Vite)
   │  fetch + Bearer JWT
   ▼
Express API (Render)
   │  parameterized SQL, transactions
   ▼
PostgreSQL (Neon)

Getting started
Prerequisites: Node.js 20+, a Neon PostgreSQL database.

# 1. Backend
cd server
cp .env.example .env        # fill DATABASE_URL and JWT_SECRET
npm install
npm run db:init             # creates tables + demo data
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal, repo root)
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173