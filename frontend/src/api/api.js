import axios from 'axios';

// Create axios instance with base URL
const api = axios.create({
    baseURL: 'http://localhost:5000',
    headers: {
        'Content-Type': 'application/json'
    }
});

// ============ Auth Helper ============

/**
 * Get authentication headers with X-User-Id
 * @returns {Object} - Headers object with user ID
 */
const getAuthHeaders = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return {
        'X-User-Id': user?.id?.toString() || ''
    };
};

// ============ Authentication Endpoints ============

/**
 * Register a new user
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {string} fullName - User's full name
 * @returns {Promise} - Response with user data
 */
export const registerUser = async (email, password, fullName) => {
    const response = await api.post('/register', {
        email,
        password,
        full_name: fullName,
        role: 'user'
    });
    return response.data;
};

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise} - Response with user data including role
 */
export const loginUser = async (email, password) => {
    const response = await api.post('/login', {
        email,
        password
    });
    return response.data;
};

/**
 * Get all users (Admin only)
 * @returns {Promise} - Response with users list
 */
export const getAllUsers = async () => {
    const response = await api.get('/users', {
        headers: getAuthHeaders()
    });
    return response.data;
};

// ============ Upload & Transcription Endpoints ============

export const uploadMedia = async (file, userId, preferences) => {
    const formData = new FormData();
    formData.append('file', file);
    if (userId) formData.append('user_id', userId.toString());
    if (preferences) {
        formData.append('summaryLevel', preferences.summaryLength || 'medium');
        formData.append('summaryStyle', preferences.summaryStyle || 'paragraph');
    }

    const response = await api.post('/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            'X-User-Id': userId?.toString() || ''
        }
    });
    return response.data;
};

export const uploadMediaUrl = async (url, userId, preferences) => {
    const response = await api.post('/upload-url', {
        url,
        user_id: userId,
        summaryLevel: preferences?.summaryLength || 'medium',
        summaryStyle: preferences?.summaryStyle || 'paragraph'
    }, {
        headers: {
            'Content-Type': 'application/json',
            'X-User-Id': userId?.toString() || ''
        }
    });
    return response.data;
};

// ============ Summary & Chat Endpoints ============

/**
 * Get summary for a transcript
 * @param {number} transcriptId - The transcript ID
 * @param {string} level - Summary level: 'short', 'medium', 'detailed'
 * @param {string} style - Summary style: 'bullet', 'paragraph'
 * @param {string} chatId - Optional chat ID to save the summary to
 * @returns {Promise} - Response with summary text
 */
export const getSummary = async (transcriptId, level = 'medium', style = 'bullet', chatId = null) => {
    const params = { level, style };
    if (chatId) {
        params.chat_id = chatId;
    }
    const response = await api.get(`/summarize/${transcriptId}`, {
        params,
        headers: getAuthHeaders()
    });
    return response.data;
};

/**
 * Chat with the transcript (ask questions)
 * @param {number} transcriptId - The transcript ID
 * @param {string} question - The user's question
 * @param {string} chatId - Optional chat ID for history
 * @returns {Promise} - Response with answer
 */
export const chatWithTranscript = async (transcriptId, question, chatId = null) => {
    const response = await api.post(`/chat/${transcriptId}`, {
        question,
        chat_id: chatId
    }, {
        headers: getAuthHeaders()
    });
    return response.data;
};

/**
 * Download summary as PDF
 * @param {number} transcriptId - The transcript ID
 * @returns {Promise} - Blob data for PDF download
 */
export const downloadPDF = async (transcriptId, chatId = null) => {
    const params = {};
    if (chatId) {
        params.chat_id = chatId;
    }
    const response = await api.get(`/download/${transcriptId}`, {
        params,
        responseType: 'blob',
        headers: getAuthHeaders()
    });
    return response.data;
};

// ============ Chat History Endpoints ============

/**
 * Get all chat histories for the logged-in user
 * @returns {Promise} - Response with list of chat histories
 */
