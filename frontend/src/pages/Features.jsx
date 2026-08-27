import { FileVideo, Zap, Sparkles, Clock } from 'lucide-react';
import './Features.css';

const Features = () => {
    const features = [
        {
            icon: <FileVideo size={32} />,
            title: "Multi-Format Support",
            description: "Upload MP3, MP4, WAV, M4A, WebM, FLAC and more. We support all major audio and video formats."
        },
        {
            icon: <Zap size={32} />,
            title: "Fast Transcription",
            description: "Get accurate transcriptions in minutes, not hours. Our AI processes your files at lightning speed."
        },
        {
            icon: <Sparkles size={32} />,
            title: "AI Summarization",
            description: "Get intelligent summaries with key points extracted automatically. Choose from short, medium, or detailed."
        },
        {
            icon: <Clock size={32} />,
            title: "Timestamp Navigation",
            description: "Click any timestamp to jump directly to that moment in your video. Perfect for reviewing content."
        }
    ];

    return (
        <div className="features-page">
            <div className="features-header">
                <h1>Powerful Features</h1>
                <p>Everything you need to transform your media into actionable insights</p>
            </div>

            <div className="features-grid">
                {features.map((feature, index) => (
                    <div key={index} className="feature-card">
                        <div className="feature-icon">{feature.icon}</div>
                        <h3>{feature.title}</h3>
                        <p>{feature.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Features;
