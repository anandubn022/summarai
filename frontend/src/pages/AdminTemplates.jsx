import { useState } from 'react';
import { Plus, Edit2, Trash2, FileText, MessageSquare, Check, Star } from 'lucide-react';
import { summaryTemplates, chatTemplates } from '../data/dummyData';
import AdminSidebar from '../components/AdminSidebar';
import './AdminTemplates.css';

const AdminTemplates = () => {
    const [activeTab, setActiveTab] = useState('summary');
    const [showModal, setShowModal] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState(null);

    const handleAddNew = () => {
        setEditingTemplate(null);
        setShowModal(true);
    };

    const handleEdit = (template) => {
        setEditingTemplate(template);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingTemplate(null);
    };

    const templates = activeTab === 'summary' ? summaryTemplates : chatTemplates;

    return (
        <div className="admin-page">
            <AdminSidebar />
            <main className="admin-content">
                <div className="admin-header">
                    <div>
                        <h1 className="admin-title">Templates</h1>
                        <p className="admin-subtitle">Manage summary and chat response templates</p>
                    </div>
                    <button className="admin-btn-primary" onClick={handleAddNew}>
                        <Plus size={18} />
                        Add Template
                    </button>
                </div>

                <div className="templates-tabs">
                    <button
                        className={`templates-tab ${activeTab === 'summary' ? 'active' : ''}`}
                        onClick={() => setActiveTab('summary')}
                    >
                        <FileText size={18} />
                        Summary Templates
                    </button>
                    <button
                        className={`templates-tab ${activeTab === 'chat' ? 'active' : ''}`}
                        onClick={() => setActiveTab('chat')}
                    >
                        <MessageSquare size={18} />
                        Chat Templates
                    </button>
                </div>

                <div className="templates-grid">
                    {templates.map((template) => (
                        <div key={template.id} className="template-card">
                            <div className="template-card-header">
                                <h3 className="template-card-title">
                                    {template.name}
                                    {template.isDefault && (
                                        <span className="template-default-badge">
                                            <Star size={12} />
                                            Default
                                        </span>
                                    )}
                                </h3>
                                <div className="template-card-actions">
                                    <button
                                        className="template-action-btn"
                                        onClick={() => handleEdit(template)}
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button className="template-action-btn delete">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                            <p className="template-card-description">{template.description}</p>
                            <div className="template-card-meta">
                                {activeTab === 'summary' ? (
                                    <>
                                        <span className="template-meta-tag">{template.length}</span>
                                        <span className="template-meta-tag">{template.style}</span>
                                    </>
                                ) : (
                                    <span className="template-meta-tag">{template.tone}</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Modal */}
                {showModal && (
                    <div className="template-modal-overlay" onClick={handleCloseModal}>
                        <div className="template-modal" onClick={(e) => e.stopPropagation()}>
                            <h2 className="template-modal-title">
                                {editingTemplate ? 'Edit Template' : 'Add New Template'}
                            </h2>
                            <form className="template-form">
                                <div className="template-form-group">
                                    <label className="template-form-label">Template Name</label>
                                    <input
                                        type="text"
                                        className="template-form-input"
                                        defaultValue={editingTemplate?.name || ''}
                                        placeholder="Enter template name"
                                    />
                                </div>
                                <div className="template-form-group">
                                    <label className="template-form-label">Description</label>
                                    <textarea
                                        className="template-form-textarea"
                                        defaultValue={editingTemplate?.description || ''}
                                        placeholder="Describe what this template is for..."
                                        rows={3}
                                    />
                                </div>
                                {activeTab === 'summary' ? (
                                    <div className="template-form-row">
                                        <div className="template-form-group">
                                            <label className="template-form-label">Length</label>
                                            <select
                                                className="template-form-select"
                                                defaultValue={editingTemplate?.length || 'medium'}
                                            >
                                                <option value="short">Short</option>
                                                <option value="medium">Medium</option>
                                                <option value="detailed">Detailed</option>
                                            </select>
                                        </div>
                                        <div className="template-form-group">
                                            <label className="template-form-label">Style</label>
                                            <select
                                                className="template-form-select"
                                                defaultValue={editingTemplate?.style || 'paragraph'}
                                            >
                                                <option value="paragraph">Paragraph</option>
                                                <option value="bullets">Bullet Points</option>
                                                <option value="outline">Outline</option>
                                            </select>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="template-form-group">
                                        <label className="template-form-label">Tone</label>
                                        <select
                                            className="template-form-select"
                                            defaultValue={editingTemplate?.tone || 'formal'}
                                        >
                                            <option value="formal">Formal</option>
                                            <option value="casual">Casual</option>
                                            <option value="technical">Technical</option>
                                            <option value="brief">Brief</option>
                                        </select>
                                    </div>
                                )}
                                <div className="template-form-group">
                                    <label className="template-form-checkbox">
                                        <input
                                            type="checkbox"
                                            defaultChecked={editingTemplate?.isDefault || false}
                                        />
                                        <span>Set as default template</span>
                                    </label>
                                </div>
                                <div className="template-form-actions">
                                    <button
                                        type="button"
                                        className="admin-btn-secondary"
                                        onClick={handleCloseModal}
                                    >
                                        Cancel
                                    </button>
                                    <button type="button" className="admin-btn-primary">
                                        <Check size={18} />
                                        {editingTemplate ? 'Save Changes' : 'Create Template'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminTemplates;
