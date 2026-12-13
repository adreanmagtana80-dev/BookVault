# BookVault – Web-Based Library Management System

## Project Description
BookVault is a web-based Library Management System designed to help manage books, members, and borrowing transactions. It provides separate access for administrators and students.

## Features
- User authentication and login
- Admin and student roles
- Book management
- Member management
- Borrowing requests
- Borrow request approval
- Book return management
- Borrowing history
- Dashboard statistics
- Reports
- Database security using Supabase Row Level Security (RLS)

## Technologies Used
- React
- Vite
- JavaScript
- Supabase
- PostgreSQL
- CSS
- Visual Studio Code

## Installation

1. Clone or download the project.
2. Open the project folder in VS Code.
3. Open the terminal.
4. Install dependencies:

```bash
npm install
```

5. Configure the Supabase environment variables in the `.env` file:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Do not upload real secret keys or credentials to GitHub.

## Running the Project

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Database
BookVault uses Supabase PostgreSQL as its database. Row Level Security (RLS) policies help control access to application data based on user roles and ownership.

## Project Purpose
This project demonstrates the development of a web-based library management system with database integration, user authentication, and borrowing transaction management.