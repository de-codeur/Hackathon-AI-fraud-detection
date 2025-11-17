import React, { useState, useEffect } from 'react';
import FederatedLearningAPI from '../services/federatedLearningAPI';

const FederatedLearningDashboard = () => {
  const [federatedStatus, setFederatedStatus] = useState(null);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [aggregationResult, setAggregationResult] = useState(null);

  useEffect(() => {
    loadFederatedStatus();
    
    // Set up periodic updates
    const interval = setInterval(() => {
      loadFederatedStatus();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const loadFederatedStatus = () => {
    const status = FederatedLearningAPI.getFederatedLearningStatus();
    setFederatedStatus(status);
  };

  const handleStartTrainingRound = async () => {
    setIsTraining(true);
    setTrainingProgress(0);
    
    try {
      // Simulate training progress
      const progressInterval = setInterval(() => {
        setTrainingProgress(prev => {
          if (prev >= 100) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + Math.random() * 10;
        });
      }, 200);

      // Perform federated aggregation
      const result = await FederatedLearningAPI.performFederatedAggregation();
      setAggregationResult(result);
      
      clearInterval(progressInterval);
      setTrainingProgress(100);
    } catch (error) {
      console.error('Error in federated training:', error);
    } finally {
      setIsTraining(false);
    }
  };

  const simulateLocalTraining = async (nodeId) => {
    const sampleData = Array.from({ length: 100 }, (_, i) => ({
      features: [Math.random(), Math.random(), Math.random()],
      label: Math.random() > 0.5 ? 1 : 0
    }));

    try {
      const result = await FederatedLearningAPI.simulateLocalTraining(nodeId, sampleData);
      console.log(`Local training completed for ${nodeId}:`, result);
      loadFederatedStatus(); // Refresh status
    } catch (error) {
      console.error(`Error training node ${nodeId}:`, error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational': return '#00ff00';
      case 'degraded': return '#ffaa00';
      case 'maintenance': return '#ff0000';
      default: return '#666';
    }
  };

  if (!federatedStatus) {
    return <div>Loading federated learning dashboard...</div>;
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
        Federated Learning Dashboard
      </h2>

      {/* Global Model Status */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Global Model Status</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
              {federatedStatus.roundNumber}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Training Rounds</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
              {federatedStatus.activeNodes}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Active Nodes</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
              v{federatedStatus.globalModelVersion}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Model Version</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: federatedStatus.canStartRound ? '#00ff00' : '#ff6600' }}>
              {federatedStatus.canStartRound ? 'READY' : 'WAITING'}
            </div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Status</div>
          </div>
        </div>
        
        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <button
            onClick={handleStartTrainingRound}
            disabled={isTraining || !federatedStatus.canStartRound}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: isTraining ? '#ccc' : '#00d4ff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isTraining ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold',
              opacity: isTraining ? 0.7 : 1
            }}
          >
            {isTraining ? 'Training...' : 'Start Training Round'}
          </button>
        </div>

        {isTraining && (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ 
              width: '100%', 
              backgroundColor: '#f0f0f0', 
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${trainingProgress}%`,
                height: '20px',
                backgroundColor: '#00d4ff',
                transition: 'width 0.3s ease'
              }}></div>
            </div>
            <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.9rem' }}>
              {trainingProgress.toFixed(1)}% Complete
            </div>
          </div>
        )}
      </div>

      {/* Bank Nodes */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Bank Nodes</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Node ID</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Name</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Region</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Data Size</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Accuracy</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Last Seen</th>
                <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {federatedStatus.nodeStatus.map((node, index) => (
                <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                  <td style={{ padding: '0.75rem' }}>{node.id}</td>
                  <td style={{ padding: '0.75rem' }}>{node.name}</td>
                  <td style={{ padding: '0.75rem' }}>{node.region}</td>
                  <td style={{ padding: '0.75rem' }}>{node.dataSize.toLocaleString()}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      color: node.performance.accuracy > 0.9 ? '#00ff00' : 
                             node.performance.accuracy > 0.8 ? '#ffaa00' : '#ff6600',
                      fontWeight: 'bold'
                    }}>
                      {(node.performance.accuracy * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {new Date(node.lastSeen).toLocaleString()}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <button
                      onClick={() => simulateLocalTraining(node.id)}
                      style={{
                        padding: '0.25rem 0.75rem',
                        backgroundColor: '#00d4ff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                      }}
                    >
                      Train Locally
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Aggregation Results */}
      {aggregationResult && (
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, color: '#333' }}>Latest Aggregation Results</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                Round #{aggregationResult.roundNumber}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Completed</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {aggregationResult.participants}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Participants</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {(aggregationResult.performanceMetrics.averageAccuracy * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Avg Accuracy</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {(aggregationResult.performanceMetrics.averageF1Score * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Avg F1 Score</div>
            </div>
          </div>
          
          <div style={{ marginTop: '1rem' }}>
            <h4>Performance Metrics</h4>
            <div style={{ 
              backgroundColor: '#f8f9fa', 
              padding: '1rem', 
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}>
              <div><strong>Average Precision:</strong> {(aggregationResult.performanceMetrics.averagePrecision * 100).toFixed(1)}%</div>
              <div><strong>Average Recall:</strong> {(aggregationResult.performanceMetrics.averageRecall * 100).toFixed(1)}%</div>
              <div><strong>Total Participants:</strong> {aggregationResult.performanceMetrics.totalParticipants}</div>
              <div><strong>Model Version:</strong> {aggregationResult.performanceMetrics.modelVersion}</div>
            </div>
          </div>
        </div>
      )}

      {/* Federated Learning Process */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Federated Learning Process</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>1. Local Training</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Each bank node trains its local model on private data using the latest global model weights.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>2. Model Updates</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Local model updates are sent to the central server while keeping raw data private.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>3. Aggregation</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Federated averaging combines local updates to create an improved global model.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>4. Distribution</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Updated global model is distributed back to all participating bank nodes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FederatedLearningDashboard;
