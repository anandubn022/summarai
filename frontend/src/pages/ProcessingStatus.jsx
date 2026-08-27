import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { uploadMedia, uploadMediaUrl, getSummary } from '../api/api';
import './ProcessingStatus.css';

const ProcessingStatus = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const hasStartedRef = useRef(false); // Prevent duplicate calls
    const [steps, setSteps] = useState([]);
    const [error, setError] = useState('');
    const [isUrlMode, setIsUrlMode] = useState(false);

    useEffect(() => {
        // Prevent duplicate calls (React StrictMode calls useEffect twice in dev)
        if (hasStartedRef.current) return;
        hasStartedRef.current = true;

        const processMedia = async () => {
            const { file, url, preferences } = location.state || {};
            const processingUrl = !!url;
            setIsUrlMode(processingUrl);

            // Initial steps setup
            const initialSteps = processingUrl ? [
                { id: 1, label: "Downloading video", status: "processing" },
                { id: 2, label: "Extracting audio", status: "pending" },
                { id: 3, label: "Transcribing audio", status: "pending" },
                { id: 4, label: "Generating summary", status: "pending" }
            ] : [
                { id: 1, label: "Uploading file", status: "processing" },
                { id: 2, label: "Extracting audio", status: "pending" },
                { id: 3, label: "Transcribing audio", status: "pending" },
                { id: 4, label: "Generating summary", status: "pending" }
            ];
            setSteps(initialSteps);

            if (!file && !url) {
                setError('No file or URL provided');
                setTimeout(() => navigate('/upload'), 2000);
                return;
            }

            try {
                let uploadResult;
                const user = JSON.parse(localStorage.getItem('user'));
                const userId = user?.id;

                // 1. Initial Upload Call (returns chat_id immediately)
                if (processingUrl) {
                    uploadResult = await uploadMediaUrl(url, userId, preferences);
                } else {
                    uploadResult = await uploadMedia(file, userId, preferences);
                }

                const chatId = uploadResult.chat_id;
                if (!chatId) throw new Error("Failed to start processing: No chat ID received");

                // 2. Polling Logic
                const pollStatus = async () => {
                    try {
                        const response = await fetch(`http://localhost:5000/chat-status/${chatId}`, {
                            headers: { 'X-User-Id': userId?.toString() }
                        });
                        const data = await response.json();

                        if (data.error) throw new Error(data.error);

                        // Check for failed status FIRST (before setSteps) to properly catch the error
                        if (data.status === 'failed') {
                            const errorMsg = data.error_message || 'Processing failed. Please try again.';
                            throw new Error(errorMsg);
                        }

                        // Map Backend Status -> UI Steps
                        setSteps(prevSteps => {
                            const newSteps = [...prevSteps];
                            const status = data.status;

                            if (status === 'downloading' || status === 'uploading') {
                                newSteps[0].status = 'processing';
                            } else if (status === 'extracting') {
                                newSteps[0].status = 'complete';
                                newSteps[1].status = 'processing';
                            } else if (status === 'transcribing') {
                                newSteps[0].status = 'complete';
                                newSteps[1].status = 'complete';
                                newSteps[2].status = 'processing';
                            } else if (status === 'indexing') {
                                newSteps[0].status = 'complete';
                                newSteps[1].status = 'complete';
                                newSteps[2].status = 'complete';
                            } else if (status === 'summarizing') {
                                newSteps[0].status = 'complete';
                                newSteps[1].status = 'complete';
                                newSteps[2].status = 'complete';
                                newSteps[3].status = 'processing';
                            }
                            else if (status === 'completed') {
                                newSteps.forEach(s => s.status = 'complete');
                            }

                            return newSteps;
                        });

                        if (data.status === 'completed') {
                            // Processing finished!
                            await new Promise(r => setTimeout(r, 1000));

                            navigate('/upload', {
                                state: {
                                    result: {
                                        ...data,
                                        fileName: processingUrl ? (data.file_name || url) : file.name,
                                        fileSize: processingUrl ? (data.file_size || 0) : file.size,
                                        preferences: preferences
                                    }
                                },
                                replace: true
                            });
                            return; // Stop polling
                        }

                        // Continue polling
                        setTimeout(pollStatus, 2000);

                    } catch (err) {
                        console.error('Polling error:', err);
                        setError(err.message || 'Processing failed. Please try again.');
                        setTimeout(() => navigate('/upload', { state: { error: err.message }, replace: true }), 3000);
                    }
                };

                // Start polling
                pollStatus();

            } catch (err) {
                console.error('Processing error:', err);
                const errorMsg = err.response?.data?.error || err.message || 'Processing failed. Please try again.';
                setError(errorMsg);
                setTimeout(() => navigate('/upload', { state: { error: errorMsg }, replace: true }), 3000);
            }
        };

        processMedia();
    }, [navigate, location.state]);

    const renderStepIcon = (status) => {
        switch (status) {
            case 'complete':
                return (
                    <div className="processing-step-icon complete">
                        <CheckCircle size={24} />
                    </div>
                );
            case 'processing':
                return <div className="processing-step-icon processing" />;
            case 'pending':
            default:
                return <div className="processing-step-icon pending" />;
        }
    };

    return (
        <div className="processing-page">
            <div className="processing-content">
                <div className="processing-spinner" />
                <h1 className="processing-title">Processing Your Media</h1>
                <p className="processing-subtitle">
                    {error ? error : 'This usually takes 2-5 minutes...'}
                </p>

                <div className="processing-steps">
                    {steps.map((step) => (
                        <div key={step.id} className={`processing-step ${step.status}`}>
                            {renderStepIcon(step.status)}
                            <span className="processing-step-label">{step.label}</span>
                        </div>
                    ))}
                </div>

                {error && (
                    <p className="processing-error">
                        Redirecting back to upload page...
                    </p>
                )}
            </div>
        </div>
    );
};

export default ProcessingStatus;
