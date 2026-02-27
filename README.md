# WorkSmart HR — Backend

> A robust, secure REST API powering the WorkSmart HR and Payroll Management System for Ghanaian businesses.

![NestJS](https://img.shields.io/badge/NestJS-10+-E0234E?style=flat&logo=nestjs)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=flat&logo=postgresql)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat&logo=typescript)
![AWS](https://img.shields.io/badge/AWS-S3%20%7C%20RDS%20%7C%20SES-FF9900?style=flat&logo=amazonaws)
![License](https://img.shields.io/badge/License-MIT-green?style=flat)

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [API Reference](#api-reference)
- [Payroll Engine](#payroll-engine)
- [User Roles & Permissions](#user-roles--permissions)
- [Security](#security)
- [Available Scripts](#available-scripts)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

WorkSmart HR is a full-featured HR and Payroll Management System designed specifically for organisations operating in Ghana. This repository contains the **backend API** built with NestJS and PostgreSQL. It handles all business logic including employee management, payroll processing with Ghana-specific statutory deductions, leave and attendance workflows, compliance reporting, and a complete audit trail system.

The frontend application repository can be found at: [worksmart-hr-frontend](https://github.com/your-org/worksmart-hr-frontend)

---

## Features

- **Authentication & 2FA** — JWT-based auth with two-factor authentication and password reset
- **Role-Based Access Control (RBAC)** — Granular permissions per role enforced at route and service level
- **Employee Management** — Full employee lifecycle with auto-generated IDs and document storage on AWS S3
- **Recruitment & Onboarding** — Job listings, applicant pipeline, automated offer letters, digital onboarding
- **Attendance Engine** — Clock in/out tracking, overtime calculation, biometric integration hooks
- **Leave Engine** — Leave type configuration, accrual logic, approval workflows, real-time balance updates
- **Payroll Engine** — Ghana-compliant payroll with PAYE, SSNIT, Tier 2 & Tier 3 automation
- **Performance & Appraisals** — KPI management, goal tracking, performance rating storage
- **Reports & Exports** — PDF and Excel report generation for payroll, attendance, leave, and compliance
- **Notifications** — Email (AWS SES) and in-app notification system with configurable triggers
- **Audit Trail** — Immutable log of every action taken in the system
- **Swagger Documentation** — Auto-generated API docs available at `/api/docs`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | NestJS 10+ |
| Language | TypeScript 5.x |
| Database | PostgreSQL 15+ |
| ORM | TypeORM |
| Authentication | JWT + Passport.js |
| File Storage | AWS S3 |
| Email | AWS SES / Nodemailer |
| PDF Generation | Puppeteer / PDFKit |
| Excel Export | ExcelJS |
| Validation | class-validator + class-transformer |
| Testing | Jest |
| API Docs | Swagger (@nestjs/swagger) |
| Containerisation | Docker |

---

## Project Structure

```
src/
├── common/
│   ├── decorators/            # Custom role and public decorators
│   ├── filters/               # Global exception filters
│   ├── guards/                # JwtAuthGuard, RolesGuard
│   ├── interceptors/          # Logging, response transform interceptors
│   └── pipes/                 # Global validation pipes
├── config/
│   ├── database.config.ts     # TypeORM configuration
│   ├── jwt.config.ts          # JWT secret and expiry settings
│   ├── s3.config.ts           # AWS S3 bucket configuration
│   └── mail.config.ts         # Email service configuration
└── modules/
    ├── auth/                  # Login, JWT issuance, 2FA, password reset
    ├── users/                 # User accounts, role assignment
    ├── employees/             # Employee profiles, documents, ID generation
    ├── recruitment/           # Job listings, applications, onboarding
    ├── attendance/            # Clock in/out, hours, overtime, biometric hooks
    ├── leave/                 # Leave types, requests, approvals, balances
    ├── payroll/               # Payroll engine, deductions, payslips, exports
    ├── performance/           # Appraisal periods, KPIs, goal tracking, ratings
    ├── reports/               # Report logic, PDF/Excel generation, GRA/SSNIT
    ├── notifications/         # Email and in-app notification triggers
    ├── audit/                 # Immutable activity log for all system actions
    └── settings/              # Company config, tax tables, payroll components
├── app.module.ts
└── main.ts
```

---

## Getting Started

### Prerequisites

- Node.js >= 18.x
- npm >= 9.x
- PostgreSQL >= 15.x
- AWS account (for S3 and SES in production)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/worksmart-hr-backend.git
cd worksmart-hr-backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your local configuration (see below)

# Run database migrations
npm run migration:run

# Seed initial data (roles, tax bands, leave types)
npm run seed

# Start development server
npm run start:dev
```

The API will be available at `http://localhost:3000`.
Swagger documentation will be available at `http://localhost:3000/api/docs`.

---

## Environment Configuration

Create a `.env` file at the root of the project using the template below:

```env
# Application
NODE_ENV=development
PORT=3000
APP_NAME=WorkSmart HR

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=worksmart_hr

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=8h
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d

# 2FA
TWO_FACTOR_AUTH_APP_NAME=WorkSmartHR

# AWS S3 (document and payslip storage)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET_NAME=worksmart-hr-documents

# AWS SES (email notifications)
AWS_SES_FROM_EMAIL=no-reply@yourcompany.com

# Frontend URL (for email links)
FRONTEND_URL=http://localhost:4200
```

---

## Database Setup

### Run Migrations

```bash
# Generate a new migration
npm run migration:generate -- src/migrations/MigrationName

# Run all pending migrations
npm run migration:run

# Revert the last migration
npm run migration:revert
```

### Seed Data

The seed script populates the database with essential starting data:

- Default user roles and permissions
- Ghana GRA PAYE tax bands
- SSNIT contribution rates (Tier 1, Tier 2)
- Default leave types (Annual, Sick, Maternity, Paternity, Unpaid)
- System admin account

```bash
npm run seed
```

---

## API Reference

All endpoints are prefixed with `/api/v1/`. Full interactive documentation is available via Swagger at `/api/docs` when the server is running.

### Authentication
```
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
POST   /api/v1/auth/2fa/enable
POST   /api/v1/auth/2fa/verify
```

### Employees
```
GET    /api/v1/employees
POST   /api/v1/employees
GET    /api/v1/employees/:id
PATCH  /api/v1/employees/:id
DELETE /api/v1/employees/:id
POST   /api/v1/employees/:id/documents
```

### Attendance
```
POST   /api/v1/attendance/clock-in
POST   /api/v1/attendance/clock-out
GET    /api/v1/attendance
GET    /api/v1/attendance/:employeeId
```

### Leave
```
GET    /api/v1/leave/requests
POST   /api/v1/leave/requests
GET    /api/v1/leave/requests/:id
PATCH  /api/v1/leave/requests/:id/approve
PATCH  /api/v1/leave/requests/:id/reject
GET    /api/v1/leave/balance/:employeeId
```

### Payroll
```
POST   /api/v1/payroll/run
GET    /api/v1/payroll/runs
GET    /api/v1/payroll/runs/:id
PATCH  /api/v1/payroll/runs/:id/approve
GET    /api/v1/payroll/payslips/:employeeId
GET    /api/v1/payroll/export/bank-file/:runId
GET    /api/v1/payroll/export/ssnit/:runId
GET    /api/v1/payroll/export/paye/:runId
```

### Reports
```
GET    /api/v1/reports/payroll
GET    /api/v1/reports/attendance
GET    /api/v1/reports/leave
GET    /api/v1/reports/headcount
```

---

## Payroll Engine

The payroll engine is the most critical module and is fully compliant with Ghana's GRA and SSNIT regulations.

### Statutory Deduction Rates

| Contribution | Rate | Paid By |
|---|---|---|
| SSNIT Tier 1 (Employee) | 5.5% of basic salary | Employee |
| SSNIT Tier 1 (Employer) | 13% of basic salary | Employer |
| Tier 2 (Mandatory Occupational Pension) | 5% of basic salary | Employer |
| Tier 3 (Voluntary Provident Fund) | Configurable | Employee / Employer |

### PAYE Tax Bands (GRA — Ghana)

| Annual Chargeable Income (GHS) | Rate |
|---|---|
| First 4,380 | 0% |
| Next 1,320 | 5% |
| Next 1,560 | 10% |
| Next 38,000 | 17.5% |
| Next 192,000 | 25% |
| Above 240,000 | 30% |

> Tax bands are stored in the database and can be updated by an admin without any code changes when GRA revises the rates.

### Net Pay Formula

```
Net Pay = Gross Pay − Employee SSNIT (5.5%) − PAYE − Loan Deductions − Other Deductions
```

### Payroll Approval Workflow

```
Finance Officer initiates run
        ↓
System fetches attendance, leave, and deduction data
        ↓
Finance Officer reviews and adjusts allowances/deductions
        ↓
HR Manager gives final approval
        ↓
System locks payroll run
        ↓
Payslips generated (PDF) and distributed to employees
        ↓
Finance Officer exports bank transfer file (CSV) and statutory reports
```

> A payroll run cannot be approved by the same person who initiated it.

---

## User Roles & Permissions

| Role | Permissions |
|---|---|
| System Admin | Full system access, user management, audit logs, settings |
| HR Manager | Employee records, leave management, payroll approval, reports |
| Finance Officer | Payroll initiation, payslip generation, compliance exports |
| Department Head | Team attendance, leave approvals, performance reviews |
| Employee | Self-service only (own payslips, leave requests, profile) |
| Auditor | Read-only access to logs and compliance reports |

All routes are protected with `JwtAuthGuard` and `RolesGuard`. Permissions are enforced at both the controller and service layer.

---

## Security

- Passwords hashed using **bcrypt** (minimum 12 rounds)
- All tokens issued as signed **JWT** with configurable expiry
- **Two-Factor Authentication (2FA)** supported via TOTP
- **Role-Based Access Control (RBAC)** on every endpoint
- All API traffic over **TLS/HTTPS** in production
- **AWS RDS encryption** at rest in production
- Every data mutation is written to the **immutable audit log**
- Regular security audits recommended every 6 months
- Compliant with the **Ghana Data Protection Act 2012 (Act 843)**

---

## Available Scripts

```bash
# Start in development mode (with hot reload)
npm run start:dev

# Build for production
npm run build

# Start in production mode
npm run start:prod

# Run all unit tests
npm run test

# Run tests with coverage
npm run test:cov

# Run end-to-end tests
npm run test:e2e

# Run database migrations
npm run migration:run

# Revert last migration
npm run migration:revert

# Run database seeders
npm run seed

# Lint and format code
npm run lint
npm run format
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "feat: describe your change"`
4. Push to your branch: `git push origin feature/your-feature-name`
5. Open a Pull Request against the `develop` branch

Please ensure all unit tests pass and new features include appropriate test coverage before submitting a pull request.

---

## License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.

---

> Built for Ghana. Designed for growth. Powered by WorkSmart HR.
