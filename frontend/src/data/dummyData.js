// Dummy User Data
export const dummyUser = {
  id: 1,
  name: "John",
  fullName: "John Doe",
  email: "hgvhhvh@jhfbjhfd.com",
  totalFiles: 24,
  hoursProcessed: 156,
  usagePercentage: 75,
  summariesGenerated: 24
};

// Dummy Recent Files Data
export const dummyFiles = [
  {
    id: 1,
    fileName: "Q4 Meeting Recap",
    duration: "45 min",
    uploaded: "2 hours ago",
    status: "Complete"
  },
  {
    id: 2,
    fileName: "Training Session",
    duration: "2 hours",
    uploaded: "Yesterday",
    status: "Complete"
  },
  {
    id: 3,
    fileName: "Podcast Episode 45",
    duration: "1.5 hours",
    uploaded: "3 days ago",
    status: "Complete"
  }
];

// Processing Steps Data
export const processingSteps = [
  { id: 1, label: "Uploading file", status: "complete" },
  { id: 2, label: "Extracting audio", status: "processing" },
  { id: 3, label: "Transcribing audio", status: "pending" },
  { id: 4, label: "Generating summary", status: "pending" }
];

// Landing Page Stats
export const landingStats = [
  { value: "50K+", label: "Files Processed" },
  { value: "99.2%", label: "Accuracy Rate" },
  { value: "10M+", label: "Hours Analyzed" }
];

// Landing Page Features
export const landingFeatures = [
  "Automatic Transcription",
  "Multi-Level Summaries",
  "Interactive Q&A Chatbot",
  "Timestamp Navigation",
  "PDF Download"
];

// Summary Length Options
export const summaryLengthOptions = [
  { value: "short", label: "Short (1-2 paragraphs)" },
  { value: "medium", label: "Medium (3-5 paragraphs)" },
  { value: "detailed", label: "Detailed (Full summary)" }
];

// Summary Style Options
export const summaryStyleOptions = [
  { value: "paragraph", label: "Paragraph Format" },
  { value: "bullets", label: "Bullet Points" },
  { value: "outline", label: "Outline Format" }
];

// Supported File Formats
export const supportedFormats = ["MP3", "MP4", "WAV", "M4A", "WebM", "FLAC"];

// Chat History Data
export const chatHistories = [
  {
    id: 1,
    title: "Q4 Strategy Meeting",
    createdAt: "2024-12-23T10:30:00",
    fileName: "q4_strategy_meeting.mp4",
    duration: "45 min",
    status: "complete",
    summary: "The Q4 strategy meeting covered three main topics: revenue targets, marketing initiatives, and product roadmap updates. Key decisions included increasing the marketing budget by 20%, launching two new product features before year-end, and establishing partnerships with three enterprise clients. Action items were assigned to department heads with deadlines set for January 15th.",
    messages: [
      { role: "system", content: "File uploaded: q4_strategy_meeting.mp4 (45 min)" },
      { role: "assistant", content: "I've analyzed your Q4 Strategy Meeting recording. Here's what I found:\n\n**Key Topics:**\n• Revenue targets for Q4\n• Marketing budget allocation\n• New product features timeline\n\n**Main Decisions:**\n1. 20% increase in marketing budget\n2. Two new features to launch before year-end\n3. Three enterprise partnership targets\n\n**Action Items:**\n• Department heads to submit plans by Jan 15th" }
    ]
  },
  {
    id: 2,
    title: "Product Demo Recording",
    createdAt: "2024-12-22T14:15:00",
    fileName: "product_demo_v2.mp4",
    duration: "28 min",
    status: "complete",
    summary: "This product demonstration showcased the new dashboard features including real-time analytics, customizable widgets, and improved export functionality. The presenter highlighted the drag-and-drop interface and API integration capabilities. Customer feedback mechanisms were also demonstrated.",
    messages: [
      { role: "system", content: "File uploaded: product_demo_v2.mp4 (28 min)" },
      { role: "assistant", content: "Here's the summary of your Product Demo Recording:\n\n**Features Demonstrated:**\n• Real-time analytics dashboard\n• Customizable widget system\n• Enhanced export options\n• Drag-and-drop interface\n• API integration capabilities\n\n**Highlights:**\nThe demo effectively shows user-friendly navigation and powerful data visualization tools that set our product apart from competitors." }
    ]
  },
  {
    id: 3,
    title: "Team Standup - Dec 20",
    createdAt: "2024-12-20T09:00:00",
    fileName: "standup_dec20.mp3",
    duration: "15 min",
    status: "complete",
    summary: "Daily standup covering progress on the authentication module, blockers with third-party API integration, and sprint planning for the holiday period. Team members reported 80% completion on current sprint goals.",
    messages: [
      { role: "system", content: "File uploaded: standup_dec20.mp3 (15 min)" },
      { role: "assistant", content: "**Daily Standup Summary - December 20th**\n\n**Progress Updates:**\n• Authentication module: 90% complete\n• Dashboard redesign: In review\n• API integration: Blocked (waiting on vendor)\n\n**Sprint Status:** 80% of goals completed\n\n**Blockers:**\n• Third-party API documentation pending\n• Design approval needed for mobile views" }
    ]
  },
  {
    id: 4,
    title: "Customer Interview",
    createdAt: "2024-12-19T11:30:00",
    fileName: "customer_interview_acme.mp4",
    duration: "52 min",
    status: "complete",
    summary: "Interview with ACME Corp discussing their experience with our platform. Key insights include appreciation for ease of use, requests for better mobile experience, and interest in enterprise features. NPS score: 8/10.",
    messages: [
      { role: "system", content: "File uploaded: customer_interview_acme.mp4 (52 min)" },
      { role: "assistant", content: "**Customer Interview Analysis - ACME Corp**\n\n**Positive Feedback:**\n• Easy onboarding process\n• Intuitive dashboard\n• Responsive support team\n\n**Feature Requests:**\n• Better mobile experience\n• Bulk export functionality\n• Custom reporting templates\n\n**NPS Score:** 8/10\n\n**Quote:** \"This has significantly improved our team's productivity.\"" }
    ]
  },
  {
    id: 5,
    title: "Training Webinar",
    createdAt: "2024-12-18T15:00:00",
    fileName: "training_advanced_features.mp4",
    duration: "1.5 hours",
    status: "complete",
    summary: "Advanced features training covering workflow automation, custom integrations, and reporting dashboards. Includes Q&A session addressing common user questions about data exports and team permissions.",
    messages: [
      { role: "system", content: "File uploaded: training_advanced_features.mp4 (1.5 hours)" },
      { role: "assistant", content: "**Training Webinar Summary**\n\n**Topics Covered:**\n1. Workflow Automation Setup\n2. Custom Integration Configuration\n3. Advanced Reporting Dashboards\n4. Team Permission Management\n\n**Q&A Highlights:**\n• Data export formats explained\n• Bulk user management tips\n• API rate limits clarified\n\n**Resources Mentioned:**\n• Documentation: docs.example.com\n• Support: support@example.com" }
    ]
  }
];

