"""
Authentication module for SummarAI
Handles user registration and login with role-based authentication
"""

from datetime import datetime
from flask import Blueprint, request, jsonify
from sqlalchemy import Column, Integer, String, DateTime, Boolean, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Configuration - will be initialized from app.py
DB_URL = ''

# Database Setup
engine = create_engine(DB_URL)
Base = declarative_base()
Session = sessionmaker(bind=engine)

# User Model
class User(Base):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True)
    full_name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password = Column(String(255), nullable=False)
    role = Column(String(50), default='user')  # 'user' or 'admin'
    is_active = Column(Boolean, default=True)  # Active status for admin control
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert user object to dictionary (excluding password)"""
        return {
            'id': self.id,
            'full_name': self.full_name,
            'email': self.email,
            'role': self.role,
            'is_active': self.is_active if self.is_active is not None else True,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# Create tables
Base.metadata.create_all(engine)

# Blueprint for auth routes
auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Register a new user
    
    Request Body:
    {
        "email": "user@example.com",
        "password": "password123",
        "role": "user"  // optional, defaults to "user"
    }
    
    Response:
    {
        "message": "User registered successfully",
        "user": {
            "id": 1,
            "email": "user@example.com",
            "role": "user"
        }
    }
    """
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    full_name = data.get('full_name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'user')  # Default role is 'user'
    
    # Validation
    if not full_name or not email or not password:
        return jsonify({'error': 'Full name, email and password are required'}), 400
    
    # Validate role
    if role not in ['user', 'admin']:
        return jsonify({'error': 'Invalid role. Must be "user" or "admin"'}), 400
    
    session = Session()
    
    try:
        # Check if user already exists
        existing_user = session.query(User).filter_by(email=email).first()
        if existing_user:
            session.close()
            return jsonify({'error': 'Email already registered'}), 409
        
        # Create new user (no password hashing as requested)
        new_user = User(
            full_name=full_name,
            email=email,
            password=password,
            role=role
        )
        
        session.add(new_user)
        session.commit()
        
        user_data = new_user.to_dict()
        session.close()
        
        return jsonify({
            'message': 'User registered successfully',
            'user': user_data
        }), 201
        
    except Exception as e:
        session.rollback()
        session.close()
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login user and return user data with role
    
    Request Body:
    {
        "email": "user@example.com",
        "password": "password123"
    }
    
    Response:
    {
        "message": "Login successful",
        "user": {
            "id": 1,
            "email": "user@example.com",
            "role": "user"  // Use this for UI redirection
        }
    }
    """
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    email = data.get('email')
    password = data.get('password')
    
    # Validation
    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400
    
    session = Session()
    
    try:
        # Find user by email
        user = session.query(User).filter_by(email=email).first()
        
        if not user:
            session.close()
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Check password (plain text comparison as no hashing requested)
        if user.password != password:
            session.close()
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Check if user is active (deactivated users cannot login)
        if user.is_active is False:
            session.close()
            return jsonify({'error': 'Your account has been deactivated by admin. Please contact support.'}), 403
        
        user_data = user.to_dict()
        session.close()
        
        return jsonify({
            'message': 'Login successful',
            'user': user_data
        }), 200
        
    except Exception as e:
        session.close()
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/users', methods=['GET'])
def get_all_users():
    """
    Get all users (admin functionality)
    
    Response:
    {
        "users": [
            {
                "id": 1,
                "email": "user@example.com",
                "role": "user"
            }
        ]
    }
    """
    session = Session()
    
    try:
        users = session.query(User).all()
        users_data = [user.to_dict() for user in users]
        session.close()
        
        return jsonify({'users': users_data}), 200
        
    except Exception as e:
        session.close()
        return jsonify({'error': str(e)}), 500


@auth_bp.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """
    Get a specific user by ID
    
    Response:
    {
        "user": {
            "id": 1,
            "email": "user@example.com",
            "role": "user"
        }
    }
    """
    session = Session()
    
    try:
        user = session.query(User).get(user_id)
        
        if not user:
            session.close()
            return jsonify({'error': 'User not found'}), 404
        
        user_data = user.to_dict()
        session.close()
        
        return jsonify({'user': user_data}), 200
        
    except Exception as e:
        session.close()
        return jsonify({'error': str(e)}), 500
