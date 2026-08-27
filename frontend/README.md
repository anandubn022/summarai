# SUMMARAI - AI-Powered Media Summarization Platform

> Transform your audio and video content into intelligent, actionable insights using advanced AI technology.

---

##  Table of Contents

1. [What is SUMMARAI?](#what-is-summarai)
2. [What Can You Do With This App?](#what-can-you-do-with-this-app)
3. [Project Structure Overview](#project-structure-overview)
4. [Root Files Explained](#root-files-explained)
5. [The `src` Folder - Where the Magic Happens](#the-src-folder---where-the-magic-happens)
6. [Pages Explained](#pages-explained)
7. [Components Explained](#components-explained)
8. [API Functions Explained](#api-functions-explained)
9. [Context (State Management) Explained](#context-state-management-explained)
10. [Data Files Explained](#data-files-explained)
11. [How Everything Works Together](#how-everything-works-together)
12. [User Journeys](#user-journeys)
13. [Technologies Used](#technologies-used)

---

## What is SUMMARAI?

SUMMARAI is a web application that helps you:
- **Upload audio or video files** (like meeting recordings, podcasts, or YouTube videos)
- **Get automatic transcriptions** (convert speech to text)
- **Generate AI summaries** (get key points without watching the whole video)
- **Ask questions** about the content (chat with your media)
- **Navigate using timestamps** (click on any time to jump to that moment)
- **Download summaries as PDF** (save and share your insights)

Think of it as your personal assistant that watches/listens to your media and gives you the important parts!

---

## What Can You Do With This App?

### As a Regular User:
1. **Sign up** for an account
2. **Upload** video/audio files OR paste a YouTube URL
3. **Wait** a few minutes while AI processes your file
4. **Read** the summary and full transcription
5. **Ask questions** like "What was the main decision?" or "Who said what about the budget?"
6. **Click timestamps** to jump to specific moments in the video
7. **Download** the summary as a PDF

### As an Admin:
1. **View statistics** about all users
2. **Monitor user activity** (who's using the platform)
3. **Configure settings** (change summary length options, styles, etc.)

---

## Project Structure Overview

Here's what the project folder looks like:

```
sumrz_ai/
├── public/                    # Static files (icons, images)
├── src/                       # Main source code folder
│   ├── api/                   # Code that talks to the server
│   ├── assets/                # Images, fonts, etc.
│   ├── components/            # Reusable UI pieces
│   ├── context/               # Shared data across the app
│   ├── data/                  # Sample/dummy data
│   ├── pages/                 # Full screen views
│   ├── App.jsx                # Main app file
│   ├── App.css                # Main app styles
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── .gitignore                 # Files Git should ignore
├── eslint.config.js           # Code quality rules
├── index.html                 # Main HTML file
├── package.json               # Project info & dependencies
├── package-lock.json          # Exact dependency versions
├── vite.config.js             # Build tool configuration
└── README.md                  # This file!
```

---

## Root Files Explained

### `.gitignore`
**What it does:** Tells Git (version control) which files NOT to track.

**Why it exists:** Some files shouldn't be shared:
- `node_modules/` - Very large folder with downloaded packages
- `dist/` - Built production files
- Personal configuration files

**In simple terms:** Like a "do not copy" list for when sharing the project.

---

### `eslint.config.js`
**What it does:** Contains rules for writing clean, error-free code.

**Why it exists:** Helps developers:
- Catch mistakes before they cause problems
- Write consistent code style
- Avoid common programming errors

**In simple terms:** Like a spell-checker, but for code!

---

### `index.html`
**What it does:** The main HTML file that loads in your browser.

**What's inside:**
```html
<div id="root"></div>
```
This empty div is where the entire React app gets inserted.

**Why it exists:** Every website needs an HTML file - this is the foundation that everything builds on.

---

### `package.json`
**What it does:** The project's "ID card" containing:
- **Project name:** `sumrz_ai`
- **Scripts:** Commands to run the app
- **Dependencies:** Libraries the project needs

**Key Scripts:**
| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts the app in development mode |
| `npm run build` | Creates production-ready files |
| `npm run lint` | Checks code for errors |

**Key Dependencies:**
| Library | Purpose |
|---------|---------|
| `react` | Building user interfaces |
| `react-router-dom` | Navigation between pages |
| `axios` | Making requests to the server |
| `lucide-react` | Beautiful icons |

---

### `package-lock.json`
**What it does:** Records the EXACT versions of all packages used.

**Why it exists:** Ensures everyone has identical package versions (avoids "works on my computer" problems).

**In simple terms:** A detailed receipt of every package installed.

---

### `vite.config.js`
**What it does:** Configures Vite (the build tool).

**Why Vite?** 
- Super fast development server
- Quick page refreshes when you change code
- Efficient production builds

---

## The `src` Folder - Where the Magic Happens

This folder contains all the actual application code.

### `main.jsx` - The Starting Point
```javascript
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(<App />);
```

**What it does:**
1. Finds the `root` div in `index.html`
2. Puts our entire React `App` inside it
3. Loads global CSS styles

**In simple terms:** The "on" button that starts everything!

---

### `App.jsx` - The Control Center
**What it does:** Defines ALL the pages and how to navigate between them.

**Structure:**
```
AuthProvider (wraps everything - handles login state)
└── Router (handles navigation)
    ├── Layout (navbar + content)
    │   ├── / → LandingPage
    │   ├── /signup → SignUp
    │   ├── /login → Login
    │   ├── /features → Features
    │   ├── /how-it-works → HowItWorks
    │   ├── /about → About
    │   ├── /dashboard → Dashboard (login required)
    │   ├── /upload → UploadMedia (login required)
    │   └── /processing → ProcessingStatus (login required)
    ├── /admin → AdminDashboard (admin only)
    ├── /admin/settings → AdminSettings (admin only)
    └── /admin/templates → AdminTemplates (admin only - *Planned*)
```

**Key Concepts:**
- **Public Routes:** Anyone can visit (landing page, login, signup, features, etc.)
- **Protected Routes:** Must be logged in (dashboard, upload, processing)
- **Admin Routes:** Only admins can access (admin dashboard, settings)

---

### `index.css` - Global Styles
**What it does:** Defines the overall look and feel used across the entire app.

**Key things it sets:**
- **Color palette** (greens, darks, grays)
- **Font family** (Clean, modern fonts)
- **Common CSS variables** (reusable colors and measurements)

**Color Palette:**
| Color | Purpose |
|-------|---------|
| `#00D09C` | Primary green (buttons, highlights) |
| `#0A1628` | Dark background |
| `#1A2332` | Card backgrounds |
| `#F8FAFC` | Light text/backgrounds |

---

## Pages Explained

Each page is a React component that represents a full screen. Each has:
- **`.jsx` file:** The logic and structure
- **`.css` file:** The styling

### `LandingPage.jsx` - Home Page
| Aspect | Description |
|--------|-------------|
| **URL** | `/` (root) |
| **Purpose** | First thing visitors see - convinces them to sign up |
| **What it shows** | Hero section with tagline, feature list, statistics |
| **Key features** | "Try it Now" button, animated stats |

**Stats displayed:**
- 50K+ Files Processed
- 99.2% Accuracy Rate
- 10M+ Hours Analyzed

---

### `SignUp.jsx` - Registration Page
| Aspect | Description |
|--------|-------------|
| **URL** | `/signup` |
| **Purpose** | Create new user accounts |
| **Fields** | Full Name, Email, Password, Confirm Password |
| **Validation** | Password must be 6+ characters, passwords must match |

**Process:**
1. User fills in form
2. Clicks "Create Account"
3. Data sent to server via `registerUser()` API function
4. On success: Shows message → Redirects to login
5. On error: Displays error message

---

### `Login.jsx` - Sign In Page
| Aspect | Description |
|--------|-------------|
| **URL** | `/login` |
| **Purpose** | Let existing users sign in |
| **Fields** | Email, Password |

**Process:**
1. User enters credentials
2. Clicks "Sign In"
3. Data sent to server via `loginUser()` API function
4. On success:
   - Regular user → Goes to `/dashboard`
   - Admin user → Goes to `/admin`
5. On error: Shows error message

---

### `Dashboard.jsx` - User Home
| Aspect | Description |
|--------|-------------|
| **URL** | `/dashboard` |
| **Access** | Logged-in users only |
| **Purpose** | Show user's activity overview |

**What it displays:**
- Welcome message with user's name
- Statistics cards:
  - Total Files uploaded
  - Total Messages exchanged
  - Usage percentage this month
  - Summaries generated
- Recent files table
- "New Upload" button

**Data source:** Fetches from `/dashboard` API endpoint

---

### `UploadMedia.jsx` - The Main Feature
| Aspect | Description |
|--------|-------------|
| **URL** | `/upload` |
| **Access** | Logged-in users only |
| **Purpose** | Upload files and view summaries |
| **Size** | 742 lines - the largest and most complex page |

**Three Views:**

1. **Upload Form View:**
   - Drag and drop file area
   - OR paste YouTube URL
   - Select summary preferences (length, style)
   - "Process Media" button

2. **Result View (after processing):**
   - Video player with playback controls
   - Full transcription (with clickable timestamps)
   - AI-generated summary
   - Chat interface to ask questions
   - Copy/Download PDF buttons

3. **Chat History View:**
   - Left sidebar shows previous chats
   - Click any chat to view its summary

**Key Functions:**
| Function | What it does |
|----------|--------------|
| `handleDrop()` | Accepts dragged files |
| `handleProcess()` | Starts the upload/processing |
| `handleSendMessage()` | Sends chat questions |
| `handleTimestampClick()` | Jumps video to that time |
| `handleExportPDF()` | Downloads summary as PDF |

---

### `ProcessingStatus.jsx` - Loading Screen
| Aspect | Description |
|--------|-------------|
| **URL** | `/processing` |
| **Access** | Logged-in users only |
| **Purpose** | Show progress while file is being processed |

**Processing Steps (Real-time Polling):**
1. **Uploading file / Downloading video** (if URL) - Status: `uploading` / `downloading`
2. **Extracting audio** - Status: `extracting`
3. **Transcribing audio** - Status: `transcribing`
4. **Indexing & Summarizing** - Status: `indexing` & `summarizing`

**Flow:**
1. Receives file/URL from UploadMedia page
2. Shows animated progress using a circular spinner
3. Calls API (`/upload` or `/upload-url`) to start background task
4. **Polls `/chat-status/{id}`** every 2 seconds until status is "completed" or "failed"
5. If "failed", displays the `error_message` from the server
6. On success, redirects back to UploadMedia with the full results

---

### `Features.jsx` - Feature Showcase
| Aspect | Description |
|--------|-------------|
| **URL** | `/features` |
| **Purpose** | Display app capabilities |

**Features Highlighted:**
1. **Multi-Format Support** - MP3, MP4, WAV, M4A, WebM, FLAC
2. **Fast Transcription** - AI-powered quick processing
3. **AI Summarization** - Short, medium, or detailed summaries
4. **Timestamp Navigation** - Click to jump in video

---

### `HowItWorks.jsx` - Step-by-Step Guide
| Aspect | Description |
|--------|-------------|
| **URL** | `/how-it-works` |
| **Purpose** | Explain the process to new users |

**Steps Shown:**
1. **Upload Your Media** - Drag file or paste URL
2. **AI Processing** - Transcription happens
3. **Get Your Summary** - Receive organized summary
4. **Ask Questions** - Chat with your content

---

### `About.jsx` - Company Information
| Aspect | Description |
|--------|-------------|
| **URL** | `/about` |
| **Purpose** | Tell users about SUMMARAI's mission |

**Sections:**
- Mission statement
- What we do (cards: Transcription, Summarization, Interactive)
- Why choose us (bullet points)
- Call to action

---

### `AdminDashboard.jsx` - Admin Control Panel
| Aspect | Description |
|--------|-------------|
| **URL** | `/admin` |
| **Access** | Admin users only |
| **Purpose** | Monitor platform usage |

**What Admins See:**
- **Stats Grid:**
  - Total Users
  - Total Files
  - Hours Processed
  - Active Users
  - Growth Rate
- **User Activity Table:**
  - User name & email
  - Subscription plan
  - Files processed
  - Hours processed
  - Last active time
  - Status (active/inactive)

---

### `AdminSettings.jsx` - Admin Configuration
| Aspect | Description |
|--------|-------------|
| **URL** | `/admin/settings` |
| **Access** | Admin users only |
| **Purpose** | Configure summary options |

**What Admins Can Configure:**
1. **Summary Length Options** - Add/remove options like "Short", "Medium", "Long"
2. **Summary Style Options** - Add/remove styles like "Bullet Points", "Paragraph"

**How it works:**
- Fetches current settings from server
- Admin can add new options (type text + click "+")
- Admin can remove options (click "X" on tag)
- Changes are tracked
- "Save Changes" button saves to server

---

### `AdminTemplates.jsx` - Template Management
| Aspect | Description |
|--------|-------------|
| **URL** | `/admin/templates` (Planned) |
| **Access** | Admin users only |
| **Purpose** | Manage reusable summary and chat response templates |

**Features:**
- Toggle between Summary and Chat Templates
- View template grid with "Default" markers
- Add/Edit modals for template names, descriptions, and rules
- Form validation for length, style, and tone

---

## Components Explained

Components are reusable UI pieces used across multiple pages.

### `Navbar.jsx` - Top Navigation Bar
**Used on:** All pages with the Layout

**What it contains:**
- SUMMARAI logo (links to home)
- Navigation links (Features, How it Works, Dashboard, Chat/Upload, About)
- Login/Signup buttons (when logged out)
- Logout button (when logged in)

**Special Features:**
- Logout confirmation modal (popup asking "Are you sure?")
- Mobile hamburger menu

---

### `Layout.jsx` - Page Wrapper
**Purpose:** Wraps pages with the Navbar

**Structure:**
```
<Navbar />
<Outlet />  ← This is where page content appears
```

---

### `ProtectedRoute.jsx` - Access Control
**Purpose:** Blocks unauthorized access to protected pages

**How it works:**
1. Check if user is logged in
2. If NOT logged in → Redirect to `/login`
3. If `adminOnly` is set and user is NOT admin → Redirect to `/dashboard`
4. Otherwise → Show the page

**Used for:**
- Dashboard, Upload, Processing (requires login)
- Admin pages (requires admin role)

---

### `ChatSidebar.jsx` - Chat History Panel
**Used in:** UploadMedia page

**What it shows:**
- "New Chat" button
- List of previous chat sessions with:
  - Chat title
  - Date created
  - Status indicator (✓ for complete)

**Actions:**
- Click a chat → Load that conversation
- Click "New Chat" → Start fresh upload

---

### `ChatView.jsx` - Conversation Display
**Used in:** UploadMedia page

**What it shows:**
- Chat header (title, file name, duration, date)
- Action buttons (Copy, Export PDF)
- Message history:
  - System messages (file uploads)
  - AI responses (summaries, answers)
- Quick summary card

---

### `StatCard.jsx` - Statistics Display Card
**Used in:** Dashboard page

**Props (inputs) it receives:**
| Prop | Description |
|------|-------------|
| `type` | Icon type: files, hours, usage, summaries |
| `label` | What the stat measures |
| `value` | The number to display |

**Example:** "Total Files: 24"

---

### `FileTable.jsx` - Recent Files Table
**Used in:** Dashboard page

**Columns:**
- File Name
- File Type
- Status (Complete/Processing)
- Date

**Displays** a list of recently uploaded files.

---

### `AdminSidebar.jsx` - Admin Navigation
**Used in:** AdminDashboard, AdminSettings

**What it contains:**
- SUMMARAI logo with "Admin Panel" subtitle
- Navigation links:
  - Dashboard
  - Settings
- Logout button with confirmation modal
- Mobile toggle support

---

## API Functions Explained

Located in `src/api/api.js` - these functions communicate with the backend server.

### Connection Setup
```javascript
const api = axios.create({
    baseURL: 'http://localhost:5000',
    headers: { 'Content-Type': 'application/json' }
});
```
All API calls go to `http://localhost:5000` (the backend server).

---

### Authentication Functions

| Function | What it does | When it's used |
|----------|--------------|----------------|
| `registerUser(email, password, fullName)` | Creates new account | SignUp page |
| `loginUser(email, password)` | Logs in user | Login page |
| `getAllUsers()` | Gets all users (admin) | Admin dashboard |

---

### Upload & Transcription Functions

| Function | What it does | When it's used |
|----------|--------------|----------------|
| `uploadMedia(file, userId, prefs)` | Uploads file for processing | ProcessingStatus page |
| `uploadMediaUrl(url, userId, prefs)` | Submits YouTube URL | ProcessingStatus page |

---

### Summary & Chat Functions

| Function | What it does | When it's used |
|----------|--------------|----------------|
| `getSummary(transcriptId, level, style, chatId)` | Gets AI summary | After upload |
| `chatWithTranscript(transcriptId, question, chatId)` | Asks questions about content | Chat interface |
| `downloadPDF(transcriptId, chatId)` | Downloads PDF summary | Export button |

---

### Chat History Functions

| Function | What it does | When it's used |
|----------|--------------|----------------|
| `getChatHistory()` | Gets all user's chats | UploadMedia sidebar |
| `getChatById(chatId)` | Gets specific chat | When clicking a chat |

---

### Dashboard Functions

| Function | What it does | When it's used |
|----------|--------------|----------------|
| `getDashboardData()` | Gets user stats & recent files | Dashboard page |
| `getSummaryOptions()` | Gets available summary options | Upload form |

---

### Admin Functions

| Function | What it does | When it's used |
|----------|--------------|----------------|
| `getAdminDashboardStats()` | Gets platform statistics | Admin dashboard |
| `getAdminUsers()` | Gets all users with activity | Admin dashboard |
| `getAdminSettings()` | Gets summary configuration | Admin settings |
| `saveAdminSettings(settings)` | Saves new settings | Admin settings |

---

### Error Handling

```javascript
getErrorMessage(error)
```
Converts API errors into user-friendly messages like:
- "Session expired. Please login again."
- "Unable to connect to server."

---

## Context (State Management) Explained

### `AuthContext.jsx` - User Authentication State

**What it provides:**
| Value | Purpose |
|-------|---------|
| `isAuthenticated` | Boolean: Is user logged in? |
| `user` | Object: User's info (name, email, role) |
| `loading` | Boolean: Still checking auth status? |
| `login(email, password)` | Function: Log user in |
| `signup(name, email, password)` | Function: Create account |
| `logout()` | Function: Log user out |
| `isAdmin()` | Function: Check if user is admin |

**How it works:**
1. On app load: Checks `localStorage` for saved user
2. If found: Restores logged-in state
3. On login: Saves user to `localStorage`
4. On logout: Removes from `localStorage`

**Why it exists:** So ANY component can check if user is logged in without passing data through every component.

---

## Data Files Explained

### `dummyData.js` - Sample Data

**Purpose:** Provides fake data for development and testing.

**Contains:**

| Export | Description |
|--------|-------------|
| `dummyUser` | Sample user profile |
| `dummyFiles` | Sample file list |
| `processingSteps` | Upload progress steps |
| `landingStats` | Homepage statistics |
| `landingFeatures` | Feature bullet points |
| `summaryLengthOptions` | Summary length choices |
| `summaryStyleOptions` | Summary style choices |
| `supportedFormats` | File types accepted |
| `chatHistories` | Sample chat conversations |
| `adminUsers` | Sample admin user list |
| `summaryTemplates` | Pre-made summary formats |
| `chatTemplates` | Chat response styles |
| `adminSettings` | Default configuration |
| `adminStats` | Platform statistics |

---

## How Everything Works Together

### The Data Flow

```
User Action → Component → API Function → Backend Server → Database
                                    ↓
User Sees ← Component Updates ← Response Data
```

### Example: Uploading a Video

1. **User** drags video file onto upload area
2. **UploadMedia.jsx** stores the file in state
3. **User** clicks "Process Media"
4. **UploadMedia.jsx** navigates to `/processing` with file data
5. **ProcessingStatus.jsx** calls `uploadMedia(file)`
6. **api.js** sends POST request to `http://localhost:5000/upload`
7. **Backend** receives file, processes it, returns transcript
8. **ProcessingStatus.jsx** calls `getSummary(transcriptId)`
9. **Backend** generates AI summary, returns it
10. **ProcessingStatus.jsx** navigates back to `/upload` with results
11. **UploadMedia.jsx** displays video, transcript, summary, and chat

---

## User Journeys

### New User Journey
```
LandingPage → Click "Try it Now" → Login page → Click "Sign Up" → 
SignUp page → Fill form → Account created → Login page → 
Enter credentials → Dashboard (Welcome!)
```

### Returning User Journey
```
Login → Dashboard → Click "New Upload" → Drag video → 
Select preferences → Process → View summary → Ask questions → 
Download PDF
```

### Admin Journey
```
Login (with admin account) → Admin Dashboard → View stats → 
Click "Settings" → Add new summary option → Save
```

---

## Technologies Used

| Technology | What it is | Why it's used |
|------------|------------|---------------|
| **React 19** | JavaScript library | Building interactive UI |
| **React Router 7** | Navigation library | Moving between pages |
| **Axios** | HTTP client | Talking to backend server |
| **Lucide React** | Icon library | Beautiful, consistent icons |
| **Vite** | Build tool | Fast development & builds |
| **ESLint** | Code checker | Finding and fixing errors |

---

## Quick Reference

### Run the App
```bash
npm install      # Install dependencies (first time only)
npm run dev      # Start development server
```
Then open `http://localhost:5173` in your browser.

### File Naming Convention
- Components: `PascalCase.jsx` (e.g., `Navbar.jsx`)
- Styles: Matching name `.css` (e.g., `Navbar.css`)
- API/Data: `camelCase.js` (e.g., `api.js`)

### Key URLs
| URL | Page | Access |
|-----|------|--------|
| `/` | Landing Page | Public |
| `/login` | Login | Public |
| `/signup` | Sign Up | Public |
| `/features` | Features | Public |
| `/how-it-works` | How It Works | Public |
| `/about` | About | Public |
| `/dashboard` | User Dashboard | Login Required |
| `/upload` | Upload & Chat | Login Required |
| `/processing` | Processing Status | Login Required |
| `/admin` | Admin Dashboard | Admin Only |
| `/admin/settings` | Admin Settings | Admin Only |

---

##  You Made It!

You now understand everything about SUMMARAI! This documentation covers:
-  What each file does
-  How pages are connected
-  What each component displays
-  How the app talks to the server
-  How users navigate through the app
-  How authentication works
