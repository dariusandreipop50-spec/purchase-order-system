# Purchase Order Management System

Aplicatie full-stack pentru creare, aprobare, respingere, rework si invoicing Purchase Orders.

## Stack
- Frontend: Next.js
- Backend: NestJS
- Database: PostgreSQL
- ORM: Prisma
- Auth: JWT

## Pornire

### 1. PostgreSQL
```bash
docker compose up -d
```

### 2. Backend
```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run start:dev
```

Backend: http://localhost:3001

### 3. Frontend
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Frontend: http://localhost:3000

## Conturi demo
- user@test.com / password123
- manager@test.com / password123
- it@test.com / password123
- finance@test.com / password123
- admin@test.com / password123

## Fluxuri de test

### 50 USD + SERVICES
DRAFT -> PENDING_FINANCE_APPROVAL -> APPROVED -> INVOICED

### 50 USD + IT_EQUIPMENT
DRAFT -> PENDING_IT_VALIDATION -> PENDING_FINANCE_APPROVAL -> APPROVED -> INVOICED

### 500 USD + IT_EQUIPMENT
DRAFT -> PENDING_MANAGER_APPROVAL -> PENDING_IT_VALIDATION -> PENDING_FINANCE_APPROVAL -> APPROVED -> INVOICED

### Reject loop
Reviewer reject -> NEEDS_REWORK -> creator editeaza -> resubmit -> workflow restart
