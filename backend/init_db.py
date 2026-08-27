import sqlalchemy
from sqlalchemy import create_engine, text
import json

# Database Configuration
# Using the connection string found in app.py
DB_URL = ''

def init_db():
    print(f"Connecting to database...")
    engine = create_engine(DB_URL)
    
    with engine.connect() as conn:
        # Use simple transaction handling
        conn.execution_options(isolation_level="AUTOCOMMIT")
        
        print("Dropping existing tables if they exist...")
        # Drop strictly in order of dependencies
        conn.execute(text("DROP TABLE IF EXISTS messages CASCADE"))
        conn.execute(text("DROP TABLE IF EXISTS chats CASCADE"))
        conn.execute(text("DROP TABLE IF EXISTS users CASCADE"))
        conn.execute(text("DROP TABLE IF EXISTS transcripts CASCADE"))
        conn.execute(text("DROP TABLE IF EXISTS app_settings CASCADE"))
        
        print("Creating tables...")
        
        # 1. Users Table
        print("- Creating 'users' table...")
        conn.execute(text("""
            CREATE TABLE users (
                id SERIAL PRIMARY KEY,
                full_name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))
        conn.execute(text("CREATE INDEX idx_users_email ON users(email);"))
        
        # 2. Transcripts Table (from app.py)
        print("- Creating 'transcripts' table...")
        conn.execute(text("""
            CREATE TABLE transcripts (
                id SERIAL PRIMARY KEY,
                filename VARCHAR(255),
                transcript_text TEXT,
                embeddings_index INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))
        
        # 3. Chats Table (from chat_history.py)
        # Note: In the original code, user_id and transcript_id map to those tables logically
        print("- Creating 'chats' table...")
        conn.execute(text("""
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
        """))
        conn.execute(text("CREATE INDEX idx_chats_user_id ON chats(user_id);"))
        # Using separate index creation to be safe with syntax
        conn.execute(text("CREATE INDEX idx_chats_transcript_id ON chats(transcript_id);"))
        
        # 4. Messages Table (from chat_history.py)
        print("- Creating 'messages' table...")
        conn.execute(text("""
            CREATE TABLE messages (
                id SERIAL PRIMARY KEY,
                chat_id INTEGER NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
                role VARCHAR(50) NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))
        conn.execute(text("CREATE INDEX idx_messages_chat_id ON messages(chat_id);"))
        
        # 5. App Settings (from app.py)
        print("- Creating 'app_settings' table...")
        # JSON default values need to be carefully cast or we just insert them later
        # Postgres supports JSON type
        conn.execute(text("""
            CREATE TABLE app_settings (
                id SERIAL PRIMARY KEY,
                summary_lengths JSON,
                summary_styles JSON,
                ai_model VARCHAR(255) DEFAULT 'meta-llama/Meta-Llama-3.1-8B-Instruct',
                hf_api_key VARCHAR(512) DEFAULT '',
                tts_voice VARCHAR(10) DEFAULT 'male',
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """))
        
        print("Populating default data...")
        
        # Create default Admin
        conn.execute(text("""
            INSERT INTO users (full_name, email, password, role) 
            VALUES ('System Admin', 'admin@mail.com', 'Password@123', 'admin');
        """))
        
        # Create default User
        conn.execute(text("""
            INSERT INTO users (full_name, email, password, role) 
            VALUES ('Demo User', 'user@mail.com', 'Password@123', 'user');
        """))
        
        # Optional: Initialize App Settings with defaults (objects with name and description)
        # JSON must be passed as string if using SQL params, or literal string
        default_lengths = json.dumps([
            {"name": "Short", "description": "Keep it very brief. Focus only on the key takeaways. Include timestamp for each point."},
            {"name": "Medium", "description": "Provide a moderate overview. Include main topics and supporting details. Include timestamp for each point."},
            {"name": "Long", "description": "Create a detailed comprehensive summary. Cover all important topics thoroughly. Include timestamp for each point."}
        ])
        default_styles = json.dumps([
            {"name": "Bullet Points", "description": "Use bullet points with clear headers. Each point starts with **Bold Topic** followed by description and ends with timestamp [HH:MM:SS - HH:MM:SS]. Every bullet MUST have a timestamp."},
            {"name": "Paragraph", "description": "Write in flowing paragraphs. Each paragraph covers one main topic. Each paragraph should never have any headings. End each paragraph with the relevant timestamp [HH:MM:SS - HH:MM:SS]. Every paragraph MUST have a timestamp."},
            {"name": "Executive Summary", "description": "Professional hierarchical executive format with **Key Findings**, **Main Points**, and **Conclusions** sections. Use main bullet points for primary findings and indented sub-bullets for supporting details. Each point/sub-point MUST end with its timestamp [HH:MM:SS - HH:MM:SS]. No point/sub-point should be without a timestamp."}
        ])
        
        conn.execute(
            text("""
                INSERT INTO app_settings (summary_lengths, summary_styles, ai_model, hf_api_key, tts_voice)
                VALUES (:lengths, :styles, :ai_model, :hf_api_key, :tts_voice)
            """),
            {
                "lengths": default_lengths,
                "styles": default_styles,
                "ai_model": "meta-llama/Meta-Llama-3.1-8B-Instruct",
                "hf_api_key": "",   # Admin sets this via Admin > Settings
                "tts_voice": "male"  # Default voice gender
            }
        )
        
        print("Database initialization complete!")
        print("Created users:")
        print("  - Admin: admin@mail.com / Password@123")
        print("  - User:  user@mail.com  / Password@123")

if __name__ == "__main__":
    init_db()
