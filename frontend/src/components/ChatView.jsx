import { FileAudio, Clock, Calendar, Download, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import './ChatView.css';

const ChatView = ({ chat }) => {
    const [copied, setCopied] = useState(false);

    if (!chat) {
        return (
            <div className="chat-view-empty">
                <div className="empty-icon">💬</div>
                <h2>Select a chat or start a new one</h2>
                <p>Choose a conversation from the sidebar to view its summary</p>
            </div>
        );
    }

    const formatDate = (dateString) => {
        if (!dateString) return '';
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return '';
        }
    };

    const handleCopy = async () => {
        const messages = chat.messages || [];
        const textContent = messages
            .filter(m => m.role === 'assistant')
            .map(m => m.content)
            .join('\n\n');

        await navigator.clipboard.writeText(textContent);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const renderMessage = (content) => {
        if (!content) return null;

        // Helper to render bold and timestamps
        const renderFormattedLine = (line, index) => {
            const parts = [];
            let lastIndex = 0;
            // Pattern for marks: **bold** or [HH:MM:SS] or [MM:SS] etc.
            const pattern = /(\*\*([^*]+)\*\*)|([\[\(](\d{1,2}:\d{2}(?::\d{2})?|\d+s)(?:\s*-\s*(\d{1,2}:\d{2}(?::\d{2})?|\d+s))?[\]\)])/g;
            let match;

            while ((match = pattern.exec(line)) !== null) {
                if (match.index > lastIndex) {
                    parts.push(line.slice(lastIndex, match.index));
                }

                if (match[1]) { // Bold
                    parts.push(<strong key={`bold-${index}-${match.index}`}>{match[2]}</strong>);
                } else if (match[3]) { // Timestamp
                    parts.push(
                        <span 
                            key={`time-${index}-${match.index}`} 
                            className="clickable-timestamp"
                            title="Timestamps are clickable in active view"
                        >
                            {match[3]}
                        </span>
                    );
                }
                lastIndex = match.index + match[0].length;
            }
            if (lastIndex < line.length) {
                parts.push(line.slice(lastIndex));
            }
            return parts.length > 0 ? parts : line;
        };

        return content.split('\n').map((line, i) => {
            if (line.trim() === '') return <br key={i} />;

            const formattedLine = renderFormattedLine(line, i);

            if (line.startsWith('**') && line.endsWith('**')) {
                return <h4 key={i} className="message-heading">{formattedLine}</h4>;
            }
            if (line.startsWith('• ') || line.startsWith('- ')) {
                return <li key={i} className="message-bullet">{formattedLine}</li>;
            }
            if (line.match(/^\d+\./)) {
                return <li key={i} className="message-numbered">{formattedLine}</li>;
            }
            return <p key={i} className="message-text">{formattedLine}</p>;
        });
    };

    const messages = chat.messages || [];

    return (
        <div className="chat-view">
            {/* Chat Header */}
            <div className="chat-view-header">
                <div className="chat-header-info">
                    <h1 className="chat-title">{chat.title || 'Untitled'}</h1>
                    <div className="chat-meta">
                        <span className="chat-meta-item">
                            <FileAudio size={14} />
                            {chat.fileName || chat.file_name || 'Unknown file'}
                        </span>
                        {chat.duration && (
                            <span className="chat-meta-item">
                                <Clock size={14} />
                                {chat.duration}
                            </span>
                        )}
                        <span className="chat-meta-item">
                            <Calendar size={14} />
                            {formatDate(chat.createdAt || chat.created_at)}
                        </span>
                    </div>
                </div>
                <div className="chat-header-actions">
                    <button className="action-btn" onClick={handleCopy}>
                        {copied ? <Check size={16} /> : <Copy size={16} />}
                        {copied ? 'Copied!' : 'Copy'}
                    </button>
                    <button className="action-btn primary">
                        <Download size={16} />
                        Export PDF
                    </button>
                </div>
            </div>

            {/* Chat Messages */}
            <div className="chat-messages">
                {messages.length > 0 ? (
                    messages.map((message, index) => (
                        <div key={index} className={`chat-message ${message.role}`}>
                            {message.role === 'system' ? (
                                <div className="system-message">
                                    <FileAudio size={16} />
                                    <span>{message.content}</span>
                                </div>
                            ) : (
                                <div className="assistant-message">
                                    <div className="message-avatar">
                                        <span>AI</span>
                                    </div>
                                    <div className="message-content">
                                        {renderMessage(message.content)}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="no-messages">
                        <p>No messages yet. Start chatting!</p>
                    </div>
                )}
            </div>

            {/* Summary Card */}
            {chat.summary && (
                <div className="summary-card">
                    <h3 className="summary-title">📝 Quick Summary</h3>
                    <p className="summary-text">{chat.summary}</p>
                </div>
            )}
        </div>
    );
};

export default ChatView;
