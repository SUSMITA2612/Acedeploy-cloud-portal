# AceDeploy — Self-Service Cloud Infrastructure Portal

A full-stack cloud resource management and provisioning portal built with **Next.js (TypeScript)**, **NestJS (TypeScript)**, **PostgreSQL**, and **Docker**, tailored for multi-tenant cloud operations.

## Architecture & Key Features
- **Frontend (Next.js App Router + Tailwind CSS):** Responsive dashboard with strict handling of loading skeletons, empty states, optimistic UI updates, error boundaries, and ARIA accessibility attributes.
- **Backend (NestJS + TypeORM):** Modular REST API featuring JWT authentication, Role-Based Access Control (RBAC), `class-validator` DTO input validation, global exception filters, and Swagger/OpenAPI docs (`/api/docs`).
- **Database (PostgreSQL):** Relational schema with users, projects, and cloud instances (`t3.micro`, `gpu-a100`, `k8s-node`), indexed foreign keys, and migration scripts.
- **Testing & CI/CD:** Unit and integration tests with **Jest** & **Supertest**, containerized via `docker-compose.yml`, and automated linting/testing via GitHub Actions.

## Prerequisites
- Node.js >= 20.x
- Docker & Docker Compose (optional, recommended for PostgreSQL)

## Quick Start (Local Development)

### 1. Start PostgreSQL Database
```bash
docker-compose up -d db
```

### 2. Run Backend (NestJS)
```bash
cd backend
cp .env.example .env
npm install
npm run migration:run
npm run start:dev
```
- API runs at: `http://localhost:4000`
- Swagger API Docs: `http://localhost:4000/api/docs`

### 3. Run Frontend (Next.js)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
- Portal runs at: `http://localhost:3000`

## Running Automated Tests
```bash
cd backend
npm run test        # Unit tests
npm run test:e2e    # Integration tests
```