// Admin Panel Data - Users
export const adminUsers = [
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@company.com",
    filesProcessed: 47,
    hoursProcessed: 156,
    lastActive: "2024-12-24T10:30:00",
    status: "active",
    plan: "Pro"
  },
  {
    id: 2,
    name: "Sarah Miller",
    email: "sarah.m@startup.io",
    filesProcessed: 89,
    hoursProcessed: 324,
    lastActive: "2024-12-24T09:15:00",
    status: "active",
    plan: "Enterprise"
  },
  {
    id: 3,
    name: "Mike Chen",
    email: "mike.chen@tech.co",
    filesProcessed: 23,
    hoursProcessed: 67,
    lastActive: "2024-12-23T16:45:00",
    status: "active",
    plan: "Basic"
  },
  {
    id: 4,
    name: "Emily Watson",
    email: "emily.w@media.org",
    filesProcessed: 156,
    hoursProcessed: 512,
    lastActive: "2024-12-24T11:00:00",
    status: "active",
    plan: "Enterprise"
  },
  {
    id: 5,
    name: "Alex Rivera",
    email: "alex.r@design.studio",
    filesProcessed: 12,
    hoursProcessed: 28,
    lastActive: "2024-12-20T14:30:00",
    status: "inactive",
    plan: "Basic"
  },
  {
    id: 6,
    name: "Lisa Park",
    email: "lisa.park@agency.com",
    filesProcessed: 78,
    hoursProcessed: 245,
    lastActive: "2024-12-24T08:00:00",
    status: "active",
    plan: "Pro"
  }
];

// Admin Panel Data - Summary Templates
export const summaryTemplates = [
  {
    id: 1,
    name: "Meeting Recap",
    length: "medium",
    style: "bullets",
    description: "Structured summary for business meetings with action items and decisions highlighted.",
    isDefault: true
  },
  {
    id: 2,
    name: "Podcast Summary",
    length: "detailed",
    style: "paragraph",
    description: "Comprehensive summary capturing key topics, guest insights, and timestamps."
  },
  {
    id: 3,
    name: "Quick Notes",
    length: "short",
    style: "bullets",
    description: "Brief bullet-point summary for quick reference and sharing."
  },
  {
    id: 4,
    name: "Academic Lecture",
    length: "detailed",
    style: "outline",
    description: "Hierarchical outline format ideal for educational content with key concepts."
  },
  {
    id: 5,
    name: "Interview Highlights",
    length: "medium",
    style: "paragraph",
    description: "Focused summary extracting key quotes and insights from interviews."
  }
];

// Admin Panel Data - Chat Templates
export const chatTemplates = [
  {
    id: 1,
    name: "Professional Assistant",
    tone: "formal",
    description: "Formal and professional responses suitable for business contexts.",
    isDefault: true
  },
  {
    id: 2,
    name: "Friendly Helper",
    tone: "casual",
    description: "Conversational and approachable responses for general use."
  },
  {
    id: 3,
    name: "Technical Expert",
    tone: "technical",
    description: "Detailed technical explanations with precise terminology."
  },
  {
    id: 4,
    name: "Concise Responder",
    tone: "brief",
    description: "Short, direct answers without unnecessary elaboration."
  }
];

// Admin Panel Data - Settings
export const adminSettings = {
  general: {
    appName: "SUMMARAI",
    defaultSummaryLength: "medium",
    defaultSummaryStyle: "bullets",
    enableAutoProcessing: true
  },
  limits: {
    maxFileSize: 500, // MB
    dailyUploadLimit: 50, // files per day
    maxProcessingTime: 120, // minutes
    maxConcurrentProcessing: 5
  },
  notifications: {
    emailNotifications: true,
    processingComplete: true,
    weeklyReport: true,
    systemAlerts: true
  }
};

// Admin Stats Summary
export const adminStats = {
  totalUsers: 1247,
  totalFiles: 15892,
  totalHours: 48567,
  activeUsers: 892,
  growthRate: 12.5,
  avgFilesPerUser: 12.7
};

