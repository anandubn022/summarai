# SummarAI Setup & Run Guide

This project consists of a **Python Flask backend** (handling transcription, embedding search, Q&A, and PDF generation) and a **React Vite frontend**.

## Prerequisites

Before you start, make sure you have the following installed on your machine:
1. **Python 3.10 or 3.11** 
2. **Node.js** (v18 or newer) & **npm**
3. **PostgreSQL** (installed and running locally)
4. **FFmpeg** (Required by Whisper for audio/video processing):
   * **Windows**: Download from [gyan.dev](https://www.gyan.dev/ffmpeg/builds/), add the `bin` folder to your System Environment variables Path.
   * **macOS**: Run `brew install ffmpeg`
   * **Linux**: Run `sudo apt install ffmpeg`

---

## Step 1: Database Setup
1. Open your PostgreSQL client (like pgAdmin or psql shell).
2. Create a new empty database named `summarai` (or any name you prefer):
   ```sql
   CREATE DATABASE summarai;
   ```

---

## Step 2: Backend Setup (Python Flask)

1. Open your terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Create a virtual environment to keep dependencies isolated:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   * **Windows**:
     ```powershell
     venv\Scripts\activate
     ```
   * **macOS/Linux**:
     ```bash
     source venv/bin/activate
     ```

4. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```
   > [!NOTE]
   > Installing dependencies may take a couple of minutes because it downloads PyTorch, Whisper, and Sentence-Transformers.

5. **Configure Database Connection**:
   Open the following files and update `DB_URL` with your PostgreSQL username, password, and database name:
   * `app.py` (Line 35)
   * `init_db.py` (Line 7)
   * `auth.py` (Line 13)
   * `chat_history.py` (Line 16)
   * `performance_eval.py` (Line 12)
   
   Format:
   ```python
   DB_URL = 'postgresql://<USERNAME>:<PASSWORD>@localhost:5432/summarai'
   ```

6. Initialize and seed the database tables:
   ```bash
   python init_db.py
   ```
   This will output a confirmation and create default login credentials.

7. Start the backend Flask server:
   ```bash
   python app.py
   ```
   The backend will start running on `http://localhost:5000`.

---

## Step 3: Frontend Setup (React & Vite)

1. Open a new terminal window and navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install the frontend dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```
   The application should now be accessible in your browser at `http://localhost:5173`.

---

## Step 4: First-Time Login & API Key Configuration

1. Open your browser and go to `http://localhost:5173`.
2. Log in using the default **Administrator credentials** seeded by the initialization script:
   * **Email**: `admin@mail.com`
   * **Password**: `Password@123`
3. Navigate to **Admin Settings** (typically in the settings dashboard).
4. Enter your **Hugging Face Serverless API key** (needed to call LLaMA models for summarization and Q&A) and save. 
   *(Alternatively, you can set the key as an environment variable before starting the Flask server: `set HF_API_KEY=your_key` or `export HF_API_KEY=your_key`)*.
5. You can now log out and register a regular user account or continue using the admin account to process media uploads!