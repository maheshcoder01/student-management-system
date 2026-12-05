# Student Management System

A beginner-friendly full-stack app for managing student records. The React
interface communicates with a Django REST API; SQLite is ready to use locally,
and PostgreSQL can be enabled with environment variables.

## Requirements

- Python 3.10 or newer
- Node.js 18 or newer and npm
- PostgreSQL only if you choose it instead of the default SQLite database

## Backend setup

Open PowerShell in the `backend` folder:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 8000
```

The API is at `http://127.0.0.1:8000/api/students/`. The admin panel is at
`http://127.0.0.1:8000/admin/`. For a local API test, run
`python manage.py test students` from the backend folder.

### Optional PostgreSQL setup

Create a PostgreSQL database named `student_management`, then set the connection
values in the same PowerShell window before running migrations:

```powershell
$env:DB_ENGINE = "postgresql"
$env:DB_NAME = "student_management"
$env:DB_USER = "postgres"
$env:DB_PASSWORD = "your-local-password"
$env:DB_HOST = "127.0.0.1"
$env:DB_PORT = "5432"
```

If PostgreSQL is not configured, leave `DB_ENGINE` unset and Django uses
`backend/db.sqlite3`.

## Frontend setup

In a second terminal, open the `frontend` folder and install dependencies:

```powershell
cd frontend
npm install
npm run dev
```

Open the local address printed by Vite (normally `http://localhost:5173`). Keep
the Django server running in the first terminal. The frontend calls the API at
`http://127.0.0.1:8000/api/students/`.

To check a production build, run `npm run build` in the frontend folder.

## Running both parts

1. Start Django from `backend` with `python manage.py runserver 8000`.
2. Start Vite from `frontend` with `npm run dev`.
3. Use the Vite URL in your browser; student records are stored by Django.

## Project explanation for an interview

1. I built a student management system with a React and TypeScript frontend and a Django REST API.
2. It lets users add, view, search, filter, edit, and delete student records.
3. The backend validates student details and exposes CRUD endpoints for the frontend.
4. I used SQLite for simple local setup and made the database settings PostgreSQL-compatible.
5. One challenge was keeping frontend validation and backend rules consistent, especially for marks and duplicate roll numbers.
