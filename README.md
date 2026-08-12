# AI Study Assistant - Full-Stack Application

A modern, professional, full-stack AI Study Assistant web application designed for students and self-learners, particularly suited for showcase as a resume project for Software Development and Data Science roles. 

This platform leverages the Google Gemini API to analyze PDF notes, extract key definitions, generate multiple-choice quizzes, create study planners, and track progress analytics. It features a stunning, premium dark-themed UI built using modern design aesthetics, including glassmorphism, responsive menus, and subtle micro-animations.

---

## 🚀 Key Features

1. **User Authentication**: Secure register, login, forgot password, and profile settings pages using JWT tokens.
2. **Interactive Dashboard**: Welcome page greeting, active daily study goals, exam countdowns, quick statistics, and recent activity.
3. **AI PDF Study Assistant**: Drag-and-drop or file upload for PDF notes. Automatic AI extraction of a concise summary, key points list, important terminology definitions, and frequently asked questions (FAQs).
4. **AI Quiz Generator**: Generates customized multiple-choice tests directly from uploaded PDF notes. Includes immediate grading, correct/incorrect highlighting, and comprehensive explanations.
5. **AI Flashcard Generator**: Automatically generates Q&A study cards. Includes 3D card flipping styling, database saves, and the ability to mark cards as learned.
6. **Study Planner**: Daily and weekly task management. Features a calendar dashboard and an automated countdown timer targeting upcoming exams or midterms.
7. **Progress Analytics**: Rich data visualizations showing user learning performance, quiz histories, topics completed, and daily study streaks.
8. **Notes Management**: Complete notebook area where users can create, edit, search, and delete Markdown-compatible custom text notes.
9. **Visual Styling**: Curated dark theme color scheme, responsive sidebar layouts, responsive headers for mobile, and beautiful glassmorphism card panels.

---

## 🛠️ Technology Stack

- **Frontend**: React (v19), Vite, React Router, Recharts, Axios, React Icons.
- **Backend**: FastAPI (Python 3.13), SQLAlchemy ORM, PyMySQL, Python-JWT, PyPDF.
- **Database**: 
  - **MySQL**: Relational database (default configuration).
  - **SQLite**: Local file-based fallback database. The backend automatically switches to SQLite if MySQL is offline or connection times out, ensuring zero-configuration local start.
- **AI Engine**: Google Gemini API (`gemini-1.5-flash`). Features a built-in *Dynamic Mock Generator* that kicks in if no API key is provided, allowing full functionality testing offline.

---

## 📂 Project Structure

```
AI Study Assistant/
│
├── backend/
│   ├── app/
│   │   ├── routers/          # FastAPI Route Controllers (Auth, Analytics, PDFs, Notes, Planner, etc.)
│   │   ├── ai.py             # Gemini LLM Integrations & Dynamic Fallback Mocking logic
│   │   ├── auth.py           # JWT token generation, verification & password hashing
│   │   ├── config.py         # App environment variable loader
│   │   ├── database.py       # SQLAlchemy engine with MySQL connection and SQLite auto-fallback
│   │   ├── models.py         # SQLAlchemy Database Schema models
│   │   ├── schemas.py        # Pydantic validation schemas
│   │   └── main.py           # FastAPI entrypoint, middlewares, and router registrations
│   ├── requirements.txt      # Python dependencies list
│   └── .env                  # Backend configuration variables
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable components (Sidebar, Navbar, Modal, Flashcard, Loading)
│   │   ├── context/          # React AuthContext & ThemeContext
│   │   ├── pages/            # View Pages (Dashboard, PDFAssistant, Notes, Planner, Settings, etc.)
│   │   ├── services/         # Axios API connection layer
│   │   ├── App.jsx           # Main routing structure
│   │   └── index.css         # Styling utilities
│   ├── package.json          # Node dependencies list
│   └── vite.config.js        # Vite configurations
```

---

## 💻 Setup & Installation

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- MySQL (Optional: app automatically falls back to SQLite)

---

### Step 1: Backend Setup

1. Open your terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Create a virtual environment and activate it:
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv .venv
     .\.venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux**:
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```

3. Install the required python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Create and configure your `.env` variables:
   - Create a `.env` file in the `backend` folder.
   - Example configuration:
     ```env
     JWT_SECRET_KEY=generate_a_random_jwt_hash_here
     JWT_ALGORITHM=HS256
     ACCESS_TOKEN_EXPIRE_MINUTES=1440
     
     # If MySQL is not running, backend will fall back to sqlite://./study_assistant.db
     MYSQL_USER=root
     MYSQL_PASSWORD=
     MYSQL_HOST=127.0.0.1
     MYSQL_PORT=3306
     MYSQL_DATABASE=ai_study_assistant
     
     # Add Gemini API key for live AI generation. Keep empty for mocked mode
     GEMINI_API_KEY=your_gemini_api_key_here
     ```

5. Launch the FastAPI server:
   ```bash
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```
   *Note: Server will be active at `http://localhost:8000`. You can inspect the interactive OpenAPI documentation at `http://localhost:8000/docs`.*

---

### Step 2: Frontend Setup

1. Open a new terminal window and navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *Note: Client will open at `http://localhost:5173`.*

---

## 🔒 Security & Best Practices
- **Password Safety**: Passwords are saved as standard salted hashes using `bcrypt` and `passlib`.
- **JWT Verification**: REST endpoints are verified via a Bearer OAuth2 scheme.
- **Relational Integrity**: Foreign Key cascades are handled at the database layer (deleting a PDF deletes all associated flashcards and quiz histories).
- **Responsive Layout**: Designed for seamless multi-device sizing (media queries toggle sidebar overlays on mobile).
