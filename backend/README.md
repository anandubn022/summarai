#  SummarAI - Complete Project Documentation

> **Your AI-Powered Audio & Video Summarization Platform**

---

##  What is SummarAI?

**SummarAI** is an intelligent web application that helps you:
1. **Upload** audio or video files (or paste a YouTube/online video URL)
2. **Automatically transcribe** what's being said in the media
3. **Generate summaries** of any length and style you prefer
4. **Ask questions** about your content and get AI-powered answers with exact timestamps
5. **Download reports** as PDF documents containing summaries, chat history, and full transcripts

### In Simple Terms 
Imagine uploading a 2-hour lecture video and within minutes having:
- A complete text transcript of everything said
- A bullet-point summary of key topics
- The ability to ask "What was said about quantum physics?" and get the answer with exact video timestamps

---

##  Project Structure - What Each File & Folder Does

```
sumrz_ai/
├── 📄 app.py                  # The main brain of the application
├── 📄 auth.py                 # Handles user login and registration
├── 📄 chat_history.py         # Manages chat conversations and messages
├── 📄 init_db.py              # Script to initialize and reset the database
├── 📄 requirements.txt        # List of software packages needed
├── 📄 API_DOCUMENTATION.md    # Technical guide for API endpoints
├── 📁 uploads/                # Where uploaded files are stored
└── 📁 __pycache__/            # Temporary files (auto-generated)
```

---

##  Detailed File Explanations

### 1️ `app.py` - The Main Application (The Brain)

**What it is:** This is the heart of SummarAI. It's like the central command center that coordinates everything.

**What it does:**
| Feature | Description |
|---------|-------------|
| **File Upload** | Accepts your audio/video files |
| **YouTube Downloads** | Downloads videos from YouTube URLs |
| **Transcription** | Converts speech to text using Whisper AI |
| **Smart Search** | Finds relevant parts of your video using FAISS |
| **Q&A System** | Answers your questions using LLaMA AI |
| **Summarization** | Creates summaries of any length/style |
| **PDF Export** | Generates downloadable reports |
| **Admin Panel** | Provides statistics for administrators |

**Key Functions Explained:**

| Function Name | What It Does (Simple Explanation) |
|---------------|----------------------------------|
| `upload_file()` | When you click "Upload", this receives your file, saves it, and starts processing |
| `upload_from_url()` | When you paste a YouTube link, this downloads the video first |
| `get_chat_status()` | Polls for the current processing status of a video |
| `transcribe_media()` | Uses AI (Whisper) to listen to audio and write down everything said |
| `chunk_text()` | Breaks the transcript into smaller pieces for easier searching |
| `build_faiss_index()` | Creates a "smart search index" so the AI can quickly find relevant parts |
| `search_relevant_chunks()` | When you ask a question, this finds the most relevant parts of the video |
| `call_llama_api()` | Sends requests to the LLaMA AI to generate human-like responses |
| `generate_summary()` | Creates a summary of your content (using admin-defined rules) |
| `generate_qa_response()` | Answers your questions about the video with timestamps |
| `create_pdf()` | Generates a downloadable PDF report |
| `format_timestamp()` | Converts seconds (like 125) into readable time (like [02:05]) |
| `get_admin_stats()` | (Admin) Returns platform-wide statistics |
| `get_admin_settings()` | (Admin) Fetches configurable summary rules |

**Example Flow - What Happens When You Upload a Video:**
```
1. You upload "lecture.mp4"
   ↓
2. app.py receives the file via upload_file()
   ↓
3. File is saved to uploads/ folder
   ↓
4. transcribe_media() uses Whisper AI to create transcript
   ↓
5. chunk_text() breaks transcript into searchable pieces
   ↓
6. build_faiss_index() creates a search index
   ↓
7. You receive: transcript preview, video URL, and a chat_id
```

---

### 2️ `auth.py` - User Authentication (The Security Guar)

**What it is:** This file handles everything related to user accounts - creating new accounts and logging in.

