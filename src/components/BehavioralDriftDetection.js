import React, { useState, useEffect } from 'react';
import LSTMBehavioralAPI from '../services/lstmBehavioralAPI';

const BehavioralDriftDetection = () => {
  const [behavioralAnalysis, setBehavioralAnalysis] = useState([]);
  const [modelMetrics, setModelMetrics] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    loadModelMetrics();
    generateSampleAnalysis();
  }, []);

  const loadModelMetrics = () => {
    const metrics = LSTMBehavioralAPI.getModelMetrics();
    setModelMetrics(metrics);
  };

  const generateSampleAnalysis = () => {
    const sampleUsers = ['USER001', 'USER002', 'USER003', 'USER004', 'USER005'];
    const analyses = [];

    sampleUsers.forEach(userId => {
      const behaviorSequence = generateSampleBehaviorSequence();
      const analysis = LSTMBehavioralAPI.analyzeBehavioralSequence(userId, behaviorSequence);
      analyses.push(analysis);
    });

    setBehavioralAnalysis(analyses);
  };

  const generateSampleBehaviorSequence = () => {
    const sequence = [];
    for (let i = 0; i < 10; i++) {
      sequence.push({
        loginTime: Math.random() * 24,
        transactionAmount: Math.random() * 10000,
        deviceTrust: Math.random(),
        locationDistance: Math.random() * 100,
        sessionDuration: Math.random() * 3600,
        clickPattern: Math.random(),
        scrollBehavior: Math.random(),
        typingPattern: Math.random()
      });
    }
    return sequence;
  };

  const handleAnalyzeUser = async (userId) => {
    setIsAnalyzing(true);
    setSelectedUser(userId);
    
    try {
      const behaviorSequence = generateSampleBehaviorSequence();
      const analysis = LSTMBehavioralAPI.analyzeBehavioralSequence(userId, behaviorSequence);
      
      // Update the analysis in the list
      setBehavioralAnalysis(prev => 
        prev.map(item => item.userId === userId ? analysis : item)
      );
    } catch (error) {
      console.error('Error analyzing user:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getDriftColor = (driftScore) => {
    if (driftScore >= 0.7) return '#ff0000';
    if (driftScore >= 0.5) return '#ff6600';
    if (driftScore >= 0.3) return '#ffaa00';
    return '#00ff00';
  };

  const getAnomalyColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return '#ff0000';
      case 'HIGH': return '#ff6600';
      case 'MEDIUM': return '#ffaa00';
      case 'LOW': return '#00ff00';
      default: return '#666';
    }
  };

  if (!modelMetrics) {
    return <div>Loading behavioral drift detection...</div>;
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
        LSTM Behavioral Drift Detection
      </h2>

      {/* Model Metrics */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>LSTM Model Performance</h3>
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
              {(modelMetrics.driftDetectionRate * 100).toFixed(1)}%
            </div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Drift Detection Rate</div>
          </div>
        </div>
      </div>

      {/* Behavioral Analysis Table */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>User Behavioral Analysis</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>User ID</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Drift Score</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Drift Detected</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Anomaly Type</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Confidence</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Last Analysis</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {behavioralAnalysis.map((analysis, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '0.75rem' }}>{analysis.userId}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      color: getDriftColor(analysis.driftScore),
                      fontWeight: 'bold'
                    }}>
                      {(analysis.driftScore * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      color: analysis.isDriftDetected ? '#ff0000' : '#00ff00',
                      fontWeight: 'bold'
                    }}>
                      {analysis.isDriftDetected ? 'YES' : 'NO'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      color: getAnomalyColor(analysis.behavioralAnomaly.type),
                      fontWeight: 'bold'
                    }}>
                      {analysis.behavioralAnomaly.type}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {(analysis.confidence * 100).toFixed(1)}%
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {new Date(analysis.timestamp).toLocaleString()}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <button
                      onClick={() => handleAnalyzeUser(analysis.userId)}
                      disabled={isAnalyzing && selectedUser === analysis.userId}
                      style={{
                        padding: '0.25rem 0.75rem',
                        backgroundColor: isAnalyzing && selectedUser === analysis.userId ? '#ccc' : '#00d4ff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: isAnalyzing && selectedUser === analysis.userId ? 'not-allowed' : 'pointer',
                        fontSize: '0.8rem',
                        opacity: isAnalyzing && selectedUser === analysis.userId ? 0.7 : 1
                      }}
                    >
                      {isAnalyzing && selectedUser === analysis.userId ? 'Analyzing...' : 'Re-analyze'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Analysis for Selected User */}
      {selectedUser && (
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, color: '#333' }}>
            Detailed Analysis: {selectedUser}
            {isAnalyzing && <span style={{ color: '#00d4ff', marginLeft: '1rem' }}>(Analyzing...)</span>}
          </h3>
          
          {behavioralAnalysis.find(a => a.userId === selectedUser) && (
            (() => {
              const analysis = behavioralAnalysis.find(a => a.userId === selectedUser);
              return (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <strong>Drift Score:</strong>
                      <div style={{ 
                        fontSize: '1.2rem', 
                        fontWeight: 'bold', 
                        color: getDriftColor(analysis.driftScore)
                      }}>
                        {(analysis.driftScore * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <strong>Drift Detected:</strong>
                      <div style={{ 
                        fontSize: '1.2rem', 
                        fontWeight: 'bold', 
                        color: analysis.isDriftDetected ? '#ff0000' : '#00ff00'
                      }}>
                        {analysis.isDriftDetected ? 'YES' : 'NO'}
                      </div>
                    </div>
                    <div>
                      <strong>Anomaly Severity:</strong>
                      <div style={{ 
                        fontSize: '1.2rem', 
                        fontWeight: 'bold', 
                        color: getAnomalyColor(analysis.behavioralAnomaly.type)
                      }}>
                        {analysis.behavioralAnomaly.type}
                      </div>
                    </div>
                    <div>
                      <strong>Confidence:</strong>
                      <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#333' }}>
                        {(analysis.confidence * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  {/* Behavioral Anomaly Details */}
                  <div style={{ marginBottom: '1rem' }}>
                    <h4>Behavioral Anomaly Details</h4>
                    <div style={{ 
                      padding: '1rem', 
                      backgroundColor: analysis.behavioralAnomaly.isAnomaly ? '#fff5f5' : '#f0f8ff', 
                      borderRadius: '4px',
                      borderLeft: `4px solid ${getAnomalyColor(analysis.behavioralAnomaly.type)}`
                    }}>
                      <div><strong>Anomaly Detected:</strong> {analysis.behavioralAnomaly.isAnomaly ? 'YES' : 'NO'}</div>
                      <div><strong>Severity:</strong> {analysis.behavioralAnomaly.severity}</div>
                      <div><strong>Type:</strong> {analysis.behavioralAnomaly.type}</div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  {analysis.recommendations.length > 0 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <h4>Recommendations</h4>
                      <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
                        {analysis.recommendations.map((rec, index) => (
                          <li key={index} style={{ margin: '0.25rem 0' }}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* LSTM Architecture Info */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>LSTM Behavioral Analysis Architecture</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>Sequence Processing</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              LSTM processes behavioral sequences of length 10, capturing temporal patterns 
              in user behavior over time.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>Feature Extraction</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Extracts 8-dimensional behavioral features including login times, 
              transaction patterns, device usage, and interaction behaviors.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>Drift Detection</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Compares current behavioral patterns against baseline using 
              temporal and consistency drift metrics.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>Adaptive Learning</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Continuously updates user behavioral baselines using exponential 
              moving averages for adaptive drift detection.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BehavioralDriftDetection;
