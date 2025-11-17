import React, { useState, useEffect } from 'react';
import TransactionSimulator from '../services/transactionSimulator';

const SimulationAnalytics = () => {
    const [analytics, setAnalytics] = useState({
        totalTransactions: 0,
        fraudTransactions: 0,
        fraudRate: 0,
        totalAmount: 0,
        avgAmount: 0,
        fraudByType: {},
        riskDistribution: {},
        timeDistribution: {},
        userStats: [],
        performanceMetrics: {
            detectionAccuracy: 0,
            falsePositiveRate: 0,
            responseTime: 0,
            systemUptime: 100
        }
    });

    const [selectedTimeRange, setSelectedTimeRange] = useState('1h');
    const [selectedMetric, setSelectedMetric] = useState('overview');

    useEffect(() => {
        updateAnalytics();
        const interval = setInterval(updateAnalytics, 5000);
        return () => clearInterval(interval);
    }, []);

    const updateAnalytics = () => {
        const stats = TransactionSimulator.getSimulationStats();
        const transactions = TransactionSimulator.getTransactions(1000);

        // Calculate risk distribution
        const riskDistribution = {
            LOW: 0,
            MEDIUM: 0,
            HIGH: 0,
            CRITICAL: 0
        };

        // Calculate time distribution
        const timeDistribution = {
            morning: 0,    // 6-12
            afternoon: 0,  // 12-18
            evening: 0,    // 18-24
            night: 0       // 0-6
        };

        transactions.forEach(transaction => {
            const hour = new Date(transaction.timestamp).getHours();

            if (hour >= 6 && hour < 12) timeDistribution.morning++;
            else if (hour >= 12 && hour < 18) timeDistribution.afternoon++;
            else if (hour >= 18 && hour < 24) timeDistribution.evening++;
            else timeDistribution.night++;
        });

        // Calculate user statistics
        const userStats = Array.from(TransactionSimulator.users.keys()).map(userId => {
            return TransactionSimulator.getUserStats(userId);
        }).filter(Boolean);

        // Calculate performance metrics (simulated)
        const performanceMetrics = {
            detectionAccuracy: 0.92 + Math.random() * 0.05,
            falsePositiveRate: 0.05 + Math.random() * 0.03,
            responseTime: 50 + Math.random() * 100,
            systemUptime: 99.5 + Math.random() * 0.5
        };

        setAnalytics({
            totalTransactions: stats.totalTransactions,
            fraudTransactions: stats.fraudTransactions,
            fraudRate: stats.fraudRate,
            totalAmount: stats.totalAmount,
            avgAmount: stats.avgAmount,
            fraudByType: stats.fraudByType,
            riskDistribution,
            timeDistribution,
            userStats,
            performanceMetrics
        });
    };

    const getFraudTypeColor = (fraudType) => {
        switch (fraudType) {
            case 'VELOCITY_FRAUD': return '#ff4444';
            case 'ACCOUNT_TAKEOVER': return '#ff8800';
            case 'MONEY_LAUNDERING': return '#8800ff';
            case 'SYNTHETIC_IDENTITY': return '#0088ff';
            default: return '#666';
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

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatPercentage = (value) => {
        return (value * 100).toFixed(1) + '%';
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
            <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
                Simulation Analytics Dashboard
            </h2>

            {/* Time Range and Metric Selectors */}
            <div style={{
                backgroundColor: 'white',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '2rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                            Time Range
                        </label>
                        <select
                            value={selectedTimeRange}
                            onChange={(e) => setSelectedTimeRange(e.target.value)}
                            style={{
                                padding: '0.5rem',
                                borderRadius: '4px',
                                border: '1px solid #ddd',
                                fontSize: '1rem'
                            }}
                        >
                            <option value="1h">Last Hour</option>
                            <option value="24h">Last 24 Hours</option>
                            <option value="7d">Last 7 Days</option>
                            <option value="30d">Last 30 Days</option>
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                            Metric Focus
                        </label>
                        <select
                            value={selectedMetric}
                            onChange={(e) => setSelectedMetric(e.target.value)}
                            style={{
                                padding: '0.5rem',
                                borderRadius: '4px',
                                border: '1px solid #ddd',
                                fontSize: '1rem'
                            }}
                        >
                            <option value="overview">Overview</option>
                            <option value="fraud">Fraud Analysis</option>
                            <option value="performance">Performance</option>
                            <option value="users">User Analysis</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Key Metrics Overview */}
            <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                marginBottom: '2rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <h3 style={{ marginTop: 0, color: '#333' }}>Key Performance Indicators</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#00d4ff' }}>
                            {analytics.totalTransactions}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#666' }}>Total Transactions</div>
                        <div style={{ fontSize: '0.8rem', color: '#28a745', marginTop: '0.5rem' }}>
                            +{Math.floor(Math.random() * 50)} in last hour
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff4444' }}>
                            {analytics.fraudTransactions}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#666' }}>Fraud Detected</div>
                        <div style={{ fontSize: '0.8rem', color: '#ff4444', marginTop: '0.5rem' }}>
                            {formatPercentage(analytics.fraudRate)} fraud rate
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                            {formatCurrency(analytics.totalAmount)}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#666' }}>Total Volume</div>
                        <div style={{ fontSize: '0.8rem', color: '#28a745', marginTop: '0.5rem' }}>
                            Avg: {formatCurrency(analytics.avgAmount)}
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#17a2b8' }}>
                            {formatPercentage(analytics.performanceMetrics.detectionAccuracy)}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#666' }}>Detection Accuracy</div>
                        <div style={{ fontSize: '0.8rem', color: '#17a2b8', marginTop: '0.5rem' }}>
                            {analytics.performanceMetrics.responseTime.toFixed(0)}ms avg response
                        </div>
                    </div>
                </div>
            </div>

            {/* Fraud Analysis */}
            {selectedMetric === 'fraud' && (
                <div style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#333' }}>Fraud Analysis</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                        {/* Fraud Types Distribution */}
                        <div>
                            <h4 style={{ color: '#333', marginBottom: '1rem' }}>Fraud Types Detected</h4>
                            <div style={{ space: '0.5rem' }}>
                                {Object.entries(analytics.fraudByType).map(([fraudType, count]) => (
                                    <div key={fraudType} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.5rem',
                                        margin: '0.5rem 0',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '4px'
                                    }}>
                                        <span style={{
                                            color: getFraudTypeColor(fraudType),
                                            fontWeight: 'bold'
                                        }}>
                                            {fraudType.replace('_', ' ')}
                                        </span>
                                        <span style={{ fontWeight: 'bold' }}>{count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Risk Level Distribution */}
                        <div>
                            <h4 style={{ color: '#333', marginBottom: '1rem' }}>Risk Level Distribution</h4>
                            <div style={{ space: '0.5rem' }}>
                                {Object.entries(analytics.riskDistribution).map(([riskLevel, count]) => (
                                    <div key={riskLevel} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.5rem',
                                        margin: '0.5rem 0',
                                        backgroundColor: '#f8f9fa',
                                        borderRadius: '4px'
                                    }}>
                                        <span style={{
                                            color: getRiskColor(riskLevel),
                                            fontWeight: 'bold'
                                        }}>
                                            {riskLevel}
                                        </span>
                                        <span style={{ fontWeight: 'bold' }}>{count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Performance Metrics */}
            {selectedMetric === 'performance' && (
                <div style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#333' }}>System Performance</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#17a2b8' }}>
                                {formatPercentage(analytics.performanceMetrics.detectionAccuracy)}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>Detection Accuracy</div>
                        </div>

                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ffc107' }}>
                                {formatPercentage(analytics.performanceMetrics.falsePositiveRate)}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>False Positive Rate</div>
                        </div>

                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#28a745' }}>
                                {analytics.performanceMetrics.responseTime.toFixed(0)}ms
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>Avg Response Time</div>
                        </div>

                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                                {analytics.performanceMetrics.systemUptime.toFixed(1)}%
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>System Uptime</div>
                        </div>
                    </div>
                </div>
            )}

            {/* User Analysis */}
            {selectedMetric === 'users' && (
                <div style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#333' }}>User Analysis</h3>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8f9fa' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>User</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Risk Profile</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Transactions</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Fraud Rate</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Total Amount</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Account Age</th>
                                </tr>
                            </thead>
                            <tbody>
                                {analytics.userStats.map((user, index) => (
                                    <tr key={user.userId} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '0.75rem' }}>
                                            <div style={{ fontWeight: 'bold' }}>{user.userName}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#666' }}>{user.userId}</div>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                color: getRiskColor(user.riskProfile),
                                                fontWeight: 'bold',
                                                padding: '0.25rem 0.5rem',
                                                borderRadius: '4px',
                                                backgroundColor: getRiskColor(user.riskProfile) + '20'
                                            }}>
                                                {user.riskProfile}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>
                                            {user.totalTransactions}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                color: user.fraudRate > 0.1 ? '#ff4444' : '#00ff00',
                                                fontWeight: 'bold'
                                            }}>
                                                {formatPercentage(user.fraudRate)}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>
                                            {formatCurrency(user.totalAmount)}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            {user.accountAge} days
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Time Distribution Chart */}
            <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <h3 style={{ marginTop: 0, color: '#333' }}>Transaction Time Distribution</h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    {Object.entries(analytics.timeDistribution).map(([timePeriod, count]) => (
                        <div key={timePeriod} style={{
                            textAlign: 'center',
                            padding: '1rem',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '8px',
                            border: '2px solid #e9ecef'
                        }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                                {count}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666', textTransform: 'capitalize' }}>
                                {timePeriod}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>
                                ({analytics.totalTransactions > 0 ? formatPercentage(count / analytics.totalTransactions) : '0%'})
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SimulationAnalytics;