**What it does:**
- Lets new users sign up (register)
- Lets existing users log in
- Keeps track of who is a regular "user" vs an "admin"
- Provides user information when needed

**Key Functions Explained:**

| Function Name | What It Does |
|---------------|-------------|
| `register()` | Creates a new user account with name, email, password, and role |
| `login()` | Checks if email/password are correct and lets the user in |
| `get_all_users()` | Returns a list of all registered users (admin feature) |
| `get_user()` | Gets information about a specific user by their ID number |

**The User Model - What Information is Stored:**
```
User Account Contains:
├── id           → Unique number (like a user badge number)
├── full_name    → The person's name
├── email        → Email address (must be unique)
├── password     → The account password
├── role         → Either "user" or "admin"
└── created_at   → When the account was created
```

**Example - Creating a New Account:**
```
Input:  {"full_name": "John Doe", "email": "john@email.com", "password": "secret123"}
Result: New user created with id=1, role="user"
```

---

### 3️ `chat_history.py` - Chat Management (The Memory Keeper)

**What it is:** This file manages all chat conversations between users and the AI. Think of it as the app's memory system.

**What it does:**
- Saves every question you ask and every answer the AI gives
- Organizes chats by uploaded file (each file = one chat session)
- Lets you go back and view previous conversations
- Provides dashboard statistics

**Key Models (Data Structures):**

**Chat Model - One Conversation Session:**
```
Chat Session Contains:
├── id                  → Unique chat number
├── user_id             → Which user owns this chat
├── transcript_id       → Links to the transcribed file
├── file_name           → Name of uploaded file
├── file_size           → Size in bytes
├── file_url            → Where to find the file online
├── summary             → AI-generated summary
├── transcript_preview  → First 500 characters of transcript
├── full_transcript     → Complete transcript with timestamps
├── status              → "complete", "processing", "failed", etc.
├── error_message       → Specific error if processing failed
├── created_at          → When the chat was created
└── messages            → List of all Q&A messages
```

**Message Model - One Question or Answer:**
```
Message Contains:
├── id         → Unique message number
├── chat_id    → Which chat this belongs to
├── role       → "user" (question) or "assistant" (AI answer)
├── content    → The actual text
└── created_at → When the message was sent
```

**Key Functions Explained:**

| Function Name | What It Does |
|---------------|-------------|
| `get_chat_history()` | Shows all your previous chat sessions |
| `get_chat_detail()` | Opens a specific chat with all its messages |
| `add_message()` | Adds a new message to a chat |
| `update_chat_summary()` | Saves the generated summary to a chat |
| `delete_chat()` | Removes a chat and all its messages |
| `create_chat_session()` | Creates a new chat when you upload a file |
| `save_chat_message()` | Saves a question or answer to the database |
| `get_dashboard_stats()` | Gets statistics for the user's dashboard |

**Example - Viewing Chat History:**
```
Request: GET /chat-history (with your user ID)
Response: List of all your chats showing:
  - Chat #1: "lecture.mp4" - Dec 25 - Complete
  - Chat #2: "meeting.mp3" - Dec 24 - Complete
```

---

### 4️ `requirements.txt` - Dependencies (The Shopping List )

**What it is:** A list of all the external software packages that SummarAI needs to work.

**Each Package Explained:**

| Package | Version | Purpose (Simple Explanation) |
|---------|---------|------------------------------|
| `Flask` | 3.0.3 | The web framework - like the building foundation |
| `Flask-CORS` | 4.0.1 | Allows the frontend to talk to the backend |
| `SQLAlchemy` | 2.0.35 | Talks to the database (stores/retrieves data) |
| `psycopg2-binary` | 2.9.9 | Connects to PostgreSQL database |
| `openai-whisper` | 20231117 | AI that converts speech → text |
| `sentence-transformers` | 3.1.1 | Converts text → numbers for smart searching |
| `faiss-cpu` | 1.8.0 | Ultra-fast similarity search engine |
| `torch` | 2.4.1 | Deep learning framework (AI engine) |
| `transformers` | 4.45.2 | Library for using AI models like LLaMA |
| `accelerate` | 1.0.1 | Makes AI models run faster |
| `ffmpeg-python` | 0.2.0 | Processes video/audio files |
| `reportlab` | 4.2.5 | Creates PDF documents |
| `numpy` | 1.26.4 | Math library for handling numbers/arrays |
| `yt-dlp` | 2025.12.8 | Downloads videos from YouTube and other sites |
| `openai` | 2.14.0 | Client for communicating with LLaMA via Hugging Face |

