import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, Mail, Lock, User, AlertCircle, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './SignUp.css';

const SignUp = () => {
    const navigate = useNavigate();
    const { signup } = useAuth();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        // Basic validation
        if (!formData.fullName || !formData.email || !formData.password) {
            setError('Please fill in all fields');
            setIsLoading(false);
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setIsLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            setIsLoading(false);
            return;
        }

        // Call signup API
        const result = await signup(formData.fullName, formData.email, formData.password);
        setIsLoading(false);

        if (result.success) {
            setSuccess('Account created successfully! Redirecting to login...');
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } else {
            setError(result.error || 'Registration failed. Please try again.');
        }
    };

    return (
        <div className="signup-page">
            <div className="signup-container">
                <div className="signup-card">
                    <div className="signup-logo">
                        <Brain size={48} />
                    </div>
                    <h1 className="signup-title">Create Account</h1>
                    <p className="signup-subtitle">Join thousands of satisfied users</p>

                    {error && (
                        <div className="signup-error">
                            <AlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="signup-success">
                            <CheckCircle size={18} />
                            <span>{success}</span>
                        </div>
                    )}

                    <form className="signup-form" onSubmit={handleSubmit}>
                        <div className="signup-form-group">
                            <label className="signup-label">Full Name</label>
                            <div className="signup-input-wrapper">
                                <User className="signup-input-icon" size={18} />
                                <input
                                    type="text"
                                    name="fullName"
                                    className="signup-input"
                                    placeholder="John Doe"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div className="signup-form-group">
                            <label className="signup-label">Email</label>
                            <div className="signup-input-wrapper">
                                <Mail className="signup-input-icon" size={18} />
                                <input
                                    type="email"
                                    name="email"
                                    className="signup-input"
                                    placeholder="your@email.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div className="signup-form-group">
                            <label className="signup-label">Password</label>
                            <div className="signup-input-wrapper">
                                <Lock className="signup-input-icon" size={18} />
                                <input
                                    type="password"
                                    name="password"
                                    className="signup-input"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <div className="signup-form-group">
                            <label className="signup-label">Confirm Password</label>
                            <div className="signup-input-wrapper">
                                <Lock className="signup-input-icon" size={18} />
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    className="signup-input"
                                    placeholder="••••••••"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    disabled={isLoading}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="signup-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="signup-spinner" size={18} />
                                    Creating account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    <p className="signup-footer">
                        Already have an account?{' '}
                        <Link to="/login" className="signup-footer-link">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignUp;
