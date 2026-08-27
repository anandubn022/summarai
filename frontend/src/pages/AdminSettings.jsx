import { useState, useEffect } from 'react';
import { Save, Check, Plus, X, Loader2, AlertCircle, Edit2, ChevronDown, ChevronUp, Info, Eye, EyeOff, Key, Cpu, Volume2 } from 'lucide-react';
import { getAdminSettings, saveAdminSettings, getErrorMessage } from '../api/api';
import AdminSidebar from '../components/AdminSidebar';
import './AdminSettings.css';

const AVAILABLE_MODELS = [
    {
        id: 'meta-llama/Meta-Llama-3.1-8B-Instruct',
        label: 'Llama 3 8B — Instruct',
        badge: 'Fast',
        badgeClass: 'badge-fast',
        description: 'Runs on HuggingFace infrastructure. Optimised for low-latency inference.',
    },
    {
        id: 'meta-llama/Llama-3.3-70B-Instruct',
        label: 'Llama 3.3 70B — Instruct',
        badge: 'Powerful',
        badgeClass: 'badge-powerful',
        description: 'Larger 70B parameter model for higher quality summaries and more nuanced Q&A responses.',
    },
];

const AdminSettings = () => {
    // Settings state - now arrays of objects {name, description}
    const [summaryLengths, setSummaryLengths] = useState([]);
    const [summaryStyles, setSummaryStyles] = useState([]);

    // AI Config state
    const [aiModel, setAiModel] = useState('meta-llama/Meta-Llama-3.1-8B-Instruct');
    const [hfApiKey, setHfApiKey] = useState('');           // What the admin TYPES (new key or empty if unchanged)
    const [hfApiKeyMasked, setHfApiKeyMasked] = useState(''); // Masked value from server for display
    const [hfApiKeyFull, setHfApiKeyFull] = useState('');   // Full key from server (admin-only)
    const [hfApiKeySet, setHfApiKeySet] = useState(false);   // Whether a key is already stored
    const [showApiKey, setShowApiKey] = useState(false);
    const [editingKey, setEditingKey] = useState(false);      // Whether admin opened the key input
    const [ttsVoice, setTtsVoice] = useState('male');        // TTS voice gender: 'male' | 'female'

    // Original values to track changes
    const [originalLengths, setOriginalLengths] = useState([]);
    const [originalStyles, setOriginalStyles] = useState([]);
    const [originalAiModel, setOriginalAiModel] = useState('');
    const [originalTtsVoice, setOriginalTtsVoice] = useState('male');

    // Input states for new options
    const [newLengthName, setNewLengthName] = useState('');
    const [newLengthDesc, setNewLengthDesc] = useState('');
    const [newStyleName, setNewStyleName] = useState('');
    const [newStyleDesc, setNewStyleDesc] = useState('');

    // Expanded states for editing
    const [expandedLengthIndex, setExpandedLengthIndex] = useState(null);
    const [expandedStyleIndex, setExpandedStyleIndex] = useState(null);

    // UI states
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState(null);
    const [saveError, setSaveError] = useState(null);
    const [showHelpModal, setShowHelpModal] = useState(false);

    // Check if there are unsaved changes
    const hasChanges =
        JSON.stringify(summaryLengths) !== JSON.stringify(originalLengths) ||
        JSON.stringify(summaryStyles) !== JSON.stringify(originalStyles) ||
        aiModel !== originalAiModel ||
        ttsVoice !== originalTtsVoice ||
        (editingKey && hfApiKey.trim() !== '');

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getAdminSettings();

            // Normalize data - ensure each item is an object with name and description
            const normalizeOptions = (options) => {
                return (options || []).map(opt => {
                    if (typeof opt === 'string') {
                        return { name: opt, description: '' };
                    }
                    return { name: opt.name || '', description: opt.description || '' };
                });
            };

            const lengths = normalizeOptions(data.summaryLengths);
            const styles = normalizeOptions(data.summaryStyles);

            setSummaryLengths(lengths);
            setSummaryStyles(styles);
            setOriginalLengths(JSON.parse(JSON.stringify(lengths)));
            setOriginalStyles(JSON.parse(JSON.stringify(styles)));

            // AI Config
            const model = data.aiModel || 'meta-llama/Meta-Llama-3.1-8B-Instruct';
            setAiModel(model);
            setOriginalAiModel(model);
            setHfApiKeyMasked(data.hfApiKey || '');
            setHfApiKeyFull(data.hfApiKeyFull || '');
            setHfApiKeySet(data.hfApiKeySet || false);
            setHfApiKey('');
            setEditingKey(false);
            setShowApiKey(false);
            // TTS Voice
            const voice = data.ttsVoice || 'male';
            setTtsVoice(voice);
            setOriginalTtsVoice(voice);
        } catch (err) {
            console.error('Error fetching settings:', err);
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    const handleAddLength = () => {
        if (newLengthName.trim() && !summaryLengths.some(l => l.name === newLengthName.trim())) {
            setSummaryLengths([...summaryLengths, {
                name: newLengthName.trim(),
                description: newLengthDesc.trim()
            }]);
            setNewLengthName('');
            setNewLengthDesc('');
            setSaved(false);
        }
    };

    const handleRemoveLength = (index) => {
        const newLengths = summaryLengths.filter((_, i) => i !== index);
        setSummaryLengths(newLengths);
        setSaved(false);
        if (expandedLengthIndex === index) setExpandedLengthIndex(null);
    };

    const handleUpdateLengthDesc = (index, description) => {
        const updated = [...summaryLengths];
        updated[index] = { ...updated[index], description };
        setSummaryLengths(updated);
        setSaved(false);
    };

    const handleAddStyle = () => {
        if (newStyleName.trim() && !summaryStyles.some(s => s.name === newStyleName.trim())) {
            setSummaryStyles([...summaryStyles, {
                name: newStyleName.trim(),
                description: newStyleDesc.trim()
            }]);
            setNewStyleName('');
            setNewStyleDesc('');
            setSaved(false);
        }
    };

    const handleRemoveStyle = (index) => {
        const newStyles = summaryStyles.filter((_, i) => i !== index);
        setSummaryStyles(newStyles);
        setSaved(false);
        if (expandedStyleIndex === index) setExpandedStyleIndex(null);
    };

    const handleUpdateStyleDesc = (index, description) => {
        const updated = [...summaryStyles];
        updated[index] = { ...updated[index], description };
        setSummaryStyles(updated);
        setSaved(false);
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setSaveError(null);

            const payload = {
                summaryLengths,
                summaryStyles,
                aiModel,
                ttsVoice,
                // Only send the key if admin typed a new one
                hfApiKey: editingKey ? hfApiKey.trim() : '',
            };

            const result = await saveAdminSettings(payload);

            // Update original values after successful save
            setOriginalLengths(JSON.parse(JSON.stringify(summaryLengths)));
            setOriginalStyles(JSON.parse(JSON.stringify(summaryStyles)));
            setOriginalAiModel(aiModel);

            // Refresh key info
            if (result.hfApiKey !== undefined) setHfApiKeyMasked(result.hfApiKey);
            if (result.hfApiKeyFull !== undefined) setHfApiKeyFull(result.hfApiKeyFull);
            if (result.hfApiKeySet !== undefined) setHfApiKeySet(result.hfApiKeySet);
            if (result.ttsVoice !== undefined) { setTtsVoice(result.ttsVoice); setOriginalTtsVoice(result.ttsVoice); }
            setHfApiKey('');
            setEditingKey(false);
            setShowApiKey(false);

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            console.error('Error saving settings:', err);
            setSaveError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="admin-page">
                <AdminSidebar />
                <main className="admin-content">
                    <div className="admin-loading">
                        <Loader2 className="admin-loading-spinner" size={48} />
                        <p>Loading settings...</p>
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
                        <h2>Failed to load settings</h2>
                        <p>{error}</p>
                        <button className="admin-btn-primary" onClick={fetchSettings}>
                            Try Again
                        </button>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="admin-page">
            <AdminSidebar />
            <main className="admin-content">
                <div className="admin-header">
                    <div className="admin-header-left">
                        <h1 className="admin-title">Settings</h1>
                        <p className="admin-subtitle">Manage AI model, API keys, and summary configuration options</p>
                        <button
                            className="admin-help-trigger"
                            onClick={() => setShowHelpModal(true)}
                            title="How to set up descriptions"
                        >
                            <Info size={20} />
                            <span>Setup Guide</span>
                        </button>
                    </div>
                    <button
                        className={`admin-btn-primary ${saved ? 'saved' : ''} ${!hasChanges && !saved ? 'disabled' : ''}`}
                        onClick={handleSave}
                        disabled={saving || (!hasChanges && !saved)}
                    >
                        {saving ? (
                            <>
                                <Loader2 className="btn-spinner" size={18} />
                                Saving...
                            </>
                        ) : saved ? (
                            <>
                                <Check size={18} />
                                Saved!
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Save Changes
                            </>
                        )}
                    </button>
                </div>

                {saveError && (
                    <div className="settings-error-banner">
                        <AlertCircle size={16} />
                        <span>{saveError}</span>
                        <button onClick={() => setSaveError(null)}>
                            <X size={14} />
                        </button>
                    </div>
                )}

                <div className="settings-sections">

                    {/* ── AI Configuration Section ── */}
                    <section className="settings-section ai-config-section">
                        <div className="settings-section-header">
                            <Cpu size={20} className="section-icon" />
                            <div>
                                <h2 className="settings-section-title">AI Configuration</h2>
                                <p className="settings-section-desc">
                                    Choose the AI model and enter your HuggingFace API key used for summaries and chat.
                                </p>
                            </div>
                        </div>

                        {/* Model Selector */}
                        <div className="ai-config-block">
                            <label className="settings-label">
                                <Cpu size={14} style={{ display: 'inline', marginRight: 6 }} />
                                Select Model
                            </label>
                            <div className="model-cards">
                                {AVAILABLE_MODELS.map((m) => (
                                    <button
                                        key={m.id}
                                        className={`model-card ${aiModel === m.id ? 'model-card-active' : ''}`}
                                        onClick={() => { setAiModel(m.id); setSaved(false); }}
                                        type="button"
                                    >
                                        <div className="model-card-top">
                                            <span className="model-card-label">{m.label}</span>
                                            <span className={`model-badge ${m.badgeClass}`}>{m.badge}</span>
                                        </div>
                                        <p className="model-card-desc">{m.description}</p>
                                        <div className={`model-card-radio ${aiModel === m.id ? 'radio-selected' : ''}`}>
                                            {aiModel === m.id && <span className="radio-dot" />}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* API Key Input */}
                        <div className="ai-config-block">
                            <label className="settings-label">
                                <Key size={14} style={{ display: 'inline', marginRight: 6 }} />
                                HuggingFace API Key
                            </label>

                            {!editingKey ? (
                                <div className="api-key-display">
                                    <div className="api-key-masked-row">
                                        {hfApiKeySet ? (
                                            <>
                                                <span className="api-key-status-dot dot-green" />
                                                <span className="api-key-masked-value">
                                                    {showApiKey ? hfApiKeyFull || hfApiKeyMasked : '••••••••••••••••••••••••'}
                                                </span>
                                                <button
                                                    className="api-key-icon-btn"
                                                    onClick={() => setShowApiKey(v => !v)}
                                                    title={showApiKey ? 'Hide key' : 'Show key'}
                                                    type="button"
                                                >
                                                    {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <span className="api-key-status-dot dot-red" />
                                                <span className="api-key-not-set">No API key configured</span>
                                            </>
                                        )}
                                    </div>
                                    <button
                                        className="api-key-change-btn"
                                        onClick={() => { setEditingKey(true); setHfApiKey(''); }}
                                        type="button"
                                    >
                                        <Key size={14} />
                                        {hfApiKeySet ? 'Change Key' : 'Set Key'}
                                    </button>
                                </div>
                            ) : (
                                <div className="api-key-input-group">
                                    <div className="api-key-input-row">
                                        <input
                                            type={showApiKey ? 'text' : 'password'}
                                            className="settings-input api-key-input"
                                            value={hfApiKey}
                                            onChange={(e) => setHfApiKey(e.target.value)}
                                            placeholder="hf_••••••••••••••••••••••••••••••••••••"
                                            autoFocus
                                        />
                                        <button
                                            className="api-key-icon-btn"
                                            onClick={() => setShowApiKey(v => !v)}
                                            title={showApiKey ? 'Hide' : 'Show'}
                                            type="button"
                                        >
                                            {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                        <button
                                            className="api-key-cancel-btn"
                                            onClick={() => { setEditingKey(false); setHfApiKey(''); }}
                                            title="Cancel"
                                            type="button"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                    <p className="api-key-hint">
                                        Enter your HuggingFace token (starts with <code>hf_</code>). It will be saved securely and never shown in full again.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* ── TTS Voice Gender Section ── */}
                    <section className="settings-section ai-config-section">
                        <div className="settings-section-header">
                            <Volume2 size={20} className="section-icon" />
                            <div>
                                <h2 className="settings-section-title">Text-to-Speech Voice</h2>
                                <p className="settings-section-desc">
                                    Choose the voice gender used when reading summaries aloud.
                                </p>
                            </div>
                        </div>
                        <div className="ai-config-block">
                            <label className="settings-label">
                                <Volume2 size={14} style={{ display: 'inline', marginRight: 6 }} />
                                Voice Gender
                            </label>
                            <div className="voice-toggle-row">
                                <button
                                    type="button"
                                    className={`voice-toggle-btn ${ttsVoice === 'male' ? 'active' : ''}`}
                                    onClick={() => { setTtsVoice('male'); setSaved(false); }}
                                >
                                    🎙️ Male
                                </button>
                                <button
                                    type="button"
                                    className={`voice-toggle-btn ${ttsVoice === 'female' ? 'active' : ''}`}
                                    onClick={() => { setTtsVoice('female'); setSaved(false); }}
                                >
                                    🎙️ Female
                                </button>
                            </div>
                            <p className="api-key-hint" style={{ marginTop: '0.6rem' }}>
                                Applied when users click the <strong>🔊 Listen</strong> button on the summary panel.
                            </p>
                        </div>
                    </section>

                    {/* Summary Lengths Section */}
                    <section className="settings-section">
                        <h2 className="settings-section-title">Summary Length Options</h2>
                        <p className="settings-section-desc">
                            Define length options with rules that will be passed to the AI for consistent output.
                        </p>

                        {/* Add new length */}
                        <div className="settings-add-form">
                            <div className="settings-add-row">
                                <input
                                    type="text"
                                    className="settings-input"
                                    value={newLengthName}
                                    onChange={(e) => setNewLengthName(e.target.value)}
                                    placeholder="Option name (e.g., Short, Medium, Long)"
                                />
                                <button
                                    className="settings-btn-add"
                                    onClick={handleAddLength}
                                    disabled={!newLengthName.trim()}
                                >
                                    <Plus size={20} />
                                </button>
                            </div>
                            <textarea
                                className="settings-textarea"
                                value={newLengthDesc}
                                onChange={(e) => setNewLengthDesc(e.target.value)}
                                placeholder="Description/Rule (e.g., Keep it brief with 3-5 key points...)"
                                rows={2}
                            />
                        </div>

                        {/* Existing lengths */}
                        <div className="settings-options-list">
                            {summaryLengths.length === 0 ? (
                                <p className="settings-empty-text">No length options configured</p>
                            ) : (
                                summaryLengths.map((length, index) => (
                                    <div key={index} className="settings-option-card">
                                        <div className="settings-option-header">
                                            <span className="settings-option-name">{length.name}</span>
                                            <div className="settings-option-actions">
                                                <button
                                                    className="settings-btn-icon"
                                                    onClick={() => setExpandedLengthIndex(
                                                        expandedLengthIndex === index ? null : index
                                                    )}
                                                    title="Edit description"
                                                >
                                                    {expandedLengthIndex === index ? (
                                                        <ChevronUp size={16} />
                                                    ) : (
                                                        <Edit2 size={16} />
                                                    )}
                                                </button>
                                                <button
                                                    className="settings-btn-icon danger"
                                                    onClick={() => handleRemoveLength(index)}
                                                    title="Remove option"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        </div>
                                        {length.description && expandedLengthIndex !== index && (
                                            <p className="settings-option-preview">
                                                {length.description.substring(0, 80)}
                                                {length.description.length > 80 ? '...' : ''}
                                            </p>
                                        )}
                                        {expandedLengthIndex === index && (
                                            <div className="settings-option-edit">
                                                <label className="settings-label">Description / AI Rule:</label>
                                                <textarea
                                                    className="settings-textarea"
                                                    value={length.description}
                                                    onChange={(e) => handleUpdateLengthDesc(index, e.target.value)}
                                                    placeholder="Enter formatting rules for this length option..."
                                                    rows={3}
                                                />
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    {/* Summary Styles Section */}
                    <section className="settings-section">
                        <h2 className="settings-section-title">Summary Style Options</h2>
                        <p className="settings-section-desc">
                            Define style options with formatting rules for consistent AI-generated summaries.
                        </p>

                        {/* Add new style */}
                        <div className="settings-add-form">
                            <div className="settings-add-row">
                                <input
                                    type="text"
                                    className="settings-input"
                                    value={newStyleName}
                                    onChange={(e) => setNewStyleName(e.target.value)}
                                    placeholder="Option name (e.g., Bullet Points, Paragraph)"
                                />
                                <button
                                    className="settings-btn-add"
                                    onClick={handleAddStyle}
                                    disabled={!newStyleName.trim()}
                                >
                                    <Plus size={20} />
                                </button>
                            </div>
                            <textarea
                                className="settings-textarea"
                                value={newStyleDesc}
                                onChange={(e) => setNewStyleDesc(e.target.value)}
                                placeholder="Description/Rule (e.g., Use bullet points with bold headers...)"
                                rows={2}
                            />
                        </div>

                        {/* Existing styles */}
                        <div className="settings-options-list">
                            {summaryStyles.length === 0 ? (
                                <p className="settings-empty-text">No style options configured</p>
                            ) : (
                                summaryStyles.map((style, index) => (
                                    <div key={index} className="settings-option-card">
                                        <div className="settings-option-header">
                                            <span className="settings-option-name">{style.name}</span>
                                            <div className="settings-option-actions">
                                                <button
                                                    className="settings-btn-icon"
                                                    onClick={() => setExpandedStyleIndex(
                                                        expandedStyleIndex === index ? null : index
                                                    )}
                                                    title="Edit description"
                                                >
                                                    {expandedStyleIndex === index ? (
                                                        <ChevronUp size={16} />
                                                    ) : (
                                                        <Edit2 size={16} />
                                                    )}
                                                </button>
                                                <button
                                                    className="settings-btn-icon danger"
                                                    onClick={() => handleRemoveStyle(index)}
                                                    title="Remove option"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        </div>
                                        {style.description && expandedStyleIndex !== index && (
                                            <p className="settings-option-preview">
                                                {style.description.substring(0, 80)}
                                                {style.description.length > 80 ? '...' : ''}
                                            </p>
                                        )}
                                        {expandedStyleIndex === index && (
                                            <div className="settings-option-edit">
                                                <label className="settings-label">Description / AI Rule:</label>
                                                <textarea
                                                    className="settings-textarea"
                                                    value={style.description}
                                                    onChange={(e) => handleUpdateStyleDesc(index, e.target.value)}
                                                    placeholder="Enter formatting rules for this style option..."
                                                    rows={3}
                                                />
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </div>

                {/* Help Modal */}
                {showHelpModal && (
                    <div className="settings-modal-overlay" onClick={() => setShowHelpModal(false)}>
                        <div className="settings-modal-content" onClick={e => e.stopPropagation()}>
                            <div className="settings-modal-header">
                                <div className="settings-modal-title">
                                    <Info className="info-icon" size={24} />
                                    <h2>Configuration Guide</h2>
                                </div>
                                <button className="settings-modal-close" onClick={() => setShowHelpModal(false)}>
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="settings-modal-body">
                                <section className="help-section">
                                    <h3>🤖 AI Configuration</h3>
                                    <p>Select the AI model and set your HuggingFace API key. The key is stored securely in the database and only the last 4 characters are shown after saving.</p>
                                </section>

                                <section className="help-section">
                                    <h3>🚀 How Rules Work</h3>
                                    <p>The descriptions you add to Length and Style options are passed directly to the AI as formatting instructions. This ensures every summary follows your specific requirements.</p>
                                </section>

                                <section className="help-section">
                                    <h3>📝 Best Practices</h3>
                                    <ul>
                                        <li><strong>Be Specific:</strong> Instead of "make it short", use "Provide 2-3 concise bullet points."</li>
                                        <li><strong>Define Structure:</strong> Use instructions like "Start with a bold headline" or "Use a numbered list."</li>
                                        <li><strong>Tone & Style:</strong> Specify if the output should be "Formal", "Professional", or "Casual."</li>
                                    </ul>
                                </section>

                                <section className="help-section">
                                    <h3>💡 Pro Examples</h3>
                                    <div className="example-grid">
                                        <div className="example-card">
                                            <span className="example-label">For Length:</span>
                                            <code>Keep it under 100 words. Focus only on the 'Action Items' found in the text.</code>
                                        </div>
                                        <div className="example-card">
                                            <span className="example-label">For Style:</span>
                                            <code>Use a 'Key Highlights' section with bold headers followed by brief explanations.</code>
                                        </div>
                                    </div>
                                </section>
                            </div>
                            <div className="settings-modal-footer">
                                <button className="admin-btn-primary" onClick={() => setShowHelpModal(false)}>
                                    Got it!
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminSettings;