export const getChatHistory = async () => {
    const response = await api.get('/chat-history', {
        headers: getAuthHeaders()
    });
    return response.data;
};

/**
 * Get a specific chat with all messages
 * @param {string} chatId - The chat/transcript ID
 * @returns {Promise} - Response with chat details and messages
 */
export const getChatById = async (chatId) => {
    const response = await api.get(`/chat-history/${chatId}`, {
        headers: getAuthHeaders()
    });
    return response.data;
};

/**
 * Delete a specific chat
 * @param {string} chatId - The chat ID to delete
 * @returns {Promise} - Response with success message
 */
export const deleteChat = async (chatId) => {
    const response = await api.delete(`/chat-history/${chatId}`, {
        headers: getAuthHeaders()
    });
    return response.data;
};

// ============ Dashboard Endpoints ============

/**
 * Get dashboard statistics and recent files
 * @returns {Promise} - Response with stats and recent files
 */
export const getDashboardData = async () => {
    const response = await api.get('/dashboard', {
        headers: getAuthHeaders()
    });
    return response.data;
};

/**
 * Get summary options (public endpoint - no auth required)
 * Returns the admin-configured summary length and style options
 * @returns {Promise} - Response with summaryLengths and summaryStyles arrays
 */
export const getSummaryOptions = async () => {
    const response = await api.get('/summary-options');
    return response.data;
};

// ============ Admin Dashboard Endpoints ============

/**
 * Get admin dashboard statistics
 * @returns {Promise} - Response with stats object (totalUsers, totalFiles, totalHours, activeUsers, growthRate)
 */
export const getAdminDashboardStats = async () => {
    const response = await api.get('/admin/stats', {
        headers: getAuthHeaders()
    });
    return response.data;
};

/**
 * Get all users with their activity data (Admin only)
 * @returns {Promise} - Response with users list including activity metrics
 */
export const getAdminUsers = async () => {
    const response = await api.get('/admin/users', {
        headers: getAuthHeaders()
    });
    return response.data;
};

/**
 * Get admin settings (summary lengths and styles)
 * @returns {Promise} - Response with settings object
 */
export const getAdminSettings = async () => {
    const response = await api.get('/admin/settings', {
        headers: getAuthHeaders()
    });
    return response.data;
};

/**
 * Save admin settings (summary lengths and styles)
 * @param {Object} settings - Settings object with summaryLengths and summaryStyles arrays
 * @returns {Promise} - Response with updated settings
 */
export const saveAdminSettings = async (settings) => {
    const response = await api.put('/admin/settings', settings, {
        headers: getAuthHeaders()
    });
    return response.data;
};

/**
 * Convert summary text to speech via the backend /tts endpoint.
 * Timestamps and markdown are stripped server-side before synthesis.
 * @param {string} text - The summary text to speak
 * @returns {Promise<string>} - A blob URL for the WAV audio
 */
export const speakSummary = async (text) => {
    const response = await api.post('/tts', { text }, {
        responseType: 'blob',
        headers: { 'Content-Type': 'application/json' }
    });
    return URL.createObjectURL(response.data);
};

/**
 * Toggle user active status (Admin only)
 * @param {number} userId - The user ID to toggle
 * @returns {Promise} - Response with updated user data
 */
export const toggleUserStatus = async (userId) => {
    const response = await api.put(`/admin/users/${userId}/toggle-status`, {}, {
        headers: getAuthHeaders()
    });
    return response.data;
};

// ============ Error Handler Helper ============

/**
 * Extract error message from API error response
 * @param {Error} error - Axios error object
 * @returns {string} - User-friendly error message
 */
export const getErrorMessage = (error) => {
    if (error.response?.status === 401) {
        window.location.href = '/login';
        return 'Session expired. Please login again.';
    }
    if (error.response?.data?.error) {
        return error.response.data.error;
    }
    if (error.message === 'Network Error') {
        return 'Unable to connect to server. Please check if the backend is running.';
    }
    return error.message || 'An unexpected error occurred';
};

export default api;
