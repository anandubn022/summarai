import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardData } from '../api/api';
import StatCard from '../components/StatCard';
import FileTable from '../components/FileTable';
import './Dashboard.css';

const Dashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({
        totalFiles: 0,
        totalMessages: 0,
        usagePercentage: 0,
        summariesGenerated: 0
    });
    const [recentFiles, setRecentFiles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const data = await getDashboardData();
                setStats(data.stats);
                setRecentFiles(data.recentFiles);
            } catch (err) {
                console.error('Failed to load dashboard data:', err);
                setError('Failed to load dashboard data');
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (isLoading) {
        return (
            <div className="dashboard-page flex items-center justify-center">
                <Loader2 size={48} className="animate-spin text-primary-green" />
            </div>
        );
    }

    const handleFileClick = (file) => {
        // Redirect to chat page with basic file info
        // The implementation I added earlier in UploadMedia will handle the full fetch
        navigate('/upload', {
            state: {
                result: {
                    chat_id: file.id,
                    fileName: file.fileName,
                    transcript_id: file.id // Fallback if needed, though chat_id is primary
                }
            }
        });
    };

    return (
        <div className="dashboard-page">
            <div className="dashboard-content">
                <div className="dashboard-header">
                    <div>
                        <h1 className="dashboard-title">Dashboard</h1>
                        <p className="dashboard-subtitle">Welcome back, {user?.name || 'User'}!</p>
                    </div>
                    <div className="dashboard-actions">
                        <Link to="/upload">
                            <button className="dashboard-btn-upload">
                                <Plus size={18} />
                                New Upload
                            </button>
                        </Link>
                    </div>
                </div>

                <div className="dashboard-stats">
                    <StatCard
                        type="files"
                        label="Total Files"
                        value={stats.totalFiles}
                    />
                    <StatCard
                        type="hours"
                        label="Total Messages"
                        value={stats.totalMessages}
                    />
                    <StatCard
                        type="usage"
                        label="Usage This Month"
                        value={`${stats.usagePercentage}%`}
                    />
                    <StatCard
                        type="summaries"
                        label="Summaries Generated"
                        value={stats.summariesGenerated}
                    />
                </div>

                <FileTable files={recentFiles} onFileClick={handleFileClick} />
            </div>
        </div>
    );
};

export default Dashboard;