---

### 5 `users_table.sql` - User Database Structure (The Blueprint )

**What it is:** Instructions for creating the database table that stores user information.

**The Table Structure:**
```sql
users table:
┌─────────────┬────────────────┬──────────────────────────────────┐
│ Column      │ Type           │ Description                      │
├─────────────┼────────────────┼──────────────────────────────────┤
│ id          │ SERIAL         │ Auto-incrementing unique ID      │
│ full_name   │ VARCHAR(255)   │ User's full name                 │
│ email       │ VARCHAR(255)   │ Unique email address             │
│ password    │ VARCHAR(255)   │ User's password                  │
│ role        │ VARCHAR(50)    │ "user" or "admin"                │
│ created_at  │ TIMESTAMP      │ Account creation date/time       │
└─────────────┴────────────────┴──────────────────────────────────┘
```

---

### 6 `chat_tables.sql` - Chat Database Structure (The Blueprint )

**What it is:** Instructions for creating the database tables for chats and messages.

**The Tables Structure:**

**Chats Table:**
```
┌──────────────────────┬────────────────┬──────────────────────────────────┐
│ Column               │ Type           │ Description                      │
├──────────────────────┼────────────────┼──────────────────────────────────┤
│ id                   │ SERIAL         │ Unique chat ID                   │
│ user_id              │ INTEGER        │ Which user owns this chat        │
│ transcript_id        │ INTEGER        │ Link to transcript               │
│ file_name            │ VARCHAR(255)   │ Uploaded file name               │
│ file_size            │ BIGINT         │ File size in bytes               │
│ file_url             │ VARCHAR(500)   │ URL to access the file           │
│ summary              │ TEXT           │ AI-generated summary             │
│ transcript_preview   │ TEXT           │ Partial transcript               │
│ status               │ VARCHAR(50)    │ Processing status                │
│ created_at           │ TIMESTAMP      │ When chat was created            │
└──────────────────────┴────────────────┴──────────────────────────────────┘
```

**Messages Table:**
```
┌──────────────┬────────────────┬──────────────────────────────────┐
│ Column       │ Type           │ Description                      │
├──────────────┼────────────────┼──────────────────────────────────┤
│ id           │ SERIAL         │ Unique message ID                │
│ chat_id      │ INTEGER        │ Which chat this belongs to       │
│ role         │ VARCHAR(50)    │ "user" or "assistant"            │
│ content      │ TEXT           │ The message text                 │
│ created_at   │ TIMESTAMP      │ When message was sent            │
└──────────────┴────────────────┴──────────────────────────────────┘
```

---

### 7️ `API_DOCUMENTATION.md` - API Reference (The Instruction Manual )

**What it is:** A technical guide that explains every available API endpoint - like a complete menu of everything the backend can do.

**What it contains:**
- All available URLs/routes
- What data to send to each endpoint
- What response to expect
- Error codes and their meanings
- Code examples for frontend integration

---

### 8️ `uploads/` Folder - File Storage (The Filing Cabinet )

**What it is:** The folder where all uploaded and downloaded media files are stored.

**What's inside:**
- Original uploaded audio/video files
- Extracted audio files (from video processing)
- Downloaded YouTube videos

**Example contents:**
```
uploads/
├── How_to_Make_a_Mobile_Phone.mp4       → An uploaded video
├── How_to_Make_a_Mobile_Phone_audio.mp4 → Audio extracted from video
└── url_audio_1150fef5.mp3               → Audio from a URL download
```

