# Task Manager App

A full-stack Task Manager application built using React, Node.js, Express, and PostgreSQL.  
The app allows users to register, login, and manage their daily tasks efficiently.

## Features

- User Authentication (JWT)
- Create, Update, Delete Tasks
- Mark Tasks as Completed
- Responsive UI
- PostgreSQL Database Integration

## Tech Stack

### Frontend
- React.js
- Vite
- Axios

### Backend
- Node.js
- Express.js
- JWT Authentication

### Database
- PostgreSQL

## Installation

### Clone Repository

```bash
git clone https://github.com/your-username/task-manager-app.git
```

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file inside backend folder:

```env
PORT=3000
DATABASE_URL=postgres://postgres:password@localhost:5432/taskmanager
JWT_SECRET=your_secret_key
```

## Database Setup

```sql
CREATE DATABASE taskmanager;
```

Run:

```bash
psql -U postgres -d taskmanager -f db_init.sql
```

## Author

Shrey
