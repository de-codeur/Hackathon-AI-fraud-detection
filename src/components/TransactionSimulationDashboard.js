import React, { useState, useEffect, useRef } from 'react';
import TransactionSimulator from '../services/transactionSimulator';
import TrustScoreAPI from '../services/trustScoreAPI';
import LSTMBehavioralAPI from '../services/lstmBehavioralAPI';
import FraudNetworkAPI from '../services/fraudNetworkAPI';
import AdaptiveFrictionAPI from '../services/adaptiveFrictionAPI';
import SimulationAnalytics from './SimulationAnalytics';

const TransactionSimulationDashboard = () => {
    const [isSimulationRunning, setIsSimulationRunning] = useState(false);
    const [simulationSpeed, setSimulationSpeed] = useState(1000);
    const [fraudProbability, setFraudProbability] = useState(0.1);
    const [transactions, setTransactions] = useState([]);
    const [analysisResults, setAnalysisResults] = useState([]);
    const [simulationStats, setSimulationStats] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [realTimeAlerts, setRealTimeAlerts] = useState([]);
    const [simulationMode, setSimulationMode] = useState('normal'); // normal, fraud_scenario, batch_test
    const [activeView, setActiveView] = useState('simulation'); // simulation, analytics

    const simulationRef = useRef(null);
    const analysisResultsRef = useRef([]);

    useEffect(() => {
        // Initialize simulation stats
        updateSimulationStats();

        // Generate initial batch for demo
        generateInitialBatch();
    }, []);

    useEffect(() => {
        if (isSimulationRunning) {
            startSimulation();
        } else {
            stopSimulation();
        }
    }, [isSimulationRunning]);

    const updateSimulationStats = () => {
        const stats = TransactionSimulator.getSimulationStats();
        setSimulationStats(stats);
    };

    const generateInitialBatch = () => {
        const batchTransactions = TransactionSimulator.generateBatch(20, 0.15);
        setTransactions(batchTransactions);
        analyzeTransactions(batchTransactions);
    };

    const startSimulation = () => {
        const callbackId = TransactionSimulator.onTransaction((transaction) => {
            setTransactions(prev => [transaction, ...prev.slice(0, 99)]); // Keep last 100
            analyzeTransaction(transaction);
            updateSimulationStats();
        });

        simulationRef.current = callbackId;

        TransactionSimulator.startSimulation({
            speed: simulationSpeed,
            fraudProbability: fraudProbability
        });
    };

    const stopSimulation = () => {
        if (simulationRef.current) {
            TransactionSimulator.offTransaction(simulationRef.current);
            simulationRef.current = null;
        }
        TransactionSimulator.stopSimulation();
    };

    const analyzeTransaction = async (transaction) => {
        try {
            // Trust Score Analysis
            const trustScoreResult = await TrustScoreAPI.scoreTransaction({
                transactionAmount: transaction.amount,
                transactionFrequency: transaction.transactionFrequency,
                accountAge: transaction.accountAge,
                deviceTrust: transaction.deviceTrust,
                locationConsistency: transaction.locationConsistency,
                behavioralPattern: transaction.behavioralPattern,
                networkReputation: transaction.networkReputation
            });

            // LSTM Behavioral Analysis
            const behavioralSequence = generateBehavioralSequence(transaction);
            const lstmResult = LSTMBehavioralAPI.analyzeBehavioralSequence(transaction.userId, behavioralSequence);

            // Adaptive Friction Analysis
            const frictionResult = await AdaptiveFrictionAPI.generateFrictionFlow(
                transaction.userId,
                trustScoreResult.riskLevel,
                transaction
            );

            // Add to fraud network
            FraudNetworkAPI.addTransaction({
                fromAccount: transaction.userId,
                toAccount: `MERCHANT_${transaction.merchant}`,
                amount: transaction.amount,
                timestamp: transaction.timestamp,
                transactionId: transaction.id
            });

            const analysisResult = {
                transactionId: transaction.id,
                userId: transaction.userId,
                userName: transaction.userName,
                timestamp: transaction.timestamp,
                amount: transaction.amount,
                merchant: transaction.merchant,
                fraudType: transaction.fraudType,
                trustScore: trustScoreResult.trustScore,
                riskLevel: trustScoreResult.riskLevel,
                confidence: trustScoreResult.confidence,
                recommendations: trustScoreResult.recommendations,
                behavioralDrift: lstmResult.driftScore,
                isDriftDetected: lstmResult.isDriftDetected,
                behavioralAnomaly: lstmResult.behavioralAnomaly,
                frictionLevel: frictionResult.frictionLevel,
                frictionPrompts: frictionResult.prompts,
                estimatedDelay: frictionResult.estimatedDelay,
                riskIndicators: transaction.riskIndicators,
                analysisTimestamp: new Date().toISOString()
            };

            setAnalysisResults(prev => [analysisResult, ...prev.slice(0, 99)]);
            analysisResultsRef.current = [analysisResult, ...analysisResultsRef.current.slice(0, 99)];

            // Generate real-time alerts for high-risk transactions
            if (trustScoreResult.riskLevel === 'HIGH' || trustScoreResult.riskLevel === 'CRITICAL' ||
                lstmResult.isDriftDetected || transaction.fraudType !== 'NORMAL') {
                generateAlert(analysisResult);
            }

        } catch (error) {
            console.error('Error analyzing transaction:', error);
        }
    };

    const analyzeTransactions = async (transactionList) => {
        for (const transaction of transactionList) {
            await analyzeTransaction(transaction);
        }
    };

    const generateBehavioralSequence = (transaction) => {
        const user = TransactionSimulator.users.get(transaction.userId);
        if (!user) return [];

        const sequence = [];
        const session = user.currentSession;

        // Generate behavioral sequence based on user's session data
        for (let i = 0; i < 10; i++) {
            sequence.push({
                loginTime: new Date(session.loginTime).getHours(),
                transactionAmount: transaction.amount,
                deviceTrust: session.deviceTrust,
                locationDistance: transaction.isForeign ? 1000 : 10,
                sessionDuration: (new Date() - new Date(session.loginTime)) / (1000 * 60), // minutes
                clickPattern: session.clickPattern.avgClickSpeed,
                scrollBehavior: session.scrollBehavior.scrollSpeed,
                typingPattern: session.typingPattern.avgKeystrokeSpeed
            });
        }

        return sequence;
    };

    const generateAlert = (analysisResult) => {
        const alert = {
            id: `ALERT_${Date.now()}`,
            type: 'FRAUD_DETECTED',
            severity: analysisResult.riskLevel,
            message: `High-risk transaction detected for ${analysisResult.userName}`,
            transactionId: analysisResult.transactionId,
            amount: analysisResult.amount,
            trustScore: analysisResult.trustScore,
            timestamp: new Date().toISOString(),
            dismissed: false
        };

        setRealTimeAlerts(prev => [alert, ...prev.slice(0, 19)]); // Keep last 20 alerts
    };

    const dismissAlert = (alertId) => {
        setRealTimeAlerts(prev =>
            prev.map(alert =>
                alert.id === alertId ? { ...alert, dismissed: true } : alert
            )
        );
    };

    const runFraudScenario = (scenarioType) => {
        const userIds = Array.from(TransactionSimulator.users.keys());
        const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];

        const transaction = TransactionSimulator.generateTransaction(randomUserId, scenarioType);
        if (transaction) {
            setTransactions(prev => [transaction, ...prev.slice(0, 99)]);
            analyzeTransaction(transaction);
            updateSimulationStats();
        }
    };

    const runBatchTest = () => {
        const batchSize = 50;
        const fraudRatio = 0.3;
        const batchTransactions = TransactionSimulator.generateBatch(batchSize, fraudRatio);
        setTransactions(batchTransactions);
        analyzeTransactions(batchTransactions);
        updateSimulationStats();
    };

    const clearSimulation = () => {
        TransactionSimulator.clearData();
        setTransactions([]);
        setAnalysisResults([]);
        setRealTimeAlerts([]);
        analysisResultsRef.current = [];
        updateSimulationStats();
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

    const getFraudTypeColor = (fraudType) => {
        switch (fraudType) {
            case 'VELOCITY_FRAUD': return '#ff4444';
            case 'ACCOUNT_TAKEOVER': return '#ff8800';
            case 'MONEY_LAUNDERING': return '#8800ff';
            case 'SYNTHETIC_IDENTITY': return '#0088ff';
            case 'NORMAL': return '#00ff00';
            default: return '#666';
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'LOW': return '#00ff00';
            case 'MEDIUM': return '#ffaa00';
            case 'HIGH': return '#ff6600';
            case 'CRITICAL': return '#ff0000';
            default: return '#666';
        }
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '1rem' }}>
            <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
                Transaction Simulation Dashboard
            </h2>

            {/* View Toggle */}
            <div style={{
                backgroundColor: 'white',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '2rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={() => setActiveView('simulation')}
                        style={{
                            padding: '0.75rem 1.5rem',
                            backgroundColor: activeView === 'simulation' ? '#00d4ff' : 'transparent',
                            color: activeView === 'simulation' ? '#1a1a1a' : '#666',
                            border: '2px solid #00d4ff',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        Live Simulation
                    </button>
                    <button
                        onClick={() => setActiveView('analytics')}
                        style={{
                            padding: '0.75rem 1.5rem',
                            backgroundColor: activeView === 'analytics' ? '#00d4ff' : 'transparent',
                            color: activeView === 'analytics' ? '#1a1a1a' : '#666',
                            border: '2px solid #00d4ff',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        Analytics Dashboard
                    </button>
                </div>
            </div>

            {activeView === 'simulation' ? (
                <>
                    {/* Simulation Controls */}
                    <div style={{
                        backgroundColor: 'white',
                        padding: '1.5rem',
                        borderRadius: '8px',
                        marginBottom: '2rem',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                        <h3 style={{ marginTop: 0, color: '#333' }}>Simulation Controls</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                                    Simulation Speed (ms)
                                </label>
                                <input
                                    type="range"
                                    min="500"
                                    max="5000"
                                    step="100"
                                    value={simulationSpeed}
                                    onChange={(e) => setSimulationSpeed(parseInt(e.target.value))}
                                    disabled={isSimulationRunning}
                                    style={{ width: '100%' }}
                                />
                                <div style={{ textAlign: 'center', fontSize: '0.9rem', color: '#666' }}>
                                    {simulationSpeed}ms
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                                    Fraud Probability
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max="0.5"
                                    step="0.01"
                                    value={fraudProbability}
                                    onChange={(e) => setFraudProbability(parseFloat(e.target.value))}
                                    disabled={isSimulationRunning}
                                    style={{ width: '100%' }}
                                />
                                <div style={{ textAlign: 'center', fontSize: '0.9rem', color: '#666' }}>
                                    {(fraudProbability * 100).toFixed(1)}%
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            <button
                                onClick={() => setIsSimulationRunning(!isSimulationRunning)}
                                style={{
                                    padding: '0.75rem 1.5rem',
                                    backgroundColor: isSimulationRunning ? '#ff4444' : '#00d4ff',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 'bold'
                                }}
                            >
                                {isSimulationRunning ? 'Stop Simulation' : 'Start Simulation'}
                            </button>

                            <button
                                onClick={generateInitialBatch}
                                disabled={isSimulationRunning}
                                style={{
                                    padding: '0.75rem 1.5rem',
                                    backgroundColor: '#28a745',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: isSimulationRunning ? 'not-allowed' : 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    opacity: isSimulationRunning ? 0.5 : 1
                                }}
                            >
                                Generate Batch
                            </button>

                            <button
                                onClick={runBatchTest}
                                disabled={isSimulationRunning}
                                style={{
                                    padding: '0.75rem 1.5rem',
                                    backgroundColor: '#ffc107',
                                    color: '#333',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: isSimulationRunning ? 'not-allowed' : 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    opacity: isSimulationRunning ? 0.5 : 1
                                }}
                            >
                                Run Batch Test
                            </button>

                            <button
                                onClick={clearSimulation}
                                disabled={isSimulationRunning}
                                style={{
                                    padding: '0.75rem 1.5rem',
                                    backgroundColor: '#dc3545',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: isSimulationRunning ? 'not-allowed' : 'pointer',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    opacity: isSimulationRunning ? 0.5 : 1
                                }}
                            >
                                Clear Data
                            </button>
                        </div>
                    </div>

                    {/* Fraud Scenario Testing */}
                    <div style={{
                        backgroundColor: 'white',
                        padding: '1.5rem',
                        borderRadius: '8px',
                        marginBottom: '2rem',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                        <h3 style={{ marginTop: 0, color: '#333' }}>Fraud Scenario Testing</h3>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            <button
                                onClick={() => runFraudScenario('VELOCITY_FRAUD')}
                                disabled={isSimulationRunning}
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: '#ff4444',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: isSimulationRunning ? 'not-allowed' : 'pointer',
                                    fontSize: '0.9rem',
                                    opacity: isSimulationRunning ? 0.5 : 1
                                }}
                            >
                                Velocity Fraud
                            </button>

                            <button
                                onClick={() => runFraudScenario('ACCOUNT_TAKEOVER')}
                                disabled={isSimulationRunning}
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: '#ff8800',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: isSimulationRunning ? 'not-allowed' : 'pointer',
                                    fontSize: '0.9rem',
                                    opacity: isSimulationRunning ? 0.5 : 1
                                }}
                            >
                                Account Takeover
                            </button>

                            <button
                                onClick={() => runFraudScenario('MONEY_LAUNDERING')}
                                disabled={isSimulationRunning}
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: '#8800ff',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: isSimulationRunning ? 'not-allowed' : 'pointer',
                                    fontSize: '0.9rem',
                                    opacity: isSimulationRunning ? 0.5 : 1
                                }}
                            >
                                Money Laundering
                            </button>

                            <button
                                onClick={() => runFraudScenario('SYNTHETIC_IDENTITY')}
                                disabled={isSimulationRunning}
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: '#0088ff',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: isSimulationRunning ? 'not-allowed' : 'pointer',
                                    fontSize: '0.9rem',
                                    opacity: isSimulationRunning ? 0.5 : 1
                                }}
                            >
                                Synthetic Identity
                            </button>
                        </div>
                    </div>

                    {/* Real-time Alerts */}
                    {realTimeAlerts.filter(alert => !alert.dismissed).length > 0 && (
                        <div style={{
                            backgroundColor: '#fff3cd',
                            padding: '1rem',
                            borderRadius: '8px',
                            marginBottom: '2rem',
                            border: '1px solid #ffeaa7'
                        }}>
                            <h3 style={{ marginTop: 0, color: '#856404' }}>🚨 Real-time Alerts</h3>
                            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                {realTimeAlerts.filter(alert => !alert.dismissed).map(alert => (
                                    <div key={alert.id} style={{
                                        padding: '0.5rem',
                                        margin: '0.5rem 0',
                                        backgroundColor: 'white',
                                        borderRadius: '4px',
                                        border: `2px solid ${getSeverityColor(alert.severity)}`,
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <div>
                                            <strong style={{ color: getSeverityColor(alert.severity) }}>
                                                {alert.severity} RISK
                                            </strong>
                                            <div>{alert.message}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#666' }}>
                                                Amount: ${alert.amount?.toLocaleString()} | Trust Score: {(alert.trustScore * 100).toFixed(1)}%
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => dismissAlert(alert.id)}
                                            style={{
                                                padding: '0.25rem 0.5rem',
                                                backgroundColor: '#dc3545',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '0.8rem'
                                            }}
                                        >
                                            Dismiss
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Simulation Statistics */}
                    {simulationStats && (
                        <div style={{
                            backgroundColor: 'white',
                            padding: '1.5rem',
                            borderRadius: '8px',
                            marginBottom: '2rem',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}>
                            <h3 style={{ marginTop: 0, color: '#333' }}>Simulation Statistics</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                                        {simulationStats.totalTransactions}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: '#666' }}>Total Transactions</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ff4444' }}>
                                        {simulationStats.fraudTransactions}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: '#666' }}>Fraud Transactions</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ff8800' }}>
                                        {(simulationStats.fraudRate * 100).toFixed(1)}%
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: '#666' }}>Fraud Rate</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#28a745' }}>
                                        ${simulationStats.totalAmount?.toLocaleString()}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: '#666' }}>Total Amount</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#17a2b8' }}>
                                        ${simulationStats.avgAmount?.toFixed(0)}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: '#666' }}>Avg Amount</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: simulationStats.isRunning ? '#00ff00' : '#666' }}>
                                        {simulationStats.isRunning ? 'RUNNING' : 'STOPPED'}
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: '#666' }}>Status</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Transaction Analysis Results */}
                    <div style={{
                        backgroundColor: 'white',
                        padding: '1.5rem',
                        borderRadius: '8px',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                    }}>
                        <h3 style={{ marginTop: 0, color: '#333' }}>Real-time Transaction Analysis</h3>
                        <div style={{ overflowX: 'auto', maxHeight: '600px', overflowY: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f8f9fa', position: 'sticky', top: 0 }}>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Time</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>User</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Amount</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Merchant</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Fraud Type</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Trust Score</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Risk Level</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Drift</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Friction</th>
                                        <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {analysisResults.map((result, index) => (
                                        <tr key={result.transactionId} style={{
                                            borderBottom: '1px solid #dee2e6',
                                            backgroundColor: result.fraudType !== 'NORMAL' ? '#fff5f5' : 'white'
                                        }}>
                                            <td style={{ padding: '0.75rem' }}>
                                                {new Date(result.timestamp).toLocaleTimeString()}
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <div style={{ fontWeight: 'bold' }}>{result.userName}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>{result.userId}</div>
                                            </td>
                                            <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>
                                                ${result.amount?.toLocaleString()}
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                {result.merchant}
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span style={{
                                                    color: getFraudTypeColor(result.fraudType),
                                                    fontWeight: 'bold',
                                                    fontSize: '0.8rem'
                                                }}>
                                                    {result.fraudType}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <div style={{
                                                    color: getRiskColor(result.riskLevel),
                                                    fontWeight: 'bold'
                                                }}>
                                                    {(result.trustScore * 100).toFixed(1)}%
                                                </div>
                                                <div style={{ fontSize: '0.8rem', color: '#666' }}>
                                                    {(result.confidence * 100).toFixed(0)}% conf
                                                </div>
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span style={{
                                                    color: getRiskColor(result.riskLevel),
                                                    fontWeight: 'bold',
                                                    padding: '0.25rem 0.5rem',
                                                    borderRadius: '4px',
                                                    backgroundColor: getRiskColor(result.riskLevel) + '20'
                                                }}>
                                                    {result.riskLevel}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                {result.isDriftDetected ? (
                                                    <span style={{
                                                        color: '#ff4444',
                                                        fontWeight: 'bold',
                                                        fontSize: '0.8rem'
                                                    }}>
                                                        DRIFT
                                                    </span>
                                                ) : (
                                                    <span style={{ color: '#00ff00', fontSize: '0.8rem' }}>Normal</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span style={{
                                                    color: result.frictionLevel === 'high' ? '#ff4444' :
                                                        result.frictionLevel === 'medium' ? '#ffaa00' : '#00ff00',
                                                    fontWeight: 'bold',
                                                    fontSize: '0.8rem'
                                                }}>
                                                    {result.frictionLevel?.toUpperCase()}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <div style={{ fontSize: '0.8rem' }}>
                                                    {result.recommendations?.slice(0, 2).map((rec, i) => (
                                                        <div key={i} style={{ margin: '0.1rem 0' }}>• {rec}</div>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <SimulationAnalytics />
            )}
        </div>
    );
};

export default TransactionSimulationDashboard;