---

### 9️ `__pycache__/` Folder - Cache (The Shortcut Folder )

**What it is:** A folder automatically created by Python to store compiled versions of your code files.

**Why it exists:**
- Makes the app start faster
- You don't need to touch this folder
- It's automatically regenerated when needed

**Contents:**
- `auth.cpython-311.pyc` → Compiled version of auth.py
- `chat_history.cpython-311.pyc` → Compiled version of chat_history.py

---

## Complete API Endpoints Overview

### Authentication Endpoints

| Endpoint | Method | Purpose | Requires Login? |
|----------|--------|---------|-----------------|
| `/register` | POST | Create new account | No |
| `/login` | POST | Log into account | No |
| `/users` | GET | Get all users | No |
| `/users/{id}` | GET | Get specific user | No |

###  Upload & Processing Endpoints

| Endpoint | Method | Purpose | Requires Login? |
|----------|--------|---------|-----------------|
| `/upload` | POST | Upload audio/video file | Yes (optional) |
| `/upload-url` | POST | Process YouTube/URL video | Yes (optional) |
| `/chat-status/{id}` | GET | Poll for processing status | No |
| `/uploads/{filename}` | GET | Access uploaded files | No |

###  Chat & Q&A Endpoints

| Endpoint | Method | Purpose | Requires Login? |
|----------|--------|---------|-----------------|
| `/chat/{transcript_id}` | POST | Ask questions about content | Yes |
| `/chat-history` | GET | Get all your chats | Yes |
| `/chat-history/{chat_id}` | GET | Get specific chat details | Yes |
| `/chat-history/{chat_id}/messages` | POST | Add message to chat | Yes |
| `/chat-history/{chat_id}/summary` | PUT | Update chat summary | Yes |
| `/chat-history/{chat_id}` | DELETE | Delete a chat | Yes |
| `/dashboard` | GET | Get user statistics | Yes |

### Summarization Endpoints

| Endpoint | Method | Purpose | Requires Login? |
|----------|--------|---------|-----------------|
| `/summarize/{transcript_id}` | GET | Generate summary | No |
| `/summary-options` | GET | Get available options |  No |

### Download Endpoints

| Endpoint | Method | Purpose | Requires Login? |
|----------|--------|---------|-----------------|
| `/download/{transcript_id}` | GET | Download PDF report | No |

### Admin Endpoints

| Endpoint | Method | Purpose | Requires Login? |
|----------|--------|---------|-----------------|
| `/admin/stats` | GET | Platform statistics | Yes (Admin only) |
| `/admin/users` | GET | All user data | Yes (Admin only) |
| `/admin/settings` | GET | App settings | Yes (Admin only) |
| `/admin/settings` | PUT | Update settings | Yes (Admin only) |

---

## How Everything Works Together

### The Complete User Journey

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USER JOURNEY                                  │
└─────────────────────────────────────────────────────────────────────┘

1️ REGISTRATION
   User → /register → auth.py → Database → Account Created

2️ LOGIN
   User → /login → auth.py → User ID Returned

3️ UPLOAD FILE
   User → /upload → app.py
                     ↓
              Save file to uploads/
                     ↓
              Whisper AI transcribes audio
                     ↓
              Text is chunked and indexed
                     ↓
              Chat session created
                     ↓
               Returns transcript_id + chat_id

4️ ASK QUESTIONS
   User → /chat/{id} → app.py
                        ↓
                 Find relevant chunks (FAISS)
                        ↓
                 Send to LLaMA AI
                        ↓
                 Format answer with timestamps
                        ↓
                 Save to chat history
                        ↓
                  Returns answer with references

5️ VIEW HISTORY
   User → /chat-history → chat_history.py →  All past chats

6️ DOWNLOAD REPORT
   User → /download/{id} → app.py
                            ↓
                    Generate summary
                            ↓
                    Create PDF with:
                    - Summary
                    - Chat history
                    - Full transcript
                            ↓
                     PDF file downloaded
