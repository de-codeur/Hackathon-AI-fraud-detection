import React, { useState, useEffect } from 'react';
import FeedbackAnalyticsService from '../services/feedbackAnalyticsService';

const FeedbackAnalyticsDashboard = () => {
    const [performanceMetrics, setPerformanceMetrics] = useState(null);
    const [feedbackPatterns, setFeedbackPatterns] = useState([]);
    const [userInsights, setUserInsights] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
    const [selectedView, setSelectedView] = useState('overview');

    useEffect(() => {
        updateAnalytics();
        const interval = setInterval(updateAnalytics, 10000); // Update every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const updateAnalytics = () => {
        const metrics = FeedbackAnalyticsService.getPerformanceMetrics();
        const patterns = FeedbackAnalyticsService.getFeedbackPatterns();
        const insights = FeedbackAnalyticsService.getUserBehaviorInsights();
        const aiRecommendations = FeedbackAnalyticsService.getAIRecommendations();

        setPerformanceMetrics(metrics);
        setFeedbackPatterns(patterns);
        setUserInsights(insights);
        setRecommendations(aiRecommendations);
    };

    const exportData = (format) => {
        const data = FeedbackAnalyticsService.exportFeedbackData(format);

        if (format === 'csv') {
            const blob = new Blob([data], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `feedback-analytics-${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            window.URL.revokeObjectURL(url);
        } else {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `feedback-analytics-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            window.URL.revokeObjectURL(url);
        }
    };

    const clearData = () => {
        if (window.confirm('Are you sure you want to clear all feedback data? This action cannot be undone.')) {
            FeedbackAnalyticsService.clearFeedbackData();
            updateAnalytics();
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'high': return '#ff4444';
            case 'medium': return '#ffaa00';
            case 'low': return '#00ff00';
            default: return '#666';
        }
    };

    const getImpactColor = (impact) => {
        switch (impact) {
            case 'high': return '#ff4444';
            case 'medium': return '#ffaa00';
            case 'low': return '#00ff00';
            default: return '#666';
        }
    };

    const formatPercentage = (value) => {
        return (value * 100).toFixed(1) + '%';
    };

    const formatNumber = (value) => {
        return value.toLocaleString();
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '1rem' }}>
            <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
                Feedback Analytics Dashboard
            </h2>
            <p style={{ color: '#666', marginBottom: '2rem', fontSize: '1rem' }}>
                Monitor user feedback, track AI performance, and identify improvement opportunities.
            </p>

            {/* Controls */}
            <div style={{
                backgroundColor: 'white',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '2rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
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
                            <option value="1d">Last 24 Hours</option>
                            <option value="7d">Last 7 Days</option>
                            <option value="30d">Last 30 Days</option>
                            <option value="90d">Last 90 Days</option>
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                            View
                        </label>
                        <select
                            value={selectedView}
                            onChange={(e) => setSelectedView(e.target.value)}
                            style={{
                                padding: '0.5rem',
                                borderRadius: '4px',
                                border: '1px solid #ddd',
                                fontSize: '1rem'
                            }}
                        >
                            <option value="overview">Overview</option>
                            <option value="patterns">Feedback Patterns</option>
                            <option value="users">User Insights</option>
                            <option value="recommendations">AI Recommendations</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginLeft: 'auto' }}>
                        <button
                            onClick={() => exportData('json')}
                            style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: '#17a2b8',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.9rem'
                            }}
                        >
                            Export JSON
                        </button>
                        <button
                            onClick={() => exportData('csv')}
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
                            Export CSV
                        </button>
                        <button
                            onClick={clearData}
                            style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: '#dc3545',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '0.9rem'
                            }}
                        >
                            Clear Data
                        </button>
                    </div>
                </div>
            </div>

            {/* Performance Overview */}
            {performanceMetrics && selectedView === 'overview' && (
                <div style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#333' }}>Performance Overview</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#00d4ff' }}>
                                {formatNumber(performanceMetrics.totalTransactions)}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>Total Transactions</div>
                        </div>

                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#17a2b8' }}>
                                {formatNumber(performanceMetrics.totalFeedback)}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>Total Feedback</div>
                        </div>

                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>
                                {formatPercentage(performanceMetrics.accuracyRate)}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>Accuracy Rate</div>
                        </div>

                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ffc107' }}>
                                {formatPercentage(performanceMetrics.precisionRate)}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>Precision Rate</div>
                        </div>

                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#6f42c1' }}>
                                {formatPercentage(performanceMetrics.recallRate)}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>Recall Rate</div>
                        </div>

                        <div style={{ textAlign: 'center', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: performanceMetrics.userSatisfaction > 0.5 ? '#28a745' : '#ff4444' }}>
                                {formatPercentage(performanceMetrics.userSatisfaction)}
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>User Satisfaction</div>
                        </div>
                    </div>

                    {/* Detailed Metrics */}
                    <div style={{ marginTop: '2rem' }}>
                        <h4 style={{ color: '#333', marginBottom: '1rem' }}>Detailed Metrics</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                            <div style={{ padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '6px' }}>
                                <div style={{ fontWeight: 'bold', color: '#28a745' }}>Correct Blocks</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{formatNumber(performanceMetrics.correctBlocks)}</div>
                            </div>
                            <div style={{ padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '6px' }}>
                                <div style={{ fontWeight: 'bold', color: '#ffc107' }}>False Positives</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{formatNumber(performanceMetrics.falsePositives)}</div>
                            </div>
                            <div style={{ padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '6px' }}>
                                <div style={{ fontWeight: 'bold', color: '#ff4444' }}>False Negatives</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{formatNumber(performanceMetrics.falseNegatives)}</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Feedback Patterns */}
            {selectedView === 'patterns' && (
                <div style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#333' }}>Feedback Patterns Analysis</h3>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8f9fa' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Pattern</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Total Feedback</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Accuracy Rate</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>False Positive Rate</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Avg Trust Score</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Avg Amount</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Top Merchants</th>
                                </tr>
                            </thead>
                            <tbody>
                                {feedbackPatterns.map((pattern, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                color: pattern.pattern.includes('NORMAL') ? '#28a745' : '#ff4444',
                                                fontWeight: 'bold'
                                            }}>
                                                {pattern.pattern.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>
                                            {formatNumber(pattern.totalFeedback)}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                color: pattern.accuracyRate > 0.8 ? '#28a745' : pattern.accuracyRate > 0.6 ? '#ffc107' : '#ff4444',
                                                fontWeight: 'bold'
                                            }}>
                                                {formatPercentage(pattern.accuracyRate)}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                color: pattern.falsePositiveRate < 0.2 ? '#28a745' : pattern.falsePositiveRate < 0.4 ? '#ffc107' : '#ff4444',
                                                fontWeight: 'bold'
                                            }}>
                                                {formatPercentage(pattern.falsePositiveRate)}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            {(pattern.avgTrustScore * 100).toFixed(1)}%
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            ${formatNumber(pattern.avgAmount)}
                                        </td>
                                        <td style={{ padding: '0.75rem', fontSize: '0.8rem' }}>
                                            {pattern.merchants.slice(0, 3).join(', ')}
                                            {pattern.merchants.length > 3 && ` +${pattern.merchants.length - 3} more`}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* User Insights */}
            {selectedView === 'users' && (
                <div style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#333' }}>User Behavior Insights</h3>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f8f9fa' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>User ID</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Satisfaction Score</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Total Feedback</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Risk Tolerance</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Avg Amount</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Top Complaints</th>
                                </tr>
                            </thead>
                            <tbody>
                                {userInsights.map((insight, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                                        <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>
                                            {insight.userId}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                color: insight.satisfactionScore > 0.5 ? '#28a745' : insight.satisfactionScore > 0 ? '#ffc107' : '#ff4444',
                                                fontWeight: 'bold'
                                            }}>
                                                {insight.satisfactionScore.toFixed(2)}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem', fontWeight: 'bold' }}>
                                            {formatNumber(insight.totalFeedback)}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            <span style={{
                                                color: insight.riskTolerance > 0.7 ? '#28a745' : insight.riskTolerance > 0.4 ? '#ffc107' : '#ff4444',
                                                fontWeight: 'bold'
                                            }}>
                                                {formatPercentage(insight.riskTolerance)}
                                            </span>
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>
                                            ${formatNumber(insight.avgTransactionAmount)}
                                        </td>
                                        <td style={{ padding: '0.75rem', fontSize: '0.8rem' }}>
                                            {insight.commonComplaints.slice(0, 2).map(complaint => complaint.complaint).join(', ')}
                                            {insight.commonComplaints.length > 2 && ` +${insight.commonComplaints.length - 2} more`}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* AI Recommendations */}
            {selectedView === 'recommendations' && (
                <div style={{
                    backgroundColor: 'white',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    marginBottom: '2rem',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                    <h3 style={{ marginTop: 0, color: '#333' }}>AI Improvement Recommendations</h3>

                    {recommendations.length === 0 ? (
                        <div style={{
                            padding: '2rem',
                            textAlign: 'center',
                            color: '#666',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '8px'
                        }}>
                            <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🎉</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>No recommendations at this time</div>
                            <div style={{ fontSize: '0.9rem' }}>Your AI system is performing well!</div>
                        </div>
                    ) : (
                        <div style={{ space: '1rem' }}>
                            {recommendations.map((rec, index) => (
                                <div key={index} style={{
                                    padding: '1.5rem',
                                    margin: '1rem 0',
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: '8px',
                                    border: `2px solid ${getPriorityColor(rec.priority)}`
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                        <div>
                                            <h4 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>
                                                {rec.type.charAt(0).toUpperCase() + rec.type.slice(1)} Issue
                                            </h4>
                                            <p style={{ margin: 0, fontSize: '1rem', lineHeight: '1.5' }}>
                                                {rec.message}
                                            </p>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <span style={{
                                                padding: '0.25rem 0.5rem',
                                                backgroundColor: getPriorityColor(rec.priority),
                                                color: 'white',
                                                borderRadius: '4px',
                                                fontSize: '0.8rem',
                                                fontWeight: 'bold'
                                            }}>
                                                {rec.priority.toUpperCase()}
                                            </span>
                                            <span style={{
                                                padding: '0.25rem 0.5rem',
                                                backgroundColor: getImpactColor(rec.impact),
                                                color: 'white',
                                                borderRadius: '4px',
                                                fontSize: '0.8rem',
                                                fontWeight: 'bold'
                                            }}>
                                                {rec.impact.toUpperCase()} IMPACT
                                            </span>
                                        </div>
                                    </div>

                                    {rec.pattern && (
                                        <div style={{
                                            padding: '0.5rem 1rem',
                                            backgroundColor: 'white',
                                            borderRadius: '4px',
                                            fontSize: '0.9rem',
                                            color: '#666'
                                        }}>
                                            <strong>Pattern:</strong> {rec.pattern}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Feedback Loop Explanation */}
            <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <h3 style={{ marginTop: 0, color: '#333' }}>Feedback Loop Process</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                    <div style={{ textAlign: 'center', padding: '1rem' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📊</div>
                        <h4 style={{ color: '#00d4ff' }}>Data Collection</h4>
                        <p style={{ fontSize: '0.9rem', color: '#666' }}>
                            Collect user feedback on AI decisions and transaction outcomes
                        </p>
                    </div>
                    <div style={{ textAlign: 'center', padding: '1rem' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔍</div>
                        <h4 style={{ color: '#ffc107' }}>Pattern Analysis</h4>
                        <p style={{ fontSize: '0.9rem', color: '#666' }}>
                            Identify patterns in false positives and user complaints
                        </p>
                    </div>
                    <div style={{ textAlign: 'center', padding: '1rem' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🤖</div>
                        <h4 style={{ color: '#28a745' }}>AI Improvement</h4>
                        <p style={{ fontSize: '0.9rem', color: '#666' }}>
                            Use feedback to retrain models and improve accuracy
                        </p>
                    </div>
                    <div style={{ textAlign: 'center', padding: '1rem' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📈</div>
                        <h4 style={{ color: '#6f42c1' }}>Performance Tracking</h4>
                        <p style={{ fontSize: '0.9rem', color: '#666' }}>
                            Monitor improvements in accuracy and user satisfaction
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FeedbackAnalyticsDashboard;


