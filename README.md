# Daily Finance Management System

A full-stack personal finance management web application to record, track, and analyze daily income and expenses.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Redux Toolkit, React Router, Recharts, Lucide React
- **Backend:** Node.js, Express.js, TypeScript, Mongoose, Zod
- **Database:** MongoDB

## Folder Structure

```text
Dashboard/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment variables & MongoDB connection
│   │   ├── constants/       # Shared domain enums/categories
│   │   ├── controllers/     # Express route handlers
│   │   ├── middleware/      # Validation, 404, and global error handling
│   │   ├── models/          # Mongoose schemas & models
│   │   ├── routes/          # Express API routes
│   │   ├── services/        # Business & database query logic
│   │   ├── types/           # TypeScript interfaces
│   │   ├── utils/           # AppError & asyncHandler helpers
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.ts           # Express app configuration
│   │   └── server.ts        # Entry point & graceful shutdown
│   ├── tests/               # API integration tests
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Typed HTTP client & transaction endpoints
│   │   ├── components/
│   │   │   ├── charts/      # Recharts visualizations
│   │   │   ├── common/      # Modal, LoadingSpinner, EmptyState, ConfirmationDialog, Toast
│   │   │   ├── dashboard/   # SummaryCard
│   │   │   ├── layout/      # Navbar, Sidebar, AppLayout
│   │   │   └── transactions/# TransactionForm, TransactionTable
│   │   ├── constants/       # Income sources & expense categories
│   │   ├── hooks/           # Typed Redux hooks & theme hook
│   │   ├── pages/           # Dashboard, Transactions, Income, Expenses, Reports
│   │   ├── store/           # Redux Toolkit store & slices
│   │   ├── types/           # Shared frontend TypeScript models
│   │   ├── utils/           # Formatting & financial calculation helpers
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── tsconfig.json
└── README.md
```

## Setup & Running Locally

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