```

---

##  Summary Options Explained

When generating summaries, you can customize:

**Length Options:**
| Level | Description | Approximate Length |
|-------|-------------|-------------------|
| `short` | Brief overview | 3-5 sentences |
| `medium` | Balanced summary | 100-200 words |
| `detailed` | Comprehensive outline | 300+ words |

**Style Options:**
| Style | Output Format |
|-------|--------------|
| `bullet` | • Bullet points |
| `paragraph` | Flowing paragraphs |

---

##  AI Technologies Used

### 1. Whisper (by OpenAI)
- **Purpose:** Converts spoken words into written text
- **How it works:** Listens to audio, recognizes speech, outputs text with timestamps
- **Model used:** "base" model (can be upgraded to "small", "medium", "large" for better accuracy)

### 2. Sentence Transformers
- **Purpose:** Converts text into numerical vectors (embeddings)
- **How it works:** Transforms words into numbers that capture meaning
- **Model used:** "all-MiniLM-L6-v2" - fast and efficient

### 3. FAISS (by Facebook/Meta)
- **Purpose:** Ultra-fast similarity search
- **How it works:** Finds text chunks most similar to your question
- **Why needed:** Searching through hours of transcript in milliseconds

### 4. LLaMA (by Meta)
- **Purpose:** Generates human-like text responses
- **How it works:** Reads context + question, writes intelligent answers
- **Model used:** "meta-llama/Llama-3.1-8B-Instruct" via Hugging Face API

---

##  Database Schema Visualization

```
┌─────────────────┐         ┌──────────────────┐
│     users       │         │    transcripts   │
├─────────────────┤         ├──────────────────┤
│ id (PK)         │         │ id (PK)          │
│ full_name       │         │ filename         │
│ email           │         │ transcript_text  │
│ password        │         │ embeddings_index │
│ role            │         │ created_at       │
│ created_at      │         └──────────────────┘
└────────┬────────┘                   │
         │                            │
         │ user_id                    │ transcript_id
         ▼                            ▼
┌─────────────────┐         ┌──────────────────┐
│     chats       │─────────│    Relationship  │
├─────────────────┤         └──────────────────┘
│ id (PK)         │
│ user_id (FK)    │──────┐
│ transcript_id   │      │
│ file_name       │      │
│ file_size       │      │
│ file_url        │      │
│ summary         │      │
│ transcript_prev │      │
│ full_transcript │      │
│ status          │      │
│ created_at      │      │
└────────┬────────┘      │
         │               │
         │ chat_id       │
         ▼               │
┌─────────────────┐      │
│    messages     │      │
├─────────────────┤      │
│ id (PK)         │      │
│ chat_id (FK)    │──────┘
│ role            │
│ content         │
│ created_at      │
└─────────────────┘
```

**Relationship Explanation:**
- One **User** can have many **Chats**
- One **Chat** can have many **Messages**
- One **Transcript** can be linked to many **Chats**

---

##  File Type Support

### Supported Upload Formats:
| Format | Type | Description |
|--------|------|-------------|
| `.mp4` | Video | MPEG-4 video file |
| `.avi` | Video | Audio Video Interleave |
| `.mov` | Video | QuickTime movie |
| `.mp3` | Audio | MPEG audio layer 3 |
| `.wav` | Audio | Waveform audio |
| `.m4a` | Audio | MPEG-4 audio |

### Maximum File Size: **100 MB**

---

##  Authentication Flow

The app uses a simple header-based authentication:

```
┌──────────────────────────────────────────────────────────────┐
│                     AUTHENTICATION FLOW                       │
└──────────────────────────────────────────────────────────────┘

1️ Login Request
   POST /login
   Body: {"email": "user@example.com", "password": "pass123"}

2️ Server Response
   {
     "message": "Login successful",
     "user": {
       "id": 1,
       "full_name": "John Doe",
       "email": "user@example.com",
       "role": "user"
     }
   }

