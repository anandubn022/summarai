import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Brain, Menu, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { isAuthenticated, logout } = useAuth();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    // Check if current page is a dark background page
    const isDarkPage = ['/', '/signup', '/login', '/processing'].includes(location.pathname);

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const handleLogoutConfirm = () => {
        // Clear all stored data
        logout();
        sessionStorage.removeItem('uploadResult');
        setShowLogoutModal(false);
        // Navigate to login page
        navigate('/login');
    };

    const handleLogoutCancel = () => {
        setShowLogoutModal(false);
    };

    return (
        <>
            <nav className="navbar">
                <Link to="/" className="navbar-logo">
                    <Brain className="navbar-logo-icon" />
                    <span className="navbar-logo-text">SUMMARAI</span>
                </Link>

                <div className="navbar-menu">
                    <Link to="/features" className={`navbar-link ${location.pathname === '/features' ? 'active' : ''}`}>Features</Link>
                    <Link to="/how-it-works" className={`navbar-link ${location.pathname === '/how-it-works' ? 'active' : ''}`}>How it Works</Link>
                    <Link to="/dashboard" className={`navbar-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>Dashboard</Link>
                    <Link to="/upload" className={`navbar-link ${location.pathname === '/upload' ? 'active' : ''}`}>Chat/Upload</Link>
                    <Link to="/about" className={`navbar-link ${location.pathname === '/about' ? 'active' : ''}`}>About</Link>
                </div>

                <div className="navbar-actions">
                    {!isAuthenticated ? (
                        <>
                            <Link to="/login">
                                <button className="navbar-btn-login">Login</button>
                            </Link>
                            <Link to="/signup">
                                <button className="navbar-btn-signup">Sign Up</button>
                            </Link>
                        </>
                    ) : (
                        <button className="navbar-btn-logout" onClick={handleLogoutClick}>
                            <LogOut size={18} />
                            Logout
                        </button>
                    )}
                </div>

                <button className="navbar-mobile-toggle">
                    <Menu size={24} />
                </button>
            </nav>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="logout-modal-overlay" onClick={handleLogoutCancel}>
                    <div className="logout-modal" onClick={(e) => e.stopPropagation()}>
                        <button className="logout-modal-close" onClick={handleLogoutCancel}>
                            <X size={20} />
                        </button>
                        <div className="logout-modal-icon">
                            <LogOut size={32} />
                        </div>
                        <h3 className="logout-modal-title">Confirm Logout</h3>
                        <p className="logout-modal-message">
                            Are you sure you want to logout? You will need to login again to access your account.
                        </p>
                        <div className="logout-modal-actions">
                            <button className="logout-modal-btn cancel" onClick={handleLogoutCancel}>
                                Cancel
                            </button>
                            <button className="logout-modal-btn confirm" onClick={handleLogoutConfirm}>
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Navbar;
