import React, { useState, useEffect } from 'react';
import FraudNetworkAPI from '../services/fraudNetworkAPI';

const FraudNetworkVisualization = () => {
  const [networkData, setNetworkData] = useState(null);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [fraudAnalysis, setFraudAnalysis] = useState(null);
  const [modelMetrics, setModelMetrics] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    loadNetworkData();
    loadModelMetrics();
  }, []);

  const loadNetworkData = () => {
    const data = FraudNetworkAPI.getNetworkVisualizationData();
    setNetworkData(data);
  };

  const loadModelMetrics = () => {
    const metrics = FraudNetworkAPI.getModelMetrics();
    setModelMetrics(metrics);
  };

  const handleAnalyzeAccount = async (accountId) => {
    setIsAnalyzing(true);
    setSelectedAccount(accountId);
    
    try {
      const analysis = await FraudNetworkAPI.detectFraudNetwork(accountId);
      setFraudAnalysis(analysis);
    } catch (error) {
      console.error('Error analyzing account:', error);
    } finally {
      setIsAnalyzing(false);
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

  const getNodeColor = (riskScore) => {
    if (riskScore >= 0.8) return '#ff0000';
    if (riskScore >= 0.6) return '#ff6600';
    if (riskScore >= 0.4) return '#ffaa00';
    return '#00ff00';
  };

  const getNodeSize = (degree) => {
    return Math.max(20, Math.min(60, 20 + degree * 2));
  };

  if (!networkData || !modelMetrics) {
    return <div>Loading fraud network visualization...</div>;
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
        Fraud Network Detection (GNN-Ready)
      </h2>

      {/* Model Metrics */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>GNN Model Performance</h3>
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
              {(modelMetrics.detectionRate * 100).toFixed(1)}%
            </div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Detection Rate</div>
          </div>
        </div>
      </div>

      {/* Network Visualization */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Network Graph Visualization</h3>
        
        {/* Network Controls */}
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button
            onClick={loadNetworkData}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#00d4ff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            Refresh Network
          </button>
          <div style={{ fontSize: '0.9rem', color: '#666' }}>
            Nodes: {networkData.nodes.length} | Edges: {networkData.edges.length}
          </div>
        </div>

        {/* Network Graph */}
        <div style={{ 
          height: '400px', 
          border: '1px solid #ddd', 
          borderRadius: '4px',
          position: 'relative',
          backgroundColor: '#f8f9fa',
          overflow: 'hidden'
        }}>
          {/* Simulate network visualization */}
          <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
            {/* Render edges */}
            {networkData.edges.map((edge, index) => {
              const sourceNode = networkData.nodes.find(n => n.id === edge.source);
              const targetNode = networkData.nodes.find(n => n.id === edge.target);
              
              if (!sourceNode || !targetNode) return null;
              
              const x1 = 50 + (index % 10) * 80;
              const y1 = 50 + Math.floor(index / 10) * 60;
              const x2 = x1 + 40;
              const y2 = y1 + 20;
              
              return (
                <line
                  key={index}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#ccc"
                  strokeWidth="1"
                />
              );
            })}
            
            {/* Render nodes */}
            {networkData.nodes.map((node, index) => {
              const x = 50 + (index % 10) * 80;
              const y = 50 + Math.floor(index / 10) * 60;
              const size = getNodeSize(node.degree);
              const color = getNodeColor(node.riskScore);
              
              return (
                <g key={node.id}>
                  <circle
                    cx={x}
                    cy={y}
                    r={size / 2}
                    fill={color}
                    stroke={node.isCenter ? '#00d4ff' : '#333'}
                    strokeWidth={node.isCenter ? '3' : '1'}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleAnalyzeAccount(node.id)}
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize="10"
                    fill="white"
                    style={{ pointerEvents: 'none' }}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
          
          {/* Legend */}
          <div style={{ 
            position: 'absolute', 
            top: '10px', 
            right: '10px', 
            backgroundColor: 'white', 
            padding: '1rem', 
            borderRadius: '4px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            fontSize: '0.8rem'
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Risk Levels</div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
              <div style={{ width: '12px', height: '12px', backgroundColor: '#00ff00', borderRadius: '50%', marginRight: '0.5rem' }}></div>
              Low Risk
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
              <div style={{ width: '12px', height: '12px', backgroundColor: '#ffaa00', borderRadius: '50%', marginRight: '0.5rem' }}></div>
              Medium Risk
            </div>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.25rem' }}>
              <div style={{ width: '12px', height: '12px', backgroundColor: '#ff6600', borderRadius: '50%', marginRight: '0.5rem' }}></div>
              High Risk
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ width: '12px', height: '12px', backgroundColor: '#ff0000', borderRadius: '50%', marginRight: '0.5rem' }}></div>
              Critical Risk
            </div>
          </div>
        </div>
      </div>

      {/* Account Analysis */}
      {selectedAccount && (
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, color: '#333' }}>
            Account Analysis: {selectedAccount}
            {isAnalyzing && <span style={{ color: '#00d4ff', marginLeft: '1rem' }}>(Analyzing...)</span>}
          </h3>
          
          {fraudAnalysis && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <strong>Fraud Probability:</strong>
                  <div style={{ 
                    fontSize: '1.2rem', 
                    fontWeight: 'bold', 
                    color: getRiskColor(fraudAnalysis.riskLevel)
                  }}>
                    {(fraudAnalysis.fraudProbability * 100).toFixed(1)}%
                  </div>
                </div>
                <div>
                  <strong>Risk Level:</strong>
                  <div style={{ 
                    fontSize: '1.2rem', 
                    fontWeight: 'bold', 
                    color: getRiskColor(fraudAnalysis.riskLevel)
                  }}>
                    {fraudAnalysis.riskLevel}
                  </div>
                </div>
                <div>
                  <strong>Network Metrics:</strong>
                  <div style={{ fontSize: '0.9rem', color: '#666' }}>
                    Nodes: {fraudAnalysis.networkMetrics.totalNodes}<br/>
                    Edges: {fraudAnalysis.networkMetrics.totalEdges}<br/>
                    Density: {(fraudAnalysis.networkMetrics.networkDensity * 100).toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Fraud Patterns */}
              {fraudAnalysis.fraudPatterns.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4>Detected Fraud Patterns</h4>
                  {fraudAnalysis.fraudPatterns.map((pattern, index) => (
                    <div key={index} style={{ 
                      marginBottom: '0.5rem', 
                      padding: '0.75rem', 
                      backgroundColor: '#fff5f5', 
                      borderRadius: '4px',
                      borderLeft: `4px solid ${getRiskColor(pattern.severity)}`
                    }}>
                      <div><strong>{pattern.type}:</strong> {pattern.description}</div>
                      <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.25rem' }}>
                        Severity: {pattern.severity} | Accounts: {pattern.accounts.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Suspicious Neighbors */}
              {fraudAnalysis.suspiciousNeighbors.length > 0 && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4>Suspicious Neighbors</h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8f9fa' }}>
                          <th style={{ padding: '0.5rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Account</th>
                          <th style={{ padding: '0.5rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Fraud Probability</th>
                          <th style={{ padding: '0.5rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Risk Level</th>
                          <th style={{ padding: '0.5rem', textAlign: 'left', borderBottom: '1px solid #dee2e6' }}>Connections</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fraudAnalysis.suspiciousNeighbors.map((neighbor, index) => (
                          <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                            <td style={{ padding: '0.5rem' }}>{neighbor.accountId}</td>
                            <td style={{ padding: '0.5rem' }}>
                              <span style={{ 
                                color: getRiskColor(neighbor.riskLevel),
                                fontWeight: 'bold'
                              }}>
                                {(neighbor.fraudProbability * 100).toFixed(1)}%
                              </span>
                            </td>
                            <td style={{ padding: '0.5rem' }}>
                              <span style={{ 
                                color: getRiskColor(neighbor.riskLevel),
                                fontWeight: 'bold'
                              }}>
                                {neighbor.riskLevel}
                              </span>
                            </td>
                            <td style={{ padding: '0.5rem' }}>{neighbor.connectionStrength}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {fraudAnalysis.recommendations.length > 0 && (
                <div>
                  <h4>Recommendations</h4>
                  <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
                    {fraudAnalysis.recommendations.map((rec, index) => (
                      <li key={index} style={{ margin: '0.25rem 0' }}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* GNN Architecture Info */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>GNN Architecture (Ready for Implementation)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>Node Embedding</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Each account is represented as a 64-dimensional feature vector capturing transaction patterns, 
              behavioral metrics, and network position.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>Message Passing</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Information flows between connected accounts through multiple GNN layers, 
              enabling detection of complex fraud patterns.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>Graph Aggregation</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Neighborhood information is aggregated using mean pooling to create 
              comprehensive fraud probability scores.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>Pattern Detection</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Advanced algorithms detect circular transactions, velocity anomalies, 
              and suspicious network structures in real-time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FraudNetworkVisualization;
