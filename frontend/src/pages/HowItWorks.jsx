import { Upload, Zap, FileText, MessageCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './HowItWorks.css';

const HowItWorks = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const steps = [
        {
            number: "01",
            icon: <Upload size={32} />,
            title: "Upload Your Media",
            description: "Simply drag and drop your audio or video file, or paste a URL. We support all major formats including MP4, MP3, WAV, and more."
        },
        {
            number: "02",
            icon: <Zap size={32} />,
            title: "AI Processing",
            description: "Our advanced AI automatically transcribes your content with high accuracy and generates intelligent timestamps."
        },
        {
            number: "03",
            icon: <FileText size={32} />,
            title: "Get Your Summary",
            description: "Receive a concise, well-organized summary with key points. Click any timestamp to jump to that moment in the video."
        },
        {
            number: "04",
            icon: <MessageCircle size={32} />,
            title: "Ask Questions",
            description: "Use our AI chat to ask questions about your content. Get instant, accurate answers based on the transcript."
        }
    ];

    const handleTryNow = () => {
        if (isAuthenticated) {
            sessionStorage.removeItem('uploadResult');
            navigate('/upload', { state: { newChat: true } });
        } else {
            navigate('/login');
        }
    };

    return (
        <div className="how-it-works-page">
            <div className="hiw-header">
                <h1>How It Works</h1>
                <p>Get from media to insights in just a few simple steps</p>
            </div>

            <div className="hiw-steps">
                {steps.map((step, index) => (
                    <div key={index} className="hiw-step">
                        <div className="step-number">{step.number}</div>
                        <div className="step-icon">{step.icon}</div>
                        <div className="step-content">
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                        </div>
                        {index < steps.length - 1 && (
                            <div className="step-connector">
                                <ArrowRight size={24} />
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="hiw-cta">
                <h2>Ready to get started?</h2>
                <button className="hiw-btn" onClick={handleTryNow}>
                    Try it Now
                    <ArrowRight size={18} />
                </button>
            </div>
        </div>
    );
};

export default HowItWorks;