3️ Frontend Stores User ID
   localStorage.setItem('user', JSON.stringify(response.data.user));

4️ Subsequent Requests Include Header
   Headers: {
     "X-User-Id": "1"
   }

5️ Server Validates User ID
   Request received → Extract X-User-Id → Verify user exists → Allow/Deny
```

---

## Admin Panel Features

Administrators have access to special endpoints:

### Platform Statistics (`/admin/stats`)
| Metric | Description |
|--------|-------------|
| Total Users | Number of registered users (excluding admins) |
| Total Files | Number of processed transcripts |
| Total Hours | Total duration of all processed media |
| Active Users | Users active in the last 30 days |
| Growth Rate | User growth compared to last month |

### User Management (`/admin/users`)
| Data | Description |
|------|-------------|
| User Details | Name, email, ID |
| Files Processed | How many files each user uploaded |
| Hours Processed | Total duration of user's media |
| Last Active | When user last created a chat |
| Status | Active or Inactive |

### Settings Management (`/admin/settings`)
| Setting | Purpose |
|---------|---------|
| Summary Lengths | Available length options (Short, Medium, Long) |
| Summary Styles | Available style options (Bullet, Paragraph, etc.) |

---

##  Glossary of Terms

| Term | Simple Explanation |
|------|-------------------|
| **API** | A way for different software to talk to each other |
| **Endpoint** | A specific URL that does something when you visit it |
| **Transcript** | Written text of everything spoken in audio/video |
| **Embedding** | Converting text into numbers that capture meaning |
| **FAISS** | A super-fast search engine for finding similar text |
| **RAG** | Retrieval Augmented Generation - finding info then generating answers |
| **LLaMA** | A large language model by Meta that can understand and write text |
| **Whisper** | OpenAI's speech recognition AI |
| **Flask** | A Python framework for building web applications |
| **SQLAlchemy** | A tool for working with databases in Python |
| **PostgreSQL** | A database system for storing all the app's data |
| **Blueprint** | A way to organize code into modules in Flask |
| **CORS** | Security feature that allows websites to share data |


---

##  Error Codes Reference

| Code | Meaning | When It Happens |
|------|---------|-----------------|
| 200 | Success | Request completed successfully |
| 201 | Created | New resource was created |
| 400 | Bad Request | Missing or invalid data in request |
| 401 | Unauthorized | You're not logged in or token expired |
| 403 | Forbidden | You don't have permission |
| 404 | Not Found | The requested resource doesn't exist |
| 409 | Conflict | Email already registered |
| 500 | Server Error | Something went wrong on the server |

---

##  Quick Reference - Common Operations

### Upload a File and Ask Questions
```
1. POST /upload (with file) → Get transcript_id and chat_id
2. POST /chat/{transcript_id} (with question and chat_id) → Get answer
3. GET /chat-history/{chat_id} → See all Q&A history
```

### Generate and Save a Summary
```
1. GET /summarize/{transcript_id}?level=medium&style=bullet&chat_id=1
   → Summary is generated AND saved to the chat
```

### Download Complete Report
```
1. GET /download/{transcript_id}?chat_id=1
   → Downloads PDF with summary, Q&A history, and transcript
```

---

##  Important Notes

1. **The server runs on:** `http://localhost:5000`
2. **Database used:** PostgreSQL (database name: `summarai`)
3. **AI API used:** Hugging Face API (requires API key)
4. **File storage:** Local `uploads/` folder
5. **Max file size:** 100 MB
6. **Supported formats:** MP4, AVI, MOV, MP3, WAV, M4A

---

##  Summary

**SummarAI** is a complete backend system that:
-  Manages user accounts with role-based access
-  Processes audio and video files into searchable transcripts
-  Provides AI-powered Q&A with timestamp references
-  Generates customizable summaries
-  Maintains chat history for every uploaded file
-  Creates downloadable PDF reports
-  Offers admin analytics and settings management
