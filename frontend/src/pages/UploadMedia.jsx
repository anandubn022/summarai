import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CloudUpload, Zap, FileCheck, AlertCircle, Copy, Download, FileText, Sparkles, Link2, Play, Send, User, ChevronDown, ChevronUp, Loader2, Info, X, Volume2, VolumeX } from 'lucide-react';
import { uploadMedia, downloadPDF, chatWithTranscript, getChatHistory, getChatById, getSummary, getSummaryOptions, deleteChat, speakSummary } from '../api/api';
import { supportedFormats } from '../data/dummyData';
import ChatSidebar from '../components/ChatSidebar';
import ChatView from '../components/ChatView';
import './UploadMedia.css';

const UploadMedia = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [selectedFile, setSelectedFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [selectedChatId, setSelectedChatId] = useState(null);
    const [showUploadForm, setShowUploadForm] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState('');
    const [uploadResult, setUploadResult] = useState(null);
    const [copySuccess, setCopySuccess] = useState(false);
    const [preferences, setPreferences] = useState({
        summaryLength: 'short',
        summaryStyle: 'paragraph'
    });
    const [mediaUrl, setMediaUrl] = useState('');
    const videoRef = useRef(null);
    const chatEndRef = useRef(null);
    const [chatMessages, setChatMessages] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);
    const [chatHistoryList, setChatHistoryList] = useState([]);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [isSummaryLoading, setIsSummaryLoading] = useState(false);
    const [currentChatId, setCurrentChatId] = useState(null);
    const [isTranscriptExpanded, setIsTranscriptExpanded] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [isTtsLoading, setIsTtsLoading] = useState(false);
    const [ttsAudio, setTtsAudio] = useState(null); // Active Audio instance

    // Summary options from backend (now includes descriptions)
    const [summaryLengthOptions, setSummaryLengthOptions] = useState([]);
    const [summaryStyleOptions, setSummaryStyleOptions] = useState([]);

    // Info popup state
    const [infoPopup, setInfoPopup] = useState({ isOpen: false, title: '', description: '' });

    // Check for result from processing page or sessionStorage
    useEffect(() => {
        const loadInitialData = async () => {
            // Handle explicit new chat requests from other pages (e.g. "Try it now" button)
            if (location.state?.newChat) {
                handleNewUpload();
                // Clear the navigation state
                window.history.replaceState({}, document.title);
                return;
            }

            // First check navigation state
            if (location.state?.result) {
                const result = location.state.result;
                setUploadResult(result);
                setShowUploadForm(false);
                if (result.chat_id) {
                    setSelectedChatId(result.chat_id);
                    setCurrentChatId(result.chat_id);
                    // Fetch full chat details (especially messages, summary, transcript)
                    setIsLoadingHistory(true);
                    try {
                        const fullChat = await getChatById(result.chat_id);
                        setChatMessages(fullChat.messages || []);
                        // Update uploadResult with latest data from DB
                        const updatedResult = {
                            ...result,
                            summary: fullChat.summary || result.summary,
                            transcript_preview: fullChat.transcript_preview || result.transcript_preview,
                            full_transcript: fullChat.full_transcript || result.full_transcript,
                            file_url: fullChat.file_url || result.file_url,
                            transcript_id: fullChat.transcript_id || result.transcript_id
                        };
                        setUploadResult(updatedResult);
                        sessionStorage.setItem('uploadResult', JSON.stringify(updatedResult));
                    } catch (e) {
                        console.error('Failed to load chat details from state:', e);
                    } finally {
                        setIsLoadingHistory(false);
                    }
                } else {
                    // Save to sessionStorage for persistence across refresh
                    sessionStorage.setItem('uploadResult', JSON.stringify(result));
                }
                // Clear the navigation state
                window.history.replaceState({}, document.title);
            } else {
                // Check sessionStorage for persisted result
                const savedResult = sessionStorage.getItem('uploadResult');
                if (savedResult) {
                    try {
                        const parsed = JSON.parse(savedResult);
                        setUploadResult(parsed);
                        setShowUploadForm(false);
                        if (parsed.chat_id) {
                            setSelectedChatId(parsed.chat_id);
                            setCurrentChatId(parsed.chat_id);
                            // Fetch full chat details (especially messages) on refresh
                            setIsLoadingHistory(true);
                            try {
                                const fullChat = await getChatById(parsed.chat_id);
                                setChatMessages(fullChat.messages || []);
                                // Update uploadResult with latest data from DB
                                const updatedResult = {
                                    ...parsed,
                                    summary: fullChat.summary || parsed.summary,
                                    transcript_preview: fullChat.transcript_preview || parsed.transcript_preview,
                                    full_transcript: fullChat.full_transcript || parsed.full_transcript,
                                    file_url: fullChat.file_url || parsed.file_url
                                };
                                setUploadResult(updatedResult);
                                sessionStorage.setItem('uploadResult', JSON.stringify(updatedResult));
                            } catch (e) {
                                console.error('Failed to restore chat history on refresh:', e);
                            } finally {
                                setIsLoadingHistory(false);
                            }
                        }
                    } catch (e) {
                        sessionStorage.removeItem('uploadResult');
                    }
                }
            }

            if (location.state?.error) {
                setError(location.state.error);
                window.history.replaceState({}, document.title);
            }
        };

        loadInitialData();
    }, [location.state]);

    // Fetch summary options on mount
    useEffect(() => {
        const fetchSummaryOptions = async () => {
            try {
                const response = await getSummaryOptions();

                // Handle new object format {name, description} or legacy string format
                const lengthOptions = (response.summaryLengths || []).map(item => {
                    if (typeof item === 'string') {
                        return { value: item.toLowerCase().replace(/\s+/g, '_'), label: item, description: '' };
                    }
                    return {
                        value: (item.name || '').toLowerCase().replace(/\s+/g, '_'),
                        label: item.name || '',
                        description: item.description || ''
                    };
                });
                const styleOptions = (response.summaryStyles || []).map(item => {
                    if (typeof item === 'string') {
                        return { value: item.toLowerCase().replace(/\s+/g, '_'), label: item, description: '' };
                    }
                    return {
                        value: (item.name || '').toLowerCase().replace(/\s+/g, '_'),
                        label: item.name || '',
                        description: item.description || ''
                    };
                });

                setSummaryLengthOptions(lengthOptions);
                setSummaryStyleOptions(styleOptions);

                // Set default preference if options available
                if (lengthOptions.length > 0) {
                    setPreferences(prev => ({
                        ...prev,
                        summaryLength: prev.summaryLength || lengthOptions[0].value
                    }));
                }
                if (styleOptions.length > 0) {
                    setPreferences(prev => ({
                        ...prev,
                        summaryStyle: prev.summaryStyle || styleOptions[0].value
                    }));
                }
            } catch (err) {
                console.log('Could not load summary options:', err);
                // Fallback to defaults
                setSummaryLengthOptions([
                    { value: 'short', label: 'Short', description: '' },
                    { value: 'medium', label: 'Medium', description: '' },
                    { value: 'long', label: 'Long', description: '' }
                ]);
                setSummaryStyleOptions([
                    { value: 'bullet_points', label: 'Bullet Points', description: '' },
                    { value: 'paragraph', label: 'Paragraph', description: '' }
                ]);
            }
        };
        fetchSummaryOptions();
    }, []);

    // Fetch chat history on mount
    useEffect(() => {
        const fetchChatHistory = async () => {
            setIsLoadingHistory(true);
            try {
                const response = await getChatHistory();
                setChatHistoryList(response.chats || []);
            } catch (err) {
                console.log('Could not load chat history:', err);
                // Silently fail - user may not be logged in or backend not ready
            } finally {
                setIsLoadingHistory(false);
            }
        };
        fetchChatHistory();
    }, [uploadResult]); // Refetch when a new upload completes

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            setSelectedFile(file);
            setError('');
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setError('');
        }
    };

    const handlePreferenceChange = (e) => {
        setPreferences({
            ...preferences,
            [e.target.name]: e.target.value
        });
    };

    const handleProcess = async () => {
        // Check if we have either a file or URL
        if (!selectedFile && !mediaUrl.trim()) {
            setError('Please select a file or enter a URL');
            return;
        }

        // Navigate to processing page with file or URL info
        navigate('/processing', {
            state: {
                file: selectedFile || null,
                url: mediaUrl.trim() || null,
                preferences: preferences
            }
        });
    };

    const handleNewUpload = () => {
        setUploadResult(null);
        setSelectedFile(null);
        setShowUploadForm(true);
        setError('');
        setSelectedChatId(null);
        setCurrentChatId(null);
        setChatMessages([]);
        setIsTranscriptExpanded(false);
        sessionStorage.removeItem('uploadResult'); // Clear persisted result on new upload
    };

    const handleCopy = async () => {
        if (uploadResult?.summary) {
            try {
                await navigator.clipboard.writeText(uploadResult.summary);
                setCopySuccess(true);
                setTimeout(() => setCopySuccess(false), 2000);
            } catch (err) {
                console.error('Copy failed:', err);
            }
        }
    };

    const handleExportPDF = async () => {
        if (uploadResult?.transcript_id && !isDownloading) {
            setIsDownloading(true);
            try {
                const blob = await downloadPDF(
                    uploadResult.transcript_id,
                    uploadResult.chat_id || currentChatId
                );
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `summary_${uploadResult.transcript_id}.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                a.remove();
            } catch (err) {
                console.error('PDF export failed:', err);
                setError('Failed to download PDF');
            } finally {
                setIsDownloading(false);
            }
        }
    };

    const handleListen = async () => {
        if (!uploadResult?.summary) return;
        // Stop any playing audio first
        if (ttsAudio) {
            ttsAudio.pause();
            setTtsAudio(null);
            return;
        }
        setIsTtsLoading(true);
        try {
            const blobUrl = await speakSummary(uploadResult.summary);
            const audio = new Audio(blobUrl);
            audio.onended = () => { setTtsAudio(null); URL.revokeObjectURL(blobUrl); };
            audio.onerror = () => { setTtsAudio(null); URL.revokeObjectURL(blobUrl); };
            setTtsAudio(audio);
            audio.play();
        } catch (err) {
            console.error('TTS failed:', err);
            setError('Failed to generate speech. Please try again.');
        } finally {
            setIsTtsLoading(false);
        }
    };

    const handleStopTts = () => {
        if (ttsAudio) {
            ttsAudio.pause();
            setTtsAudio(null);
        }
    };

    const handleSelectChat = async (chatId) => {
        setSelectedChatId(chatId);
        setCurrentChatId(chatId);  // Set current chat ID for message saving
        setShowUploadForm(false);
        setSidebarOpen(false);
        setIsLoadingHistory(true);
        setUploadResult(null); // Clear old results to show loading state
        setChatMessages([]);
        setIsTranscriptExpanded(false);

        try {
            const response = await getChatById(chatId);

            let summaryText = response.summary;

            // If summary is missing, fetch it from the API
            if (!summaryText && response.transcript_id) {
                setIsSummaryLoading(true);
                try {
                    const summaryResult = await getSummary(
                        response.transcript_id,
                        'medium',
                        'paragraph',
                        chatId  // Pass chat_id to save summary for future loads
                    );
                    summaryText = summaryResult.summary;
                } catch (summaryErr) {
                    console.error('Failed to fetch summary:', summaryErr);
                    // Continue without summary rather than failing entirely
                } finally {
                    setIsSummaryLoading(false);
                }
            }

            // Populate the result from the loaded chat
            const chatResult = {
                transcript_id: response.transcript_id,
                chat_id: chatId,  // Include chat_id
                fileName: response.file_name,
                fileSize: response.file_size || 0,
                summary: summaryText,
                transcript_preview: response.transcript_preview,
                full_transcript: response.full_transcript,  // Include full transcript for "View More"
                file_url: response.file_url
            };
            setUploadResult(chatResult);
            // Save to sessionStorage for persistence across refresh
            sessionStorage.setItem('uploadResult', JSON.stringify(chatResult));

            // Load existing chat messages
            setChatMessages(response.messages || []);
        } catch (err) {
            console.error('Failed to load chat:', err);
            setError('Failed to load the selected chat');
        } finally {
            setIsLoadingHistory(false);
        }
    };

    const handleNewChat = () => {
        handleNewUpload();
        setSidebarOpen(false);
    };

    const handleDeleteChat = async (chatId) => {
        try {
            await deleteChat(chatId);
            // Refresh history list
            setChatHistoryList(prev => prev.filter(chat => chat.id !== chatId));

            // If the deleted chat was the currently selected one, reset view
            if (selectedChatId === chatId) {
                handleNewUpload();
            }
        } catch (err) {
            console.error('Failed to delete chat:', err);
            setError('Failed to delete the selected chat');
        }
    };

    const handleSendMessage = async () => {
        if (!chatInput.trim() || !uploadResult?.transcript_id) return;

        const userMessage = chatInput.trim();
        setChatInput('');
        setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsChatLoading(true);

        try {
            const response = await chatWithTranscript(
                uploadResult.transcript_id,
                userMessage,
                currentChatId || uploadResult.chat_id
            );
            setChatMessages(prev => [...prev, { role: 'assistant', content: response.answer }]);
            // Update chat_id if returned from response
            if (response.chat_id && !currentChatId) {
                setCurrentChatId(response.chat_id);
            }
        } catch (err) {
            setChatMessages(prev => [...prev, {
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.'
            }]);
        } finally {
            setIsChatLoading(false);
            // Auto scroll to bottom
            setTimeout(() => {
                chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        }
    };

    const formatDate = (date) => {
        return new Date(date || Date.now()).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const selectedChat = chatHistoryList.find(chat => chat.id === selectedChatId);

    // Convert timestamp string to seconds
    const timestampToSeconds = (timestamp) => {
        // Handle seconds-only format like "0s", "10s", "125s"
        if (timestamp.endsWith('s')) {
            return parseFloat(timestamp.slice(0, -1)) || 0;
        }
        // Handle HH:MM:SS or MM:SS format
        const parts = timestamp.split(':').map(Number);
        if (parts.length === 3) {
            return parts[0] * 3600 + parts[1] * 60 + parts[2];
        } else if (parts.length === 2) {
            return parts[0] * 60 + parts[1];
        }
        return 0;
    };

    // Seek video to timestamp
    const handleTimestampClick = (timestamp) => {
        const seconds = timestampToSeconds(timestamp);
        if (videoRef.current) {
            videoRef.current.currentTime = seconds;
            videoRef.current.play();
        }
    };

    // Simple timestamp rendering for transcription (original behavior)
    const renderTranscriptWithTimestamps = (text) => {
        if (!text) return null;

        // Match timestamp patterns: [00:00:02 - 00:00:04] or [00:02] etc.
        const timestampPattern = /\[(\d{1,2}:\d{2}(?::\d{2})?|\d+s)(?:\s*-\s*(\d{1,2}:\d{2}(?::\d{2})?|\d+s))?\]/g;

        const parts = [];
        let lastIndex = 0;
        let match;

        while ((match = timestampPattern.exec(text)) !== null) {
            // Add text before the timestamp
            if (match.index > lastIndex) {
                parts.push(text.slice(lastIndex, match.index));
            }

            // Add clickable timestamp
            const startTime = match[1];
            const fullMatch = match[0];

            parts.push(
                <span
                    key={match.index}
                    className="clickable-timestamp"
                    onClick={() => handleTimestampClick(startTime)}
                    title={`Click to play from ${startTime}`}
                >
                    {fullMatch}
                </span>
            );

            lastIndex = match.index + fullMatch.length;
        }

        // Add remaining text
        if (lastIndex < text.length) {
            parts.push(text.slice(lastIndex));
        }

        return parts.length > 0 ? parts : text;
    };

    // Fix malformed markdown like *text** to **text**
    const fixMalformedMarkdown = (text) => {
        if (!text) return text;

        // Process line by line to handle edge cases better
        return text.split('\n').map(line => {
            // First, handle bullet points: "• *text**" or "- *text**"
            line = line.replace(/^(•\s*)\*([^*\n]+)\*\*$/gm, '$1**$2**');
            line = line.replace(/^(-\s*)\*([^*\n]+)\*\*$/gm, '$1**$2**');

            // Handle standalone malformed heading: "*text**" at line start (not after other asterisks)
            line = line.replace(/^(\s*)\*([^*\n]+)\*\*$/gm, '$1**$2**');

            // Handle inline malformed bold: " *text** " (with spaces around)
            line = line.replace(/(\s)\*([^*\n]+)\*\*(\s|$)/g, '$1**$2**$3');

            // Fix patterns like **text* -> **text**
            line = line.replace(/\*\*([^*\n]+)\*$/g, '**$1**');

            return line;
        }).join('\n');
    };

    // Parse markdown formatting (bold, bullets) and timestamps for summary
    const renderSummaryWithFormatting = (text) => {
        if (!text) return null;

        // Fix malformed markdown first
        text = fixMalformedMarkdown(text);

        // Split text by lines to handle bullet points
        const lines = text.split('\n');

        const processLine = (line, lineIndex) => {
            // Check if this is a malformed bold heading like "*text**" - don't treat as bullet
            const malformedBoldMatch = line.match(/^\*([^*\n]+)\*\*$/);
            if (malformedBoldMatch) {
                // This is malformed bold, convert to proper bold and process
                const fixedLine = '**' + malformedBoldMatch[1] + '**';
                const processedContent = processInlineFormatting(fixedLine, lineIndex);
                return <div key={lineIndex} className="summary-line">{processedContent}</div>;
            }

            // Check if line starts with * or - (bullet point)
            const bulletMatch = line.match(/^[\*\-]\s+/);  // Require space after * or - for bullet
            const isBullet = bulletMatch !== null;
            let lineContent = isBullet ? line.slice(bulletMatch[0].length) : line;

            // Fix trailing ** without leading ** (malformed bold content after bullet strip)
            if (lineContent.endsWith('**') && !lineContent.startsWith('**')) {
                // Check if there's unmatched bold - wrap entire content as bold
                const contentWithoutTrailing = lineContent.slice(0, -2);
                if (!contentWithoutTrailing.includes('**')) {
                    lineContent = '**' + contentWithoutTrailing + '**';
                }
            }

            // Process the line content for timestamps and bold text
            const processedContent = processInlineFormatting(lineContent, lineIndex);

            if (isBullet) {
                return (
                    <div key={lineIndex} className="summary-bullet-item">
                        <span className="summary-bullet">•</span>
                        <span className="summary-bullet-text">{processedContent}</span>
                    </div>
                );
            }

            return <div key={lineIndex} className="summary-line">{processedContent}</div>;
        };

        // Process inline formatting: **bold** and timestamps
        const processInlineFormatting = (text, lineIndex) => {
            if (!text) return null;

            const parts = [];
            let partIndex = 0;

            // Combined pattern for bold (**text**) and timestamps (supports both [] and () delimiters)
            const pattern = /(\*\*([^*]+)\*\*)|([\[\(](\d{1,2}:\d{2}(?::\d{2})?|\d+s)(?:\s*-\s*(\d{1,2}:\d{2}(?::\d{2})?|\d+s))?[\]\)])/g;

            let match;
            let lastIndex = 0;

            while ((match = pattern.exec(text)) !== null) {
                // Add text before the match
                if (match.index > lastIndex) {
                    parts.push(<span key={`${lineIndex}-${partIndex++}`}>{text.slice(lastIndex, match.index)}</span>);
                }

                if (match[1]) {
                    // Bold text: **text**
                    parts.push(<strong key={`${lineIndex}-${partIndex++}`}>{match[2]}</strong>);
                } else if (match[3]) {
                    // Timestamp: [00:00:00]
                    const startTime = match[4];
                    parts.push(
                        <span
                            key={`${lineIndex}-${partIndex++}`}
                            className="clickable-timestamp"
                            onClick={() => handleTimestampClick(startTime)}
                            title={`Click to play from ${startTime}`}
                        >
                            {match[3]}
                        </span>
                    );
                }

                lastIndex = match.index + match[0].length;
            }

            // Add remaining text
            if (lastIndex < text.length) {
                parts.push(<span key={`${lineIndex}-${partIndex++}`}>{text.slice(lastIndex)}</span>);
            }

            return parts.length > 0 ? parts : text;
        };

        return (
            <div className="summary-formatted">
                {lines.map((line, index) => processLine(line, index))}
            </div>
        );
    };

    // Render Summary Result View
    const renderResultView = () => {
        if (!uploadResult) return null;

        return (
            <div className="result-container animate-fade-in" key={uploadResult.transcript_id || 'new'}>
                {/* Header */}
                <div className="result-header">
                    <div className="result-title-section">
                        <h1 className="result-title">
                            {uploadResult.fileName?.replace(/\.[^/.]+$/, '') || 'Uploaded Media'}
                        </h1>
                        <div className="result-meta">
                            <span className="result-meta-item">
                                <FileText size={14} />
                                {uploadResult.fileName}
                            </span>
                            <span className="result-meta-item">
                                {formatDate()}
                            </span>
                        </div>
                    </div>
                    <div className="result-actions">
                        <button className="result-btn secondary" onClick={handleCopy}>
                            {copySuccess ? <FileCheck size={18} /> : <Copy size={18} />}
                            {copySuccess ? 'Copied' : 'Copy Summary'}
                        </button>
                        <button
                            className="result-btn primary"
                            onClick={handleExportPDF}
                            disabled={isDownloading}
                        >
                            {isDownloading ? (
                                <Loader2 size={18} className="animate-spin" />
                            ) : (
                                <Download size={18} />
                            )}
                            {isDownloading ? 'Downloading...' : 'Download PDF'}
                        </button>
                    </div>
                </div>

                {/* Chat-style content */}
                <div className="result-content">
                    {/* Video Player */}
                    {uploadResult.file_url && (
                        <div className="result-video-player">
                            <video
                                ref={videoRef}
                                controls
                                className="video-element"
                                src={`http://localhost:5000${uploadResult.file_url}`}
                            >
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    )}

                    {/* Transcription Card */}
                    <div className="result-quick-summary">
                        <div className="quick-summary-header">
                            <FileText size={16} />
                            <span>Transcription</span>
                            <span className="timestamp-hint">
                                <Play size={12} />
                                Click timestamps to play
                            </span>
                        </div>
                        <div className={`quick-summary-text ${isTranscriptExpanded ? 'expanded' : ''}`}>
                            {renderTranscriptWithTimestamps(
                                isTranscriptExpanded
                                    ? (uploadResult.full_transcript || uploadResult.transcript_preview)
                                    : uploadResult.transcript_preview
                            )}
                        </div>
                        {(isTranscriptExpanded || (uploadResult.full_transcript && uploadResult.transcript_preview && uploadResult.full_transcript.length > uploadResult.transcript_preview.length)) && (
                            <button
                                className="transcript-toggle-btn"
                                onClick={() => setIsTranscriptExpanded(!isTranscriptExpanded)}
                            >
                                {isTranscriptExpanded ? (
                                    <>
                                        <ChevronUp size={16} />
                                        Show Less
                                    </>
                                ) : (
                                    <>
                                        <ChevronDown size={16} />
                                        View More
                                    </>
                                )}
                            </button>
                        )}
                    </div>

                    {/* AI Response */}
                    <div className="result-message ai">
                        <div className="result-ai-avatar">
                            <Sparkles size={18} />
                        </div>
                        <div className="result-ai-content">
                            {isSummaryLoading ? (
                                <div className="chat-typing">
                                    <span></span><span></span><span></span>
                                </div>
                            ) : (
                                <>
                                    <div className="result-summary-text">
                                        {renderSummaryWithFormatting(uploadResult.summary) || 'No summary available for this transcript.'}
                                    </div>
                                    {uploadResult.summary && (
                                        <div className="summary-listen-row">
                                            <button
                                                className={`summary-listen-btn ${ttsAudio ? 'tts-playing' : ''}`}
                                                onClick={ttsAudio ? handleStopTts : handleListen}
                                                disabled={isTtsLoading}
                                                title={ttsAudio ? 'Stop playback' : 'Listen to summary'}
                                            >
                                                {isTtsLoading ? (
                                                    <Loader2 size={14} className="animate-spin" />
                                                ) : ttsAudio ? (
                                                    <VolumeX size={14} />
                                                ) : (
                                                    <Volume2 size={14} />
                                                )}
                                                {isTtsLoading ? 'Generating audio…' : ttsAudio ? 'Stop' : 'Listen to Summary'}
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Chat Messages */}
                    {chatMessages.map((msg, index) => (
                        <div key={index} className={`result-message ${msg.role}`}>
                            {msg.role === 'user' ? (
                                <>
                                    <div className="result-user-avatar">
                                        <User size={18} />
                                    </div>
                                    <div className="result-user-content">
                                        {msg.content}
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="result-ai-avatar">
                                        <Sparkles size={18} />
                                    </div>
                                    <div className="result-ai-content">
                                        <div className="result-summary-text">
                                            {renderSummaryWithFormatting(msg.content)}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}

                    {/* Loading indicator */}
                    {isChatLoading && (
                        <div className="result-message ai">
                            <div className="result-ai-avatar">
                                <Sparkles size={18} />
                            </div>
                            <div className="result-ai-content">
                                <div className="chat-typing">
                                    <span></span><span></span><span></span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                {/* Fixed Chat Footer with Input and Disclaimer */}
                <div className="chat-footer-container">
                    <div className="chat-input-bar">
                        <input
                            type="text"
                            className="chat-input"
                            placeholder="Ask a question about this video..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            disabled={isChatLoading}
                        />
                        <button
                            className="chat-send-btn"
                            onClick={handleSendMessage}
                            disabled={!chatInput.trim() || isChatLoading}
                        >
                            <Send size={20} />
                        </button>
                    </div>
                    <div className="chat-disclaimer">
                        Summarai is AI and can make mistakes. Please double-check responses.
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="upload-page">
            <ChatSidebar
                chatHistories={chatHistoryList}
                selectedChatId={selectedChatId}
                onSelectChat={handleSelectChat}
                onNewChat={handleNewChat}
                onDeleteChat={handleDeleteChat}
                isOpen={sidebarOpen}
                onToggle={() => setSidebarOpen(!sidebarOpen)}
                isLoading={isLoadingHistory}
            />

            <div className="upload-main">
                {isLoadingHistory ? (
                    <div className="result-container skeleton-loading">
                        <div className="skeleton-header"></div>
                        <div className="result-content">
                            <div className="skeleton-video"></div>
                            <div className="skeleton-line"></div>
                            <div className="skeleton-line"></div>
                            <div className="skeleton-line short"></div>
                        </div>
                    </div>
                ) : uploadResult ? (
                    renderResultView()
                ) : showUploadForm ? (
                    <div className="upload-content">
                        <div className="upload-card">
                            <h1 className="upload-title">Upload Your Media</h1>
                            <p className="upload-formats">
                                Supported formats: {supportedFormats.join(', ')}
                            </p>

                            {error && (
                                <div className="upload-error">
                                    <AlertCircle size={18} />
                                    <span>{error}</span>
                                </div>
                            )}

                            <div
                                className={`upload-dropzone ${isDragging ? 'dragging' : ''}`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => document.getElementById('file-input').click()}
                            >
                                <input
                                    type="file"
                                    id="file-input"
                                    accept=".mp3,.mp4,.wav,.m4a,.webm,.flac,.avi,.mov"
                                    onChange={handleFileSelect}
                                    style={{ display: 'none' }}
                                />
                                <CloudUpload className="upload-dropzone-icon" />
                                <p className="upload-dropzone-text">Drag and drop your file here</p>
                                <p className="upload-dropzone-subtext">or click to browse</p>

                                {selectedFile && (
                                    <div className="upload-file-selected">
                                        <FileCheck size={20} />
                                        <span className="upload-file-name">{selectedFile.name}</span>
                                        <span className="upload-file-size">
                                            ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* OR Divider */}
                            <div className="upload-or-divider">
                                <span>or paste URL</span>
                            </div>

                            {/* URL Input */}
                            <div className="upload-url-section">
                                <div className="upload-url-input-wrapper">
                                    <Link2 className="upload-url-icon" size={18} />
                                    <input
                                        type="url"
                                        className="upload-url-input"
                                        placeholder="https://youtube.com/watch?v=..."
                                        value={mediaUrl}
                                        onChange={(e) => {
                                            setMediaUrl(e.target.value);
                                            setError('');
                                            // Clear file selection if URL is entered
                                            if (e.target.value.trim()) {
                                                setSelectedFile(null);
                                            }
                                        }}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter' && mediaUrl.trim()) {
                                                handleProcess();
                                            }
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="upload-preferences">
                                <h3 className="upload-preferences-title">Summary Preferences</h3>
                                <div className="upload-preferences-grid">
                                    <div className="upload-form-group">
                                        <div className="upload-label-row">
                                            <label className="upload-label">Summary Length</label>
                                            {summaryLengthOptions.find(o => o.value === preferences.summaryLength)?.description && (
                                                <button
                                                    type="button"
                                                    className="upload-info-btn"
                                                    onClick={() => {
                                                        const option = summaryLengthOptions.find(o => o.value === preferences.summaryLength);
                                                        if (option) {
                                                            setInfoPopup({
                                                                isOpen: true,
                                                                title: option.label,
                                                                description: option.description
                                                            });
                                                        }
                                                    }}
                                                    title="View formatting rules"
                                                >
                                                    <Info size={14} />
                                                </button>
                                            )}
                                        </div>
                                        <select
                                            name="summaryLength"
                                            className="upload-select"
                                            value={preferences.summaryLength}
                                            onChange={handlePreferenceChange}
                                        >
                                            {summaryLengthOptions.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="upload-form-group">
                                        <div className="upload-label-row">
                                            <label className="upload-label">Summary Style</label>
                                            {summaryStyleOptions.find(o => o.value === preferences.summaryStyle)?.description && (
                                                <button
                                                    type="button"
                                                    className="upload-info-btn"
                                                    onClick={() => {
                                                        const option = summaryStyleOptions.find(o => o.value === preferences.summaryStyle);
                                                        if (option) {
                                                            setInfoPopup({
                                                                isOpen: true,
                                                                title: option.label,
                                                                description: option.description
                                                            });
                                                        }
                                                    }}
                                                    title="View formatting rules"
                                                >
                                                    <Info size={14} />
                                                </button>
                                            )}
                                        </div>
                                        <select
                                            name="summaryStyle"
                                            className="upload-select"
                                            value={preferences.summaryStyle}
                                            onChange={handlePreferenceChange}
                                        >
                                            {summaryStyleOptions.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <button
                                className="upload-process-btn"
                                onClick={handleProcess}
                                disabled={isUploading || (!selectedFile && !mediaUrl.trim())}
                            >
                                {isUploading ? (
                                    <>Processing...</>
                                ) : (
                                    <>
                                        <Zap size={20} />
                                        Process Media
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                ) : (
                    <ChatView chat={selectedChat} />
                )}
            </div>

            {/* Info Popup Modal */}
            {infoPopup.isOpen && (
                <div className="info-popup-overlay" onClick={() => setInfoPopup({ isOpen: false, title: '', description: '' })}>
                    <div className="info-popup-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="info-popup-header">
                            <h3 className="info-popup-title">
                                <Info size={18} />
                                {infoPopup.title} - Formatting Rules
                            </h3>
                            <button
                                className="info-popup-close"
                                onClick={() => setInfoPopup({ isOpen: false, title: '', description: '' })}
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="info-popup-content">
                            <p>{infoPopup.description}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UploadMedia;
