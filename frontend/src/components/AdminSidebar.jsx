import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Settings, LogOut, Brain, Menu, X } from 'lucide-react';
import { useState } from 'react';
import './AdminSidebar.css';

import { useAuth } from '../context/AuthContext';

const AdminSidebar = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleLogoutClick = () => {
        setShowLogoutConfirm(true);
    };

    const confirmLogout = () => {
        logout();
        navigate('/login');
        setShowLogoutConfirm(false);
    };

    const cancelLogout = () => {
        setShowLogoutConfirm(false);
    };

    const navItems = [
        { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
        { path: '/admin/settings', icon: Settings, label: 'Settings' }
    ];

    return (
        <>
            <button
                className="admin-sidebar-toggle"
                onClick={() => setIsMobileOpen(!isMobileOpen)}
            >
                {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <aside className={`admin-sidebar ${isMobileOpen ? 'open' : ''}`}>
                <div className="admin-sidebar-header">
                    <Brain className="admin-sidebar-logo-icon" />
                    <div className="admin-sidebar-brand">
                        <span className="admin-sidebar-title">SUMMARAI</span>
                        <span className="admin-sidebar-subtitle">Admin Panel</span>
                    </div>
                </div>

                <nav className="admin-sidebar-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                `admin-sidebar-link ${isActive ? 'active' : ''}`
                            }
                            onClick={() => setIsMobileOpen(false)}
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="admin-sidebar-footer">
                    <button className="admin-sidebar-logout" onClick={handleLogoutClick}>
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {isMobileOpen && (
                <div
                    className="admin-sidebar-overlay"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {showLogoutConfirm && (
                <div className="logout-confirm-overlay">
                    <div className="logout-confirm-box">
                        <h3 className="logout-confirm-title">Logout Confirmation</h3>
                        <p className="logout-confirm-text">Are you sure you want to logout?</p>
                        <div className="logout-confirm-actions">
                            <button className="logout-btn-cancel" onClick={cancelLogout}>Cancel</button>
                            <button className="logout-btn-confirm" onClick={confirmLogout}>Logout</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AdminSidebar;
