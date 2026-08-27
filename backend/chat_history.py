"""
Chat History module for SummarAI
Handles chat sessions and message storage with JWT authentication
"""

import os
from datetime import datetime
from functools import wraps
from flask import Blueprint, request, jsonify
from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, BigInteger, create_engine, desc
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
import re

# Configuration
DB_URL = ''

# Database Setup
engine = create_engine(DB_URL)
Base = declarative_base()
Session = sessionmaker(bind=engine)


# Chat Model
class Chat(Base):
    __tablename__ = 'chats'
    
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, nullable=False)
    transcript_id = Column(Integer, nullable=False)
    file_name = Column(String(255))
    file_size = Column(BigInteger)
    file_url = Column(String(500))
    summary = Column(Text)
    transcript_preview = Column(Text)
    full_transcript = Column(Text)  # Complete transcript with timestamps
    status = Column(String(50), default='complete')
    error_message = Column(Text, nullable=True)  # Store specific error messages for failed processing
    created_at = Column(DateTime, default=datetime.utcnow)
    
    messages = relationship("Message", back_populates="chat", cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'transcript_id': self.transcript_id,
            'file_name': self.file_name,
            'file_size': self.file_size,
            'file_url': self.file_url,
            'summary': self.summary,
            'transcript_preview': self.transcript_preview,
            'full_transcript': self.full_transcript,
            'status': self.status,
            'error_message': self.error_message,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def to_list_item(self):
        """For chat list display"""
        return {
            'id': self.id,
            'title': self.file_name,
            'date': self.created_at.strftime('%b %d') if self.created_at else None,
            'status': self.status
        }


# Message Model
class Message(Base):
    __tablename__ = 'messages'
    
    id = Column(Integer, primary_key=True)
    chat_id = Column(Integer, ForeignKey('chats.id'), nullable=False)
    role = Column(String(50), nullable=False)  # 'user' or 'assistant'
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    chat = relationship("Chat", back_populates="messages")
    
    def to_dict(self):
        return {
            'id': self.id,
            'role': self.role,
            'content': self.content,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


# Create tables
Base.metadata.create_all(engine)

# Blueprint for chat history routes
chat_bp = Blueprint('chat_history', __name__)


def get_user_from_request():
    """
    Extract user_id from request.
    For simple auth: expects user_id in header or query param.
    For JWT: would decode token here.
    """
    # Check header first (X-User-Id)
    user_id = request.headers.get('X-User-Id')
    if user_id:
        return int(user_id)
    
    # Check query param
    user_id = request.args.get('user_id')
    if user_id:
        return int(user_id)
    
    # Check JSON body
    data = request.get_json(silent=True)
    if data and 'user_id' in data:
        return int(data['user_id'])
    
    return None


def require_auth(f):
    """Decorator to require authentication"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Debug logging
        print(f"\n=== CHAT HISTORY REQUEST DEBUG ===")
        print(f"Endpoint: {request.endpoint}")
        print(f"Method: {request.method}")
        print(f"Headers: {dict(request.headers)}")
        print(f"X-User-Id header: {request.headers.get('X-User-Id')}")
        print(f"Query params: {dict(request.args)}")
        print(f"===================================\n")
        
        user_id = get_user_from_request()
        if not user_id:
            print(f"AUTH FAILED: No user_id found!")
            return jsonify({'error': 'Authentication required. Provide X-User-Id header or user_id param'}), 401
        
        print(f"AUTH SUCCESS: user_id = {user_id}")
        request.user_id = user_id
        return f(*args, **kwargs)
    return decorated_function


@chat_bp.route('/chat-history', methods=['GET'])
@require_auth
def get_chat_history():
    """
    Get all chat sessions for the logged-in user
    
    Headers:
        X-User-Id: user_id (or pass user_id as query param)
    
    Response:
    {
        "chats": [
            {
                "id": 1,
                "title": "video.mp4",
                "date": "Dec 24",
                "status": "complete"
            }
        ]
    }
    """
    session = Session()
    
    try:
        chats = session.query(Chat).filter_by(user_id=request.user_id).order_by(Chat.created_at.desc()).all()
        chats_data = [chat.to_list_item() for chat in chats]
        session.close()
        
        return jsonify({'chats': chats_data}), 200
        
    except Exception as e:
        session.close()
        return jsonify({'error': str(e)}), 500


@chat_bp.route('/chat-history/<int:chat_id>', methods=['GET'])
@require_auth
def get_chat_detail(chat_id):
    """
    Get full chat with messages
    
    Headers:
        X-User-Id: user_id
    
    Response:
    {
        "id": 1,
        "transcript_id": 1,
        "file_name": "video.mp4",
        "file_size": 1234567,
        "summary": "...",
        "transcript_preview": "...",
        "file_url": "/uploads/video.mp4",
        "messages": [
            {"role": "user", "content": "question"},
            {"role": "assistant", "content": "answer"}
        ]
    }
    """
    session = Session()
    
    try:
        chat = session.query(Chat).filter_by(id=chat_id, user_id=request.user_id).first()
        
        if not chat:
            session.close()
            return jsonify({'error': 'Chat not found'}), 404
        
        # Get messages
        messages = session.query(Message).filter_by(chat_id=chat_id).order_by(Message.created_at).all()
        messages_data = [{'role': m.role, 'content': m.content} for m in messages]
        
        result = {
            'id': chat.id,
            'transcript_id': chat.transcript_id,
            'file_name': chat.file_name,
            'file_size': chat.file_size,
            'summary': chat.summary,
            'transcript_preview': chat.transcript_preview,
            'full_transcript': chat.full_transcript,
            'file_url': chat.file_url,
            'status': chat.status,
            'created_at': chat.created_at.isoformat() if chat.created_at else None,
            'messages': messages_data
        }
        
        session.close()
        return jsonify(result), 200
        
    except Exception as e:
        session.close()
        return jsonify({'error': str(e)}), 500


@chat_bp.route('/chat-history/<int:chat_id>/messages', methods=['POST'])
@require_auth
def add_message(chat_id):
    """
    Add a message to a chat
    
    Request Body:
    {
        "role": "user" or "assistant",
        "content": "message content"
    }
    """
    data = request.get_json()
    
    if not data or 'role' not in data or 'content' not in data:
        return jsonify({'error': 'role and content are required'}), 400
    
    session = Session()
    
    try:
        # Verify chat belongs to user
        chat = session.query(Chat).filter_by(id=chat_id, user_id=request.user_id).first()
        if not chat:
            session.close()
            return jsonify({'error': 'Chat not found'}), 404
        
        message = Message(
            chat_id=chat_id,
            role=data['role'],
            content=data['content']
        )
        
        session.add(message)
        session.commit()
        
        result = message.to_dict()
        session.close()
        
        return jsonify({'message': result}), 201
        
    except Exception as e:
        session.rollback()
        session.close()
        return jsonify({'error': str(e)}), 500


@chat_bp.route('/chat-history/<int:chat_id>/summary', methods=['PUT'])
@require_auth
def update_chat_summary(chat_id):
    """
    Update the summary for a chat
    
    Request Body:
    {
        "summary": "Updated summary text"
    }
    """
    data = request.get_json()
    
    if not data or 'summary' not in data:
        return jsonify({'error': 'summary is required'}), 400
    
    session = Session()
    
    try:
        chat = session.query(Chat).filter_by(id=chat_id, user_id=request.user_id).first()
        if not chat:
            session.close()
            return jsonify({'error': 'Chat not found'}), 404
        
        chat.summary = data['summary']
        session.commit()
        session.close()
        
        return jsonify({'message': 'Summary updated'}), 200
        
    except Exception as e:
        session.rollback()
        session.close()
        return jsonify({'error': str(e)}), 500


@chat_bp.route('/chat-history/<int:chat_id>', methods=['DELETE'])
@require_auth
def delete_chat(chat_id):
    """Delete a chat and its messages"""
    session = Session()
    
    try:
        chat = session.query(Chat).filter_by(id=chat_id, user_id=request.user_id).first()
        if not chat:
            session.close()
            return jsonify({'error': 'Chat not found'}), 404
        
        session.delete(chat)
        session.commit()
        session.close()
        
        return jsonify({'message': 'Chat deleted'}), 200
        
    except Exception as e:
        session.rollback()
        session.close()
        return jsonify({'error': str(e)}), 500


# Helper function to create a chat session (called from app.py after upload)
def create_chat_session(user_id, transcript_id, file_name, file_size, file_url, transcript_preview, summary=None, full_transcript=None, status='complete'):
    """Create a new chat session after file upload"""
    session = Session()
    
    try:
        chat = Chat(
            user_id=user_id,
            transcript_id=transcript_id,
            file_name=file_name,
            file_size=file_size,
            file_url=file_url,
            transcript_preview=transcript_preview,
            full_transcript=full_transcript,
            summary=summary,
            status=status
        )
        
        session.add(chat)
        session.commit()
        
        chat_id = chat.id
        session.close()
        
        return chat_id
        
    except Exception as e:
        session.rollback()
        session.close()
        raise e


# Helper function to save Q&A messages
def save_chat_message(chat_id, role, content):
    """Save a message to a chat"""
    session = Session()
    
    try:
        message = Message(
            chat_id=chat_id,
            role=role,
            content=content
        )
        
        session.add(message)
        session.commit()
        session.close()
        
        return True
        
    except Exception as e:
        session.rollback()
        session.close()
        return False


# Helper function to update chat summary
def update_chat_summary(chat_id, summary):
    """Update the summary for an existing chat session"""
    session = Session()
    
    try:
        chat = session.query(Chat).filter_by(id=chat_id).first()
        if chat:
            chat.summary = summary
            session.commit()
            session.close()
            return True
        session.close()
        return False
        
    except Exception as e:
        session.rollback()
        session.close()
        return False

def calculate_duration_from_transcript(transcript_text):
    """
    Extract duration in seconds from the last timestamp in the transcript.
    Format is typically [HH:MM:SS - HH:MM:SS]
    """
    if not transcript_text:
        return 0
        
    try:
        # Find all timestamps
        # Pattern matches [HH:MM:SS - HH:MM:SS] or [MM:SS - MM:SS]
        # We want the LAST end time
        matches = re.findall(r'- (\d{2}:\d{2}:\d{2}|\d{2}:\d{2})\]', transcript_text)
        
        if matches:
            last_timestamp = matches[-1]
            parts = list(map(int, last_timestamp.split(':')))
            
            if len(parts) == 3: # HH:MM:SS
                return parts[0] * 3600 + parts[1] * 60 + parts[2]
            elif len(parts) == 2: # MM:SS
                return parts[0] * 60 + parts[1]
                
        return 0
    except Exception:
        return 0

def format_duration(seconds):
    """Format total seconds into readable string (e.g. '45 min', '1.5 hrs')"""
    if seconds < 60:
        return f"{seconds} sec"
    elif seconds < 3600:
        return f"{round(seconds/60)} min"
    else:
        hours = seconds / 3600
        return f"{hours:.1f} hrs"

def get_relative_time(dt):
    """Get relative time string (e.g. '2 hours ago')"""
    if not dt:
        return "Unknown"
        
    now = datetime.utcnow()
    diff = now - dt
    
    seconds = diff.total_seconds()
    minutes = seconds / 60
    hours = minutes / 60
    days = hours / 24
    
    if seconds < 60:
        return "Just now"
    elif minutes < 60:
        return f"{int(minutes)} mins ago"
    elif hours < 24:
        return f"{int(hours)} hours ago"
    elif days < 7:
        return f"{int(days)} days ago"
    else:
        return dt.strftime("%b %d, %Y")

@chat_bp.route('/dashboard', methods=['GET'])
@require_auth
def get_dashboard_stats():
    """
    Get user dashboard statistics and recent files.
    """
    session = Session()
    
    try:
        # Get all chats for the user
        chats = session.query(Chat).filter_by(user_id=request.user_id).order_by(desc(Chat.created_at)).all()
        
        total_files = len(chats)
        summaries_generated = sum(1 for c in chats if c.summary)
        
        # Calculate total messages across all chats
        chat_ids = [c.id for c in chats]
        total_messages = 0
        if chat_ids:
            total_messages = session.query(Message).filter(Message.chat_id.in_(chat_ids)).count()
            
        recent_files = []
        
        for i, chat in enumerate(chats):
            # Calculate duration for this file
            duration_sec = 0
            if chat.full_transcript:
                duration_sec = calculate_duration_from_transcript(chat.full_transcript)
            
            # Determine type (URL vs File)
            # URL uploads have 'url_video_' in their file_url
            file_type = "URL" if "url_video_" in (chat.file_url or "") else "File"
            
            # Format for recent files list (top 5)
            if i < 5:
                # Helper to parse file size string "15MB" -> display, or bytes -> readable
                size_display = "0 MB"
                if chat.file_size:
                    size_mb = chat.file_size / (1024 * 1024)
                    size_display = f"{size_mb:.1f} MB"
                
                recent_files.append({
                    "id": chat.id,
                    "fileName": chat.file_name,
                    "size": size_display,
                    "duration": format_duration(duration_sec),
                    "uploadedAt": get_relative_time(chat.created_at),
                    "createdAt": chat.created_at.strftime("%b %d, %H:%M"),
                    "type": file_type,
                    "status": chat.status.title() if chat.status else "Complete"
                })
        
        # Monthly quota usage (mock logic)
        usage_percentage = min(100, int((total_files / 50) * 100)) # e.g. 50 files limit
        
        return jsonify({
            "stats": {
                "totalFiles": total_files,
                "totalMessages": total_messages,
                "usagePercentage": usage_percentage,
                "summariesGenerated": summaries_generated
            },
            "recentFiles": recent_files
        })
        
    except Exception as e:
        print(f"Dashboard error: {e}")
        return jsonify({'error': 'Failed to fetch dashboard data'}), 500
    finally:
        session.close()
