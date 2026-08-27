import { useState, useEffect } from 'react';
import { Users, FileText, Clock, Activity, TrendingUp, Loader2, AlertCircle, ToggleLeft, ToggleRight } from 'lucide-react';
import { getAdminDashboardStats, getAdminUsers, toggleUserStatus, getErrorMessage } from '../api/api';
import AdminSidebar from '../components/AdminSidebar';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [togglingUserId, setTogglingUserId] = useState(null);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch both stats and users in parallel
            const [statsData, usersData] = await Promise.all([
                getAdminDashboardStats(),
                getAdminUsers()
            ]);

            setStats(statsData);
            setUsers(usersData.users || []);
        } catch (err) {
            console.error('Error fetching admin dashboard data:', err);
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleToggleUserStatus = async (userId) => {
        try {
            setTogglingUserId(userId);
            const response = await toggleUserStatus(userId);

            // Update the local users list with the new status
            setUsers(prevUsers =>
                prevUsers.map(user =>
                    user.id === userId
                        ? { ...user, is_active: response.user.is_active }
                        : user
                )
            );
        } catch (err) {
            console.error('Error toggling user status:', err);
            alert(getErrorMessage(err));
        } finally {
            setTogglingUserId(null);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Never';
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffHours < 48) return 'Yesterday';
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const getStatsConfig = () => {
        if (!stats) return [];
        return [
            { icon: Users, label: 'Total Users', value: (stats.totalUsers || 0).toLocaleString(), color: 'blue' },
            { icon: FileText, label: 'Total Files', value: (stats.totalFiles || 0).toLocaleString(), color: 'green' },
            { icon: Clock, label: 'Hours Processed', value: (stats.totalHours || 0).toLocaleString(), color: 'orange' },
            { icon: Activity, label: 'Active Users', value: (stats.activeUsers || 0).toLocaleString(), color: 'purple' }
        ];
    };

    if (loading) {
        return (
            <div className="admin-page">
                <AdminSidebar />
                <main className="admin-content">
                    <div className="admin-loading">
                        <Loader2 className="admin-loading-spinner" size={48} />
                        <p>Loading dashboard data...</p>
                    </div>
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-page">
                <AdminSidebar />
                <main className="admin-content">
                    <div className="admin-error">
                        <AlertCircle size={48} />
                        <h2>Failed to load dashboard</h2>
                        <p>{error}</p>
                        <button className="admin-btn-primary" onClick={fetchDashboardData}>
                            Try Again
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    const statsConfig = getStatsConfig();

    return (
        <div className="admin-page">
            <AdminSidebar />
            <main className="admin-content">
                <div className="admin-header">
                    <div>
                        <h1 className="admin-title">Admin Dashboard</h1>
                        <p className="admin-subtitle">Monitor user activity and platform metrics</p>
                    </div>
                    <div className="admin-header-stats">
                        <div className="admin-growth-badge">
                            <TrendingUp size={16} />
                            <span>+{stats?.growthRate || 0}% this month</span>
                        </div>
                    </div>
                </div>

                <div className="admin-stats-grid">
                    {statsConfig.map((stat, index) => (
                        <div key={index} className="admin-stat-card">
                            <div className={`admin-stat-icon ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                            <div className="admin-stat-content">
                                <span className="admin-stat-label">{stat.label}</span>
                                <span className="admin-stat-value">{stat.value}</span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="admin-section">
                    <div className="admin-section-header">
                        <h2 className="admin-section-title">User Management</h2>
                        <span className="admin-section-badge">{users.length} users</span>
                    </div>

                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Files</th>
                                    <th>Hours</th>
                                    <th>Last Active</th>
                                    <th>Activity</th>
                                    <th>Account Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="admin-table-empty">
                                            No users found
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user) => {
                                        const isActive = user.is_active !== false;
                                        const isToggling = togglingUserId === user.id;

                                        return (
                                            <tr key={user.id} className={!isActive ? 'user-deactivated' : ''}>
                                                <td>
                                                    <div className="admin-user-cell">
                                                        <div className={`admin-user-avatar ${!isActive ? 'deactivated' : ''}`}>
                                                            {(user.name || user.email || '?').charAt(0).toUpperCase()}
                                                        </div>
                                                        <div className="admin-user-info">
                                                            <span className="admin-user-name">{user.name || 'Unknown'}</span>
                                                            <span className="admin-user-email">{user.email}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>{user.filesProcessed || 0}</td>
                                                <td>{user.hoursProcessed || 0}h</td>
                                                <td>{formatDate(user.lastActive)}</td>
                                                <td>
                                                    <span className={`admin-status-badge ${user.status || 'inactive'}`}>
                                                        {user.status || 'inactive'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button
                                                        className={`admin-toggle-btn ${isActive ? 'active' : 'inactive'}`}
                                                        onClick={() => handleToggleUserStatus(user.id)}
                                                        disabled={isToggling}
                                                        title={isActive ? 'Click to deactivate user' : 'Click to activate user'}
                                                    >
                                                        {isToggling ? (
                                                            <Loader2 className="toggle-spinner" size={18} />
                                                        ) : isActive ? (
                                                            <ToggleRight size={24} />
                                                        ) : (
                                                            <ToggleLeft size={24} />
                                                        )}
                                                        <span className="toggle-label">
                                                            {isActive ? 'Active' : 'Deactivated'}
                                                        </span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
