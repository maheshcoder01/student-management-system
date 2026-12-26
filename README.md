# Student Management System

A full-stack **Student Management System** built with **React + TypeScript + Vite** on the frontend and **Django + Django REST Framework** on the backend, served seamlessly as a single application using **WhiteNoise**.

## Links

- **Live Demo (Render):** [https://student-management-system-h8r4.onrender.com](https://student-management-system-h8r4.onrender.com)
- **GitHub Repository:** [https://github.com/maheshcoder01/student-management-system](https://github.com/maheshcoder01/student-management-system)

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, React Router, Lucide Icons
- **Backend:** Django 5, Django REST Framework, DRF Token Authentication, WhiteNoise, Gunicorn
- **Database:** SQLite (local development) / PostgreSQL via `DATABASE_URL` (production on Render)

## Features

- **Single-Link Flow:** Visiting `/` immediately routes unauthenticated users to `/login` (never shows a 404 or Django Admin login).
- **Token Authentication:** Register and Login using DRF Token Authentication with tokens stored in `localStorage`.
- **Protected Student Dashboard:** Student records are strictly private behind login.
- **Full CRUD Management:**
  - Add Student (Name, Email, Course, Year, Phone)
  - View Student List table with summary stats
  - Edit Student details with validation
  - Delete Student with confirmation dialog
- **Search & Filters:**
  - Search by student name or email
  - Filter by Course and Academic Year
- **Logout:** Revokes the auth token on the backend and clears local storage.
- **Separate Django Admin:** Accessible only at `/admin`.
- **Deployment Ready:** Includes `requirements.txt`, `Procfile`, `build.sh`, and PostgreSQL support via `dj-database-url`.

## API Endpoints

| Method | Endpoint | Auth Required | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register/` | No | Register a new user and return token |
| `POST` | `/api/auth/login/` | No | Login with username or email and return token |
| `POST` | `/api/auth/logout/` | Yes | Revoke current user token |
| `GET` | `/api/auth/me/` | Yes | Get authenticated user details |
| `GET` | `/api/students/` | Yes | List students (supports `?search=`, `?course=`, `?year=`) |
| `POST` | `/api/students/` | Yes | Create a new student record |
| `GET` | `/api/students/<id>/` | Yes | Retrieve a single student record |
| `PUT` / `PATCH` | `/api/students/<id>/` | Yes | Update a student record |
| `DELETE` | `/api/students/<id>/` | Yes | Delete a student record |

## Local Development

### One-Click Run (Windows)
Double-click `start.bat` to automatically set up the environment, build the frontend, apply migrations, and open `http://127.0.0.1:8000`.

### Manual Run
```bash
# Backend setup
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate

# Frontend build
cd frontend
npm install
npm run build
cd ..

# Collect static files & run server
python manage.py collectstatic --noinput
python manage.py runserver
```

To create a Django Admin superuser (for `/admin`):
```bash
python manage.py createsuperuser
```

## Deploying to Render

1. Connect the GitHub repo `maheshcoder01/student-management-system` to a new **Web Service** on Render.
2. Set **Build Command:** `./build.sh`
3. Set **Start Command:** `gunicorn config.wsgi`
4. Add environment variables:
   - `SECRET_KEY` — a strong random secret key
   - `DEBUG` — `False`
   - `DATABASE_URL` — your Render PostgreSQL Internal Database URL (optional; falls back to SQLite if unset)
