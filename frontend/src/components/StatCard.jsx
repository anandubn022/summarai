import { FileText, Clock, Zap, CheckCircle } from 'lucide-react';
import './StatCard.css';

const iconMap = {
    files: FileText,
    hours: Clock,
    usage: Zap,
    summaries: CheckCircle
};

const StatCard = ({ type, label, value }) => {
    const Icon = iconMap[type] || FileText;

    return (
        <div className="stat-card">
            <div className={`stat-card-icon ${type}`}>
                <Icon />
            </div>
            <div className="stat-card-label">{label}</div>
            <div className="stat-card-value">{value}</div>
        </div>
    );
};

export default StatCard;
