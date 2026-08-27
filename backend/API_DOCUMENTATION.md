# SummarAI API Documentation

**Base URL:** `http://localhost:5000`

---

## Table of Contents
1. [Authentication](#authentication)
2. [User Registration & Login](#user-registration--login)
3. [File Upload & Transcription](#file-upload--transcription)
4. [Chat & Q&A](#chat--qa)
5. [Summarization](#summarization)
6. [Chat History](#chat-history)
7. [Download](#download)
8. [Dashboard Statistics](#dashboard-statistics)
9. [Admin Panel](#admin-panel)

---

## Authentication

All authenticated endpoints require the `X-User-Id` header:

```
X-User-Id: {user_id}
```

---

## User Registration & Login

### POST /register
Register a new user.

**Request:**
```json
{
  "full_name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "role": "user"  // Optional, defaults to "user"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "full_name": "John Doe",
    "email": "user@example.com",
    "role": "user",
    "created_at": "2024-12-25T00:00:00"
  }
}
```

**Errors:**
| Code | Message |
|------|---------|
| 400 | Full name, email and password are required |
| 400 | Invalid role. Must be "user" or "admin" |
| 409 | Email already registered |

---

### POST /login
Login and get user data with role.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "full_name": "John Doe",
    "email": "user@example.com",
    "role": "user",
    "created_at": "2024-12-25T00:00:00"
  }
}
```

**Errors:**
| Code | Message |
|------|---------|
| 400 | Email and password are required |
| 401 | Invalid email or password |

---

### GET /users
Get all users (admin functionality).

**Response (200):**
```json
{
  "users": [
    {
      "id": 1,
      "full_name": "John Doe",
      "email": "user@example.com",
      "role": "user",
      "created_at": "2024-12-25T00:00:00"
    }
  ]
}
```

---

### GET /users/{user_id}
Get a specific user by ID.

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "full_name": "John Doe",
    "email": "user@example.com",
    "role": "user",
    "created_at": "2024-12-25T00:00:00"
  }
}
```

**Errors:**
| Code | Message |
|------|---------|
| 404 | User not found |

---

## File Upload & Transcription

### POST /upload
Upload audio/video file for transcription.

**Headers:**
```
Content-Type: multipart/form-data
X-User-Id: {user_id}  // Optional, creates chat session if provided
```

**Request:**
- `file`: Audio/video file (mp4, avi, mov, mp3, wav, m4a)
- `user_id`: (Optional) User ID for creating chat session

**Supported Formats:** MP4, AVI, MOV, MP3, WAV, M4A  
**Max File Size:** 100MB

**Response (200):**
```json
{
  "chat_id": 1,
  "transcript_id": 1,
  "status": "processing"
}
```

**Errors:**
| Code | Message |
|------|---------|
| 400 | No file part |
| 400 | No selected file |
| 400 | Invalid file type |

---

### POST /upload-url
Download and process a video from a URL (YouTube, etc.).

**Headers:**
```
Content-Type: application/json
X-User-Id: {user_id}  // Optional
```

**Request Body:**
```json
{
  "url": "https://www.youtube.com/watch?v=...",
  "user_id": 1,
  "summaryLevel": "medium",
  "summaryStyle": "bullet"
}
```

**Response (200):**
```json
{
  "chat_id": 5,
  "transcript_id": 12,
  "status": "processing"
}
```

**Common YouTube/URL Errors:**
- `This video is private and cannot be accessed.`
- `This video requires age verification and cannot be downloaded.`
- `Live streams cannot be processed. Please wait until the stream has ended.`
- `Unsupported URL. This website or video format is not supported.`

---

### GET /chat-status/{chat_id}
Poll for the current processing status of a chat session.

**Response (200):**
```json
{
  "chat_id": 1,
  "status": "transcribing", // uploading, extracting, transcribing, indexing, summarizing, completed, failed
  "error_message": null,     // Contains error description if status is 'failed'
  "transcript_id": 1,
  "file_name": "video.mp4",
  "file_size": 1234567,
  "file_url": "/uploads/video.mp4",
  "summary": "AI summary...",
  "transcript_preview": "...",
  "full_transcript": "..."
}
```

---

### GET /uploads/{filename}
Serve uploaded files for playback.

**Response:** Binary file (video/audio)

---

## Chat & Q&A

### POST /chat/{transcript_id}
Ask a question about a transcript.

**Headers:**
```
Content-Type: application/json
X-User-Id: {user_id}
```

**Request:**
```json
{
  "question": "What is this video about?",
  "chat_id": 1  // REQUIRED to save messages to history
}
```

**Response (200):**
```json
{
  "answer": "This video is about making mobile phones. It covers the use of CAD software for 3D models, T-RUS aluminum material, and SMT robot assembly process.\nReferences: [2s], [16s], [22s]"
}
```

**Errors:**
| Code | Message |
|------|---------|
| 400 | No question provided |
| 404 | Transcript not found |

**Note:** If `chat_id` is not provided, the answer will still be generated but messages will NOT be saved to history.

---

## Summarization

### GET /summarize/{transcript_id}
Generate a summary of the transcript.

**Query Parameters:**
| Param | Values | Default | Description |
|-------|--------|---------|-------------|
| level | short, medium, detailed | medium | Summary length |
| style | bullet, paragraph | bullet | Output format |

**Example:** `/summarize/1?level=short&style=paragraph`

**Response (200):**
```json
{
  "summary": "This video demonstrates the mobile phone manufacturing process..."
}
```

**Errors:**
| Code | Message |
|------|---------|
| 404 | Transcript not found |

---

### GET /summary-options
Get available summary length and style options with their admin-defined rules.

**Response (200):**
```json
{
  "summaryLengths": [
    { "name": "Short", "description": "Keep it very brief (3-5 bullet points)..." },
    { "name": "Medium", "description": "Provide a moderate overview..." },
    { "name": "Long", "description": "Create a detailed comprehensive summary..." }
  ],
  "summaryStyles": [
    { "name": "Bullet Points", "description": "Use bullet points with clear headers..." },
    { "name": "Paragraph", "description": "Write in flowing paragraphs..." },
    { "name": "Executive Summary", "description": "Professional executive format..." }
  ]
}
```

---

## Chat History

All chat history endpoints require authentication via `X-User-Id` header.

### GET /chat-history
Get all chat sessions for the authenticated user.

**Headers:**
```
X-User-Id: {user_id}
```

**Response (200):**
```json
{
  "chats": [
    {
      "id": 1,
      "title": "video.mp4",
      "date": "Dec 25",
      "status": "complete"
    },
    {
      "id": 2,
      "title": "tutorial.mp4",
      "date": "Dec 24",
      "status": "complete"
    }
  ]
}
```

**Errors:**
| Code | Message |
|------|---------|
| 401 | Authentication required. Provide X-User-Id header |

---

### GET /chat-history/{chat_id}
Get full chat details with messages.

**Headers:**
```
X-User-Id: {user_id}
```

**Response (200):**
```json
{
  "id": 1,
  "transcript_id": 22,
  "file_name": "video.mp4",
  "file_size": 1234567,
  "summary": "AI generated summary...",
  "transcript_preview": "[00:00:02 - 00:00:04] Designers use CAD...",
  "file_url": "/uploads/video.mp4",
  "status": "complete",
  "created_at": "2024-12-25T00:00:00",
  "messages": [
    { "role": "user", "content": "What is this about?" },
    { "role": "assistant", "content": "This video is about..." },
    { "role": "user", "content": "Tell me more" },
    { "role": "assistant", "content": "The process involves..." }
  ]
}
```

**Errors:**
| Code | Message |
|------|---------|
| 401 | Authentication required |
| 404 | Chat not found |

---

### POST /chat-history/{chat_id}/messages
Add a message to a chat.

**Headers:**
```
Content-Type: application/json
X-User-Id: {user_id}
```

**Request:**
```json
{
  "role": "user",
  "content": "What is the main topic?"
}
```

**Response (201):**
```json
{
  "message": {
    "id": 1,
    "role": "user",
    "content": "What is the main topic?",
    "created_at": "2024-12-25T00:00:00"
  }
}
```

**Errors:**
| Code | Message |
|------|---------|
| 400 | role and content are required |
| 401 | Authentication required |
| 404 | Chat not found |

---

### PUT /chat-history/{chat_id}/summary
Update the summary for a chat.

**Headers:**
```
Content-Type: application/json
X-User-Id: {user_id}
```

**Request:**
```json
{
  "summary": "Updated summary text..."
}
```

**Response (200):**
```json
{
  "message": "Summary updated"
}
```

**Errors:**
| Code | Message |
|------|---------|
| 400 | summary is required |
| 401 | Authentication required |
| 404 | Chat not found |

---

### DELETE /chat-history/{chat_id}
Delete a chat and all its messages.

**Headers:**
```
X-User-Id: {user_id}
```

**Response (200):**
```json
{
  "message": "Chat deleted"
}
```

**Errors:**
| Code | Message |
|------|---------|
| 401 | Authentication required |
| 404 | Chat not found |

---

## Download

### GET /download/{transcript_id}
Download the summary as a PDF file.

**Response:** Binary PDF file download

**Errors:**
| Code | Message |
|------|---------|
| 404 | Transcript not found |

---

## Dashboard Statistics

### GET /dashboard
Get statistics and recent file history for the authenticated user.

**Headers:**
```
X-User-Id: {user_id}
```

**Response (200):**
```json
{
  "stats": {
    "totalFiles": 15,
    "totalMessages": 42,
    "usagePercentage": 30,
    "summariesGenerated": 12
  },
  "recentFiles": [
    {
      "id": 1,
      "fileName": "video.mp4",
      "size": "15.5 MB",
      "duration": "10 min",
      "uploadedAt": "2 hours ago",
      "createdAt": "Jan 22, 10:15",
      "type": "File",
      "status": "Completed"
    }
  ]
}
```

---

## Admin Panel

### GET /admin/stats
Get platform-wide statistics for administrators.

**Headers:**
```
X-User-Id: {admin_id}
```

**Response (200):**
```json
{
  "totalUsers": 150,
  "totalFiles": 1200,
  "totalHours": 45.5,
  "activeUsers": 85,
  "growthRate": 12.5
}
```

### GET /admin/users
Get detailed list of all users and their usage.

**Response (200):**
```json
{
  "users": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@mail.com",
      "filesProcessed": 10,
      "hoursProcessed": 5.2,
      "lastActive": "2024-12-25T00:00:00",
      "status": "active",
      "plan": "Basic"
    }
  ]
}
```

### GET /admin/settings
Get the current configurable summary lengths and styles.

**Response (200):** Same as `GET /summary-options`

### PUT /admin/settings
Update the summary length and style descriptions.

**Request Body:**
```json
{
  "summaryLengths": [
    { "name": "Short", "description": "Updated rule..." }
  ],
  "summaryStyles": [
    { "name": "Bullet Points", "description": "Updated rule..." }
  ]
}
```

---

## Database Schema

### users
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### transcripts
```sql
CREATE TABLE transcripts (
  id SERIAL PRIMARY KEY,
  filename VARCHAR(255),
  transcript_text TEXT,
  embeddings_index INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### chats
```sql
CREATE TABLE chats (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  transcript_id INTEGER NOT NULL,
  file_name VARCHAR(255),
  file_size BIGINT,
  file_url VARCHAR(500),
  summary TEXT,
  transcript_preview TEXT,
  full_transcript TEXT,
  status VARCHAR(50) DEFAULT 'complete',
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### messages
...

### app_settings
```sql
CREATE TABLE app_settings (
    id SERIAL PRIMARY KEY,
    summary_lengths JSON,
    summary_styles JSON,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
```sql
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  chat_id INTEGER NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Frontend Integration Example

```javascript
// Setup axios with base URL
const api = axios.create({
  baseURL: 'http://localhost:5000'
});

// Get auth headers
const getHeaders = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  return {
    'Content-Type': 'application/json',
    'X-User-Id': user?.id?.toString()
  };
};

// Login
const login = async (email, password) => {
  const res = await api.post('/login', { email, password });
  localStorage.setItem('user', JSON.stringify(res.data.user));
  return res.data;
};

// Upload file
const uploadFile = async (file, userId) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('user_id', userId);
  return await api.post('/upload', formData);
};

// Get chat history
const getChatHistory = async () => {
  return await api.get('/chat-history', { headers: getHeaders() });
};

// Get chat details
const getChatDetail = async (chatId) => {
  return await api.get(`/chat-history/${chatId}`, { headers: getHeaders() });
};

// Send chat message
const sendMessage = async (transcriptId, question, chatId) => {
  return await api.post(
    `/chat/${transcriptId}`,
    { question, chat_id: chatId },
    { headers: getHeaders() }
  );
};

// Get summary
const getSummary = async (transcriptId, level = 'medium', style = 'bullet') => {
  return await api.get(`/summarize/${transcriptId}?level=${level}&style=${style}`);
};
```
