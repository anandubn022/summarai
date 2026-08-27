import { Link, useNavigate } from 'react-router-dom';
import { Upload, Play, CheckCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { landingFeatures, landingStats } from '../data/dummyData';
import './LandingPage.css';

const LandingPage = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const handleTryNow = () => {
        if (isAuthenticated) {
            navigate('/upload');
        } else {
            navigate('/login');
        }
    };

    return (
        <div className="landing-page">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-content">
                    <h1 className="hero-title">
                        <span className="hero-title-white">Transform Your</span>
                        <br />
                        <span className="hero-title-white">Media Into</span>
                        <br />
                        <span className="hero-title-green">Intelligent Insights</span>
                    </h1>
                    <p className="hero-description">
                        SUMMARAI uses advanced AI to automatically transcribe,
                        summarize, and analyze your audio and video files with
                        timestamp-linked navigation and interactive Q&A.
                    </p>
                    <div className="hero-buttons">
                        <button className="hero-btn-primary" onClick={handleTryNow}>
                            <ArrowRight size={18} />
                            Try it Now
                        </button>
                    </div>
                </div>

                <div className="hero-features">
                    <ul className="feature-list">
                        {landingFeatures.map((feature, index) => (
                            <li key={index} className="feature-item">
                                <CheckCircle size={20} />
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* Stats Section */}
            <section className="stats-section">
                {/* <div className="stats-grid">
                    {landingStats.map((stat, index) => (
                        <div key={index} className="stat-box">
                            <div className="stat-value">{stat.value}</div>
                            <div className="stat-label">{stat.label}</div>
                        </div>
                    ))}
                </div> */}
            </section>
        </div>
    );
};

export default LandingPage;
