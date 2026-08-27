import { Brain, Target, Users, Sparkles, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './About.css';

const About = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const handleTryNow = () => {
        navigate(isAuthenticated ? '/upload' : '/login');
    };

    return (
        <div className="about-page">
            <div className="about-header">
                <div className="about-icon">
                    <Brain size={48} />
                </div>
                <h1>About SUMMARAI</h1>
                <p className="about-tagline">
                    Transforming how you consume and understand media content
                </p>
            </div>

            <div className="about-content">
                <section className="about-section">
                    <h2>Our Mission</h2>
                    <p>
                        SUMMARAI was built with a simple yet powerful mission: to help people
                        save time and extract more value from their audio and video content.
                        We believe that everyone should have access to intelligent tools that
                        make information consumption faster and more efficient.
                    </p>
                </section>

                <section className="about-section">
                    <h2>What We Do</h2>
                    <div className="about-cards">
                        <div className="about-card">
                            <Target size={24} />
                            <h3>Accurate Transcription</h3>
                            <p>We use state-of-the-art AI to provide highly accurate transcriptions of your media files.</p>
                        </div>
                        <div className="about-card">
                            <Sparkles size={24} />
                            <h3>Smart Summarization</h3>
                            <p>Our AI extracts key insights and creates concise summaries tailored to your needs.</p>
                        </div>
                        <div className="about-card">
                            <Users size={24} />
                            <h3>Interactive Experience</h3>
                            <p>Chat with your content, navigate via timestamps, and engage with your media like never before.</p>
                        </div>
                    </div>
                </section>

                <section className="about-section">
                    <h2>Why Choose Us</h2>
                    <ul className="about-list">
                        <li>Lightning-fast processing powered by advanced AI</li>
                        <li>Support for all major audio and video formats</li>
                        <li>Secure and private - your data stays safe</li>
                        <li>Interactive Q&A with your content</li>
                        <li>Timestamp-linked navigation for easy review</li>
                        <li>Export summaries as PDF for sharing</li>
                    </ul>
                </section>
            </div>

            <div className="about-cta">
                <h2>Ready to save time?</h2>
                <p>Start transforming your media into insights today.</p>
                <button className="about-btn" onClick={handleTryNow}>
                    Get Started
                    <ArrowRight size={18} />
                </button>
            </div>
        </div>
    );
};

export default About;
