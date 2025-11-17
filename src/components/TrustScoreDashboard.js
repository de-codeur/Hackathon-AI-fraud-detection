import React, { useState, useEffect } from 'react';
import TrustScoreAPI from '../services/trustScoreAPI';

const TrustScoreDashboard = () => {
  const [trustScores, setTrustScores] = useState([]);
  const [currentScore, setCurrentScore] = useState(null);
  const [modelMetrics, setModelMetrics] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadModelMetrics();
    generateSampleScores();
  }, []);

  const loadModelMetrics = () => {
    const metrics = TrustScoreAPI.getModelMetrics();
    setModelMetrics(metrics);
  };

  const generateSampleScores = () => {
    const sampleData = [
      {
        userId: 'USER001',
        transactionAmount: 5000,
        transactionFrequency: 15,
        accountAge: 365,
        deviceTrust: 0.9,
        locationConsistency: 0.8,
        behavioralPattern: 0.85,
        networkReputation: 0.7
      },
      {
        userId: 'USER002',
        transactionAmount: 15000,
        transactionFrequency: 5,
        accountAge: 30,
        deviceTrust: 0.6,
        locationConsistency: 0.4,
        behavioralPattern: 0.3,
        networkReputation: 0.2
      },
      {
        userId: 'USER003',
        transactionAmount: 2500,
        transactionFrequency: 25,
        accountAge: 1095,
        deviceTrust: 0.95,
        locationConsistency: 0.95,
        behavioralPattern: 0.9,
        networkReputation: 0.85
      }
    ];

    const scores = sampleData.map(data => {
      const score = TrustScoreAPI.calculateTrustScore(data);
      return {
        ...data,
        trustScore: score,
        riskLevel: TrustScoreAPI.getRiskLevel(score),
        confidence: TrustScoreAPI.calculateConfidence(score),
        recommendations: TrustScoreAPI.getRecommendations(score, data)
      };
    });

    setTrustScores(scores);
  };

  const handleScoreTransaction = async () => {
    setIsLoading(true);
    
    const transactionData = {
      transactionAmount: Math.random() * 20000,
      transactionFrequency: Math.floor(Math.random() * 50),
      accountAge: Math.random() * 3650,
      deviceTrust: Math.random(),
      locationConsistency: Math.random(),
      behavioralPattern: Math.random(),
      networkReputation: Math.random()
    };

    try {
      const result = await TrustScoreAPI.scoreTransaction(transactionData);
      setCurrentScore(result);
    } catch (error) {
      console.error('Error scoring transaction:', error);
    } finally {
      setIsLoading(false);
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

  const getScoreColor = (score) => {
    if (score >= 0.8) return '#00ff00';
    if (score >= 0.6) return '#ffaa00';
    if (score >= 0.4) return '#ff6600';
    return '#ff0000';
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
        Trust Score API Dashboard
      </h2>

      {/* Model Metrics */}
      {modelMetrics && (
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, color: '#333' }}>GBM Model Performance</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {(modelMetrics.accuracy * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Accuracy</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {(modelMetrics.precision * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Precision</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {(modelMetrics.recall * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Recall</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {(modelMetrics.f1Score * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>F1 Score</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {(modelMetrics.auc * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>AUC</div>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Scoring */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Real-time Transaction Scoring</h3>
        <button
          onClick={handleScoreTransaction}
          disabled={isLoading}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#00d4ff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            fontWeight: 'bold',
            opacity: isLoading ? 0.7 : 1
          }}
        >
          {isLoading ? 'Scoring...' : 'Score New Transaction'}
        </button>

        {currentScore && (
          <div style={{ 
            marginTop: '1rem', 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '1px solid #dee2e6'
          }}>
            <h4 style={{ marginTop: 0, color: '#333' }}>Scoring Result</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <strong>Trust Score:</strong>
                <div style={{ 
                  fontSize: '1.2rem', 
                  fontWeight: 'bold', 
                  color: getScoreColor(currentScore.trustScore)
                }}>
                  {(currentScore.trustScore * 100).toFixed(1)}%
                </div>
              </div>
              <div>
                <strong>Risk Level:</strong>
                <div style={{ 
                  fontSize: '1.2rem', 
                  fontWeight: 'bold', 
                  color: getRiskColor(currentScore.riskLevel)
                }}>
                  {currentScore.riskLevel}
                </div>
              </div>
              <div>
                <strong>Confidence:</strong>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#333' }}>
                  {(currentScore.confidence * 100).toFixed(1)}%
                </div>
              </div>
            </div>
            
            {currentScore.recommendations.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <strong>Recommendations:</strong>
                <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
                  {currentScore.recommendations.map((rec, index) => (
                    <li key={index} style={{ margin: '0.25rem 0' }}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sample Trust Scores */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Sample Trust Score Analysis</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>User ID</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Trust Score</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Risk Level</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Confidence</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Account Age</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Device Trust</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Recommendations</th>
              </tr>
            </thead>
            <tbody>
              {trustScores.map((score, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '0.75rem' }}>{score.userId}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      color: getScoreColor(score.trustScore),
                      fontWeight: 'bold'
                    }}>
                      {(score.trustScore * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      color: getRiskColor(score.riskLevel),
                      fontWeight: 'bold'
                    }}>
                      {score.riskLevel}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {(score.confidence * 100).toFixed(1)}%
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {score.accountAge} days
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {(score.deviceTrust * 100).toFixed(1)}%
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {score.recommendations.length > 0 ? (
                      <div style={{ fontSize: '0.8rem' }}>
                        {score.recommendations.slice(0, 2).map((rec, i) => (
                          <div key={i} style={{ margin: '0.1rem 0' }}>• {rec}</div>
                        ))}
                        {score.recommendations.length > 2 && (
                          <div style={{ color: '#666' }}>+{score.recommendations.length - 2} more</div>
                        )}
                      </div>
                    ) : (
                      <span style={{ color: '#00ff00' }}>No action required</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TrustScoreDashboard;
