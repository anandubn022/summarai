import { Plus, MessageSquare, Menu, X, Trash2 } from 'lucide-react';
import { useState } from 'react';
import './ChatSidebar.css';

const ChatSidebar = ({
    chatHistories,
    selectedChatId,
    onSelectChat,
    onNewChat,
    onDeleteChat,
    isOpen,
    onToggle
}) => {
    const [chatToDelete, setChatToDelete] = useState(null);

    const formatDate = (dateString) => {
        if (!dateString) return '';

        // If already formatted (e.g., "Dec 25"), return as-is
        if (typeof dateString === 'string' && !dateString.includes('T') && !dateString.includes('-')) {
            return dateString;
        }

        try {
            const date = new Date(dateString);

            // Check if date is valid
            if (isNaN(date.getTime())) {
                return '';
            }

            const now = new Date();
            const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

            if (diffDays === 0) return 'Today';
            if (diffDays === 1) return 'Yesterday';
            if (diffDays < 7) return `${diffDays} days ago`;
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        } catch (error) {
            console.error('Date parsing error:', error);
            return '';
        }
    };

    const confirmDelete = (e, chatId) => {
        e.stopPropagation(); // Prevent selecting the chat
        setChatToDelete(chatId);
    };

    const handleDelete = () => {
        if (chatToDelete) {
            onDeleteChat(chatToDelete);
            setChatToDelete(null);
        }
    };

    return (
        <>
            {/* Mobile Toggle Button */}
            <button className="sidebar-toggle" onClick={onToggle}>
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Overlay for mobile */}
            {isOpen && <div className="sidebar-overlay" onClick={onToggle} />}

            <aside className={`chat-sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <button className="new-chat-btn" onClick={onNewChat}>
                        <Plus size={18} />
                        <span>New Chat</span>
                    </button>
                </div>

                <div className="chat-list">
                    <div className="chat-list-header">
                        <span>Recent Chats</span>
                    </div>

                    {chatHistories.map((chat) => (
                        <div
                            key={chat.id}
                            className={`chat-item ${selectedChatId === chat.id ? 'active' : ''}`}
                            onClick={() => onSelectChat(chat.id)}
                            title={chat.title}
                        >
                            <MessageSquare size={16} className="chat-item-icon" />
                            <div className="chat-item-content">
                                <span className="chat-item-title">{chat.title}</span>
                                <span className="chat-item-date">{formatDate(chat.date || chat.created_at)}</span>
                            </div>
                            <div className="chat-item-actions">
                                <button
                                    className="delete-chat-btn"
                                    onClick={(e) => confirmDelete(e, chat.id)}
                                    title="Delete chat"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </aside>

            {/* Delete Confirmation Modal */}
            {chatToDelete && (
                <div className="modal-overlay">
                    <div className="modal-content animate-fade-in">
                        <div className="modal-header">
                            <h3>Delete Chat?</h3>
                            <button className="close-modal" onClick={() => setChatToDelete(null)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>This will permanently delete this chat and its history. This action cannot be undone.</p>
                        </div>
                        <div className="modal-footer">
                            <button className="modal-btn secondary" onClick={() => setChatToDelete(null)}>Cancel</button>
                            <button className="modal-btn danger" onClick={handleDelete}>Delete Anyway</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatSidebar;
