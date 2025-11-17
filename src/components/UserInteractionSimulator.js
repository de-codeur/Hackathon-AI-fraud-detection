import React, { useState, useEffect } from 'react';
import TransactionSimulator from '../services/transactionSimulator';
import TrustScoreAPI from '../services/trustScoreAPI';
import LSTMBehavioralAPI from '../services/lstmBehavioralAPI';
import AdaptiveFrictionAPI from '../services/adaptiveFrictionAPI';
import FeedbackAnalyticsService from '../services/feedbackAnalyticsService';

const UserInteractionSimulator = () => {
    const [currentTransaction, setCurrentTransaction] = useState(null);
    const [transactionStatus, setTransactionStatus] = useState('pending'); // pending, approved, blocked, verification_required
    const [userNotification, setUserNotification] = useState(null);
    const [verificationStep, setVerificationStep] = useState(null);
    const [userFeedback, setUserFeedback] = useState(null);
    const [transactionHistory, setTransactionHistory] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const [error, setError] = useState(null);

    // Generate a new transaction for user interaction
    const generateNewTransaction = (skipErrorCheck = false) => {
        if (!skipErrorCheck) {
            setError(null);
        }

        // Check if TransactionSimulator is properly initialized
        if (!TransactionSimulator.users || TransactionSimulator.users.size === 0) {
            console.error('TransactionSimulator not initialized');
            if (!skipErrorCheck) {
                setError('TransactionSimulator not initialized. Please refresh the page.');
            }
            return;
        }

        const userIds = Array.from(TransactionSimulator.users.keys());
        if (userIds.length === 0) {
            console.error('No users available in TransactionSimulator');
            if (!skipErrorCheck) {
                setError('No users available in TransactionSimulator. Please refresh the page.');
            }
            return;
        }

        const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];

        // Generate transaction with higher chance of fraud for demo purposes
        const fraudTypes = ['NORMAL', 'VELOCITY_FRAUD', 'ACCOUNT_TAKEOVER', 'MONEY_LAUNDERING', 'SYNTHETIC_IDENTITY'];
        const fraudType = fraudTypes[Math.floor(Math.random() * fraudTypes.length)];

        const transaction = TransactionSimulator.generateTransaction(randomUserId, fraudType === 'NORMAL' ? null : fraudType);

        if (transaction) {
            setCurrentTransaction(transaction);
            setTransactionStatus('pending');
            setUserNotification(null);
            setVerificationStep(null);
            setUserFeedback(null);
            setShowExplanation(false);
            if (!skipErrorCheck) {
                setIsInitialized(true);
            }
            processTransaction(transaction);
        } else {
            if (!skipErrorCheck) {
                setError('Failed to generate transaction. Please try again.');
            }
        }
    };

    // Process transaction through AI models
    const processTransaction = async (transaction) => {
        setIsProcessing(true);

        try {
            // Get AI analysis
            const trustScoreResult = await TrustScoreAPI.scoreTransaction({
                transactionAmount: transaction.amount,
                transactionFrequency: transaction.transactionFrequency,
                accountAge: transaction.accountAge,
                deviceTrust: transaction.deviceTrust,
                locationConsistency: transaction.locationConsistency,
                behavioralPattern: transaction.behavioralPattern,
                networkReputation: transaction.networkReputation
            });

            // Get behavioral analysis
            const behavioralSequence = generateBehavioralSequence(transaction);
            const lstmResult = LSTMBehavioralAPI.analyzeBehavioralSequence(transaction.userId, behavioralSequence);

            // Get friction analysis
            const frictionResult = await AdaptiveFrictionAPI.generateFrictionFlow(
                transaction.userId,
                trustScoreResult.riskLevel,
                transaction
            );

            // Determine transaction status based on AI results
            let status = 'approved';
            let notification = null;
            let verification = null;

            if (trustScoreResult.riskLevel === 'CRITICAL' || trustScoreResult.riskLevel === 'HIGH') {
                if (frictionResult.frictionLevel === 'high') {
                    status = 'blocked';
                    notification = {
                        type: 'blocked',
                        title: 'Transaction Blocked',
                        message: 'We blocked this transaction to protect you.',
                        reason: getBlockReason(transaction, trustScoreResult, lstmResult),
                        icon: '🚫',
                        color: '#ff4444'
                    };
                } else {
                    status = 'verification_required';
                    notification = {
                        type: 'verification',
                        title: 'Additional Verification Required',
                        message: 'Your transaction looks unusual — please confirm with an OTP.',
                        reason: getVerificationReason(transaction, trustScoreResult, lstmResult),
                        icon: '🔐',
                        color: '#ffaa00'
                    };
                    verification = {
                        method: 'OTP',
                        steps: frictionResult.prompts,
                        estimatedTime: frictionResult.estimatedDelay
                    };
                }
            } else if (trustScoreResult.riskLevel === 'MEDIUM') {
                status = 'verification_required';
                notification = {
                    type: 'verification',
                    title: 'Quick Verification',
                    message: 'Please confirm this transaction with SMS.',
                    reason: getVerificationReason(transaction, trustScoreResult, lstmResult),
                    icon: '📱',
                    color: '#ffaa00'
                };
                verification = {
                    method: 'SMS',
                    steps: frictionResult.prompts,
                    estimatedTime: frictionResult.estimatedDelay
                };
            } else {
                status = 'approved';
                notification = {
                    type: 'approved',
                    title: 'Transaction Approved',
                    message: 'Your transaction has been processed successfully.',
                    reason: 'Low risk transaction',
                    icon: '✅',
                    color: '#00ff00'
                };
            }

            setTransactionStatus(status);
            setUserNotification(notification);
            setVerificationStep(verification);

            // Add to transaction history
            const transactionRecord = {
                id: transaction.id,
                timestamp: new Date().toISOString(),
                amount: transaction.amount,
                merchant: transaction.merchant,
                status: status,
                trustScore: trustScoreResult.trustScore,
                riskLevel: trustScoreResult.riskLevel,
                reason: notification.reason,
                userFeedback: null
            };

            setTransactionHistory(prev => [transactionRecord, ...prev.slice(0, 9)]);

        } catch (error) {
            console.error('Error processing transaction:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    const generateBehavioralSequence = (transaction) => {
        // Check if TransactionSimulator is properly initialized
        if (!TransactionSimulator.users) {
            console.error('TransactionSimulator.users not available');
            return [];
        }

        const user = TransactionSimulator.users.get(transaction.userId);
        if (!user) {
            console.error('User not found:', transaction.userId);
            return [];
        }

        const sequence = [];
        const session = user.currentSession;

        if (!session) {
            console.error('User session not available');
            return [];
        }

        for (let i = 0; i < 10; i++) {
            sequence.push({
                loginTime: new Date(session.loginTime).getHours(),
                transactionAmount: transaction.amount,
                deviceTrust: session.deviceTrust || 0.5,
                locationDistance: transaction.isForeign ? 1000 : 10,
                sessionDuration: (new Date() - new Date(session.loginTime)) / (1000 * 60),
                clickPattern: session.clickPattern?.avgClickSpeed || 200,
                scrollBehavior: session.scrollBehavior?.scrollSpeed || 50,
                typingPattern: session.typingPattern?.avgKeystrokeSpeed || 150
            });
        }

        return sequence;
    };

    const getBlockReason = (transaction, trustScoreResult, lstmResult) => {
        const reasons = [];

        if (transaction.fraudType !== 'NORMAL') {
            reasons.push(`Detected ${transaction.fraudType.replace('_', ' ').toLowerCase()} pattern`);
        }

        if (transaction.isForeign && transaction.locationConsistency < 0.5) {
            reasons.push('Transaction from unusual location');
        }

        if (transaction.amount > 10000) {
            reasons.push('High-value transaction from new device');
        }

        if (lstmResult.isDriftDetected) {
            reasons.push('Unusual spending pattern detected');
        }

        if (transaction.accountAge < 30) {
            reasons.push('New account with suspicious activity');
        }

        return reasons.length > 0 ? reasons.join(', ') : 'High risk transaction detected';
    };

    const getVerificationReason = (transaction, trustScoreResult, lstmResult) => {
        const reasons = [];

        if (transaction.isForeign) {
            reasons.push('Foreign transaction');
        }

        if (transaction.amount > 5000) {
            reasons.push('High-value transaction');
        }

        if (transaction.deviceTrust < 0.7) {
            reasons.push('Transaction from new device');
        }

        if (lstmResult.isDriftDetected) {
            reasons.push('Unusual spending pattern');
        }

        return reasons.length > 0 ? reasons.join(', ') : 'Additional verification required';
    };

    // Handle user actions
    const handleUserAction = (action) => {
        if (action === 'approve') {
            setTransactionStatus('approved');
            setUserNotification({
                type: 'approved',
                title: 'Transaction Approved',
                message: 'Your transaction has been processed successfully.',
                reason: 'User confirmed transaction',
                icon: '✅',
                color: '#00ff00'
            });
        } else if (action === 'block') {
            setTransactionStatus('blocked');
            setUserNotification({
                type: 'blocked',
                title: 'Transaction Blocked',
                message: 'We blocked this transaction to protect you.',
                reason: 'User declined transaction',
                icon: '🚫',
                color: '#ff4444'
            });
        }
    };

    // Handle user feedback
    const handleFeedback = (feedback) => {
        setUserFeedback(feedback);

        // Update transaction history with feedback
        setTransactionHistory(prev =>
            prev.map(record =>
                record.id === currentTransaction.id
                    ? { ...record, userFeedback: feedback }
                    : record
            )
        );

        // Record feedback in analytics service
        if (currentTransaction) {
            const feedbackRecord = FeedbackAnalyticsService.recordFeedback(
                currentTransaction.id,
                feedback,
                {
                    amount: currentTransaction.amount,
                    merchant: currentTransaction.merchant,
                    fraudType: currentTransaction.fraudType,
                    riskLevel: transactionStatus === 'blocked' ? 'HIGH' : 'LOW',
                    trustScore: currentTransaction.trustScore || 0.5
                },
                transactionStatus
            );

            console.log('Feedback recorded:', feedbackRecord);
        }
    };

    const getRiskColor = (riskLevel) => {
        switch (riskLevel) {
            case 'LOW': return '#00ff00';
            case 'MEDIUM': return '#ffaa00';
            case 'HIGH': return '#ff6600';
            case 'CRITICAL': return '#ff0000';
            default: return '#666';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'approved': return '✅';
            case 'blocked': return '🚫';
            case 'verification_required': return '🔐';
            case 'pending': return '⏳';
            default: return '❓';
        }
    };

    useEffect(() => {
        // Debug: Check TransactionSimulator status
        console.log('TransactionSimulator status:', {
            users: TransactionSimulator.users,
            usersSize: TransactionSimulator.users?.size,
            hasUsers: TransactionSimulator.users && TransactionSimulator.users.size > 0
        });

        // Check if TransactionSimulator is ready
        if (TransactionSimulator.users && TransactionSimulator.users.size > 0) {
            setIsInitialized(true);
            generateNewTransaction(true); // Skip error check during initialization
        } else {
            // Wait a bit for TransactionSimulator to initialize, then try again
            const timer = setTimeout(() => {
                if (TransactionSimulator.users && TransactionSimulator.users.size > 0) {
                    setIsInitialized(true);
                    generateNewTransaction(true); // Skip error check during initialization
                } else {
                    setError('TransactionSimulator failed to initialize. Please refresh the page.');
                }
            }, 500);

            return () => clearTimeout(timer);
        }
    }, []);

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
                User Interaction Simulator
            </h2>
            <p style={{ color: '#666', marginBottom: '2rem', fontSize: '1rem' }}>
                Experience how customers interact with AI-powered fraud detection. See real-time notifications,
                verification flows, and provide feedback to improve the system.
            </p>

            {/* Error Display */}
            {error && (
                <div style={{
                    backgroundColor: '#f8d7da',
                    color: '#721c24',
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    border: '1px solid #f5c6cb'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>⚠️</span>
                        <div>
                            <strong>Error:</strong> {error}
                        </div>
                    </div>
                </div>
            )}

            {/* Loading State */}
            {!isInitialized && !error && (
                <div style={{
                    backgroundColor: '#d1ecf1',
                    color: '#0c5460',
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    border: '1px solid #bee5eb',
                    textAlign: 'center'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>🔄</span>
                        <div>
                            <strong>Initializing...</strong> Setting up transaction simulator
                        </div>
                    </div>
                </div>
            )}

            {/* Debug Information */}
            {process.env.NODE_ENV === 'development' && (
                <div style={{
                    backgroundColor: '#f8f9fa',
                    padding: '1rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    border: '1px solid #dee2e6',
                    fontSize: '0.8rem'
                }}>
                    <strong>Debug Info:</strong><br />
                    TransactionSimulator.users: {TransactionSimulator.users ? 'Initialized' : 'Not initialized'}<br />
                    Users count: {TransactionSimulator.users?.size || 0}<br />
                    Is initialized: {isInitialized ? 'Yes' : 'No'}<br />
                    Error: {error || 'None'}
                </div>
            )}

            {/* Current Transaction */}
            {currentTransaction && (
                <div style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '12px',
                    marginBottom: '2rem',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    border: '2px solid #e9ecef'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0, color: '#333' }}>Current Transaction</h3>
                        <button
                            onClick={generateNewTransaction}
                            disabled={isProcessing}
                            style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: '#00d4ff',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: isProcessing ? 'not-allowed' : 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: 'bold',
                                opacity: isProcessing ? 0.5 : 1
                            }}
                        >
                            {isProcessing ? 'Processing...' : 'New Transaction'}
                        </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div>
                            <strong>Amount:</strong> ${currentTransaction.amount.toLocaleString()}
                        </div>
                        <div>
                            <strong>Merchant:</strong> {currentTransaction.merchant}
                        </div>
                        <div>
                            <strong>User:</strong> {currentTransaction.userName}
                        </div>
                        <div>
                            <strong>Location:</strong> {currentTransaction.location}
                        </div>
                        <div>
                            <strong>Device:</strong> {currentTransaction.deviceTrust > 0.8 ? 'Trusted' : 'New Device'}
                        </div>
                        <div>
                            <strong>Fraud Type:</strong>
                            <span style={{
                                color: currentTransaction.fraudType !== 'NORMAL' ? '#ff4444' : '#00ff00',
                                fontWeight: 'bold'
                            }}>
                                {currentTransaction.fraudType}
                            </span>
                        </div>
                    </div>

                    {/* AI Processing Status */}
                    {isProcessing && (
                        <div style={{
                            padding: '1rem',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '8px',
                            textAlign: 'center',
                            marginBottom: '1rem'
                        }}>
                            <div style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>🤖 AI Analyzing Transaction...</div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>
                                Running Trust Score, Behavioral Analysis, and Risk Assessment
                            </div>
                        </div>
                    )}

                    {/* User Notification */}
                    {userNotification && (
                        <div style={{
                            padding: '1.5rem',
                            backgroundColor: userNotification.color + '20',
                            border: `2px solid ${userNotification.color}`,
                            borderRadius: '8px',
                            marginBottom: '1rem'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                                <span style={{ fontSize: '2rem', marginRight: '1rem' }}>{userNotification.icon}</span>
                                <div>
                                    <h4 style={{ margin: 0, color: userNotification.color, fontSize: '1.2rem' }}>
                                        {userNotification.title}
                                    </h4>
                                    <p style={{ margin: '0.5rem 0 0 0', fontSize: '1rem' }}>
                                        {userNotification.message}
                                    </p>
                                </div>
                            </div>

                            <div style={{
                                padding: '1rem',
                                backgroundColor: 'white',
                                borderRadius: '6px',
                                border: '1px solid #dee2e6'
                            }}>
                                <strong>Why we flagged this:</strong> {userNotification.reason}
                            </div>

                            {/* Verification Steps */}
                            {verificationStep && transactionStatus === 'verification_required' && (
                                <div style={{ marginTop: '1rem' }}>
                                    <h5 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>Verification Required:</h5>
                                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                        {verificationStep.steps.map((step, index) => (
                                            <span key={index} style={{
                                                padding: '0.5rem 1rem',
                                                backgroundColor: '#ffaa00',
                                                color: 'white',
                                                borderRadius: '4px',
                                                fontSize: '0.9rem',
                                                fontWeight: 'bold'
                                            }}>
                                                {step}
                                            </span>
                                        ))}
                                    </div>
                                    <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
                                        Estimated time: {verificationStep.estimatedTime} seconds
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* User Actions */}
                    {transactionStatus === 'verification_required' && (
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                            <button
                                onClick={() => handleUserAction('approve')}
                                style={{
                                    padding: '0.75rem 1.5rem',
                                    backgroundColor: '#28a745',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 'bold'
                                }}
                            >
                                ✅ Approve Transaction
                            </button>
                            <button
                                onClick={() => handleUserAction('block')}
                                style={{
                                    padding: '0.75rem 1.5rem',
                                    backgroundColor: '#dc3545',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 'bold'
                                }}
                            >
                                🚫 Block Transaction
                            </button>
                        </div>
                    )}

                    {/* Feedback Collection */}
                    {transactionStatus === 'blocked' && !userFeedback && (
                        <div style={{
                            padding: '1.5rem',
                            backgroundColor: '#fff3cd',
                            border: '1px solid #ffeaa7',
                            borderRadius: '8px',
                            marginBottom: '1rem'
                        }}>
                            <h5 style={{ margin: '0 0 1rem 0', color: '#856404' }}>Was this block correct?</h5>
                            <p style={{ margin: '0 0 1rem 0', fontSize: '0.9rem', color: '#856404' }}>
                                Help us improve by providing feedback on this decision.
                            </p>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    onClick={() => handleFeedback('correct_block')}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        backgroundColor: '#28a745',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem'
                                    }}
                                >
                                    ✅ Yes, this was fraud
                                </button>
                                <button
                                    onClick={() => handleFeedback('false_positive')}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        backgroundColor: '#ffc107',
                                        color: '#333',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem'
                                    }}
                                >
                                    ❌ No, this was legitimate
                                </button>
                                <button
                                    onClick={() => handleFeedback('unsure')}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        backgroundColor: '#6c757d',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem'
                                    }}
                                >
                                    ❓ Not sure
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Feedback Confirmation */}
                    {userFeedback && (
                        <div style={{
                            padding: '1rem',
                            backgroundColor: '#d4edda',
                            border: '1px solid #c3e6cb',
                            borderRadius: '6px',
                            marginBottom: '1rem'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <span style={{ fontSize: '1.2rem', marginRight: '0.5rem' }}>✅</span>
                                <span style={{ color: '#155724', fontWeight: 'bold' }}>
                                    Thank you for your feedback! This helps improve our AI system.
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Transaction History */}
            <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <h3 style={{ marginTop: 0, color: '#333' }}>Recent Transactions</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa' }}>
                                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Time</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Amount</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Merchant</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Status</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Trust Score</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Reason</th>
                                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Feedback</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactionHistory.map((record, index) => (
                                <tr key={record.id} style={{ borderBottom: '1px solid #dee2e6' }}>
                                    <td style={{ padding: '0.75rem' }}>
                                        {new Date(record.timestamp).toLocaleTimeString()}
                                    </td>
                                    <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>
                                        ${record.amount.toLocaleString()}
                                    </td>
                                    <td style={{ padding: '0.75rem' }}>
                                        {record.merchant}
                                    </td>
                                    <td style={{ padding: '0.75rem' }}>
                                        <span style={{
                                            color: getRiskColor(record.riskLevel),
                                            fontWeight: 'bold',
                                            fontSize: '0.8rem'
                                        }}>
                                            {getStatusIcon(record.status)} {record.status.replace('_', ' ').toUpperCase()}
                                        </span>
                                    </td>
                                    <td style={{ padding: '0.75rem' }}>
                                        <span style={{
                                            color: getRiskColor(record.riskLevel),
                                            fontWeight: 'bold'
                                        }}>
                                            {(record.trustScore * 100).toFixed(1)}%
                                        </span>
                                    </td>
                                    <td style={{ padding: '0.75rem', fontSize: '0.8rem' }}>
                                        {record.reason}
                                    </td>
                                    <td style={{ padding: '0.75rem' }}>
                                        {record.userFeedback ? (
                                            <span style={{
                                                color: record.userFeedback === 'correct_block' ? '#28a745' :
                                                    record.userFeedback === 'false_positive' ? '#ffc107' : '#6c757d',
                                                fontWeight: 'bold',
                                                fontSize: '0.8rem'
                                            }}>
                                                {record.userFeedback === 'correct_block' ? '✅ Correct' :
                                                    record.userFeedback === 'false_positive' ? '❌ False Positive' : '❓ Unsure'}
                                            </span>
                                        ) : (
                                            <span style={{ color: '#666', fontSize: '0.8rem' }}>No feedback</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Explanation Panel */}
            <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                marginTop: '2rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <h3 style={{ marginTop: 0, color: '#333' }}>How This Works</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                    <div>
                        <h4 style={{ color: '#00d4ff' }}>🤖 AI Analysis</h4>
                        <ul style={{ fontSize: '0.9rem', color: '#666' }}>
                            <li>Trust Score API analyzes transaction risk</li>
                            <li>LSTM detects behavioral anomalies</li>
                            <li>Adaptive Friction determines verification level</li>
                            <li>Real-time decision making</li>
                        </ul>
                    </div>
                    <div>
                        <h4 style={{ color: '#28a745' }}>👤 User Experience</h4>
                        <ul style={{ fontSize: '0.9rem', color: '#666' }}>
                            <li>Clear, friendly notifications</li>
                            <li>Explanations for decisions</li>
                            <li>Easy verification steps</li>
                            <li>Feedback collection</li>
                        </ul>
                    </div>
                    <div>
                        <h4 style={{ color: '#ffc107' }}>🔄 Feedback Loop</h4>
                        <ul style={{ fontSize: '0.9rem', color: '#666' }}>
                            <li>User feedback improves AI accuracy</li>
                            <li>False positives reduce over time</li>
                            <li>Continuous learning system</li>
                            <li>Better user experience</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserInteractionSimulator;
