import React, { useState, useEffect } from 'react';
import TrustScoreAPI from './services/trustScoreAPI';
import LSTMBehavioralAPI from './services/lstmBehavioralAPI';
import FederatedLearningAPI from './services/federatedLearningAPI';
import FraudNetworkAPI from './services/fraudNetworkAPI';
import AdaptiveFrictionAPI from './services/adaptiveFrictionAPI';
import ComplianceAPI from './services/complianceAPI';

// Import components
import TrustScoreDashboard from './components/TrustScoreDashboard';
import ComplianceDashboard from './components/ComplianceDashboard';
import FederatedLearningDashboard from './components/FederatedLearningDashboard';
import FraudNetworkVisualization from './components/FraudNetworkVisualization';
import AdaptiveFrictionFlow from './components/AdaptiveFrictionFlow';
import BehavioralDriftDetection from './components/BehavioralDriftDetection';
import TransactionSimulationDashboard from './components/TransactionSimulationDashboard';
import UserInteractionSimulator from './components/UserInteractionSimulator';
import FeedbackAnalyticsDashboard from './components/FeedbackAnalyticsDashboard';

function App() {
  const [activeTab, setActiveTab] = useState('user-interaction');
  const [systemStatus, setSystemStatus] = useState({
    trustScore: 'operational',
    lstm: 'operational',
    federatedLearning: 'operational',
    fraudNetwork: 'operational',
    adaptiveFriction: 'operational',
    compliance: 'operational'
  });

  useEffect(() => {
    // Initialize system components
    initializeSystem();

    // Set up periodic updates
    const interval = setInterval(() => {
      updateSystemStatus();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const initializeSystem = async () => {
    try {
      // Initialize federated learning with sample bank nodes
      FederatedLearningAPI.registerBankNode('bank-001', {
        name: 'First National Bank',
        region: 'North America',
        dataSize: 5000
      });

      FederatedLearningAPI.registerBankNode('bank-002', {
        name: 'European Credit Union',
        region: 'Europe',
        dataSize: 3000
      });

      FederatedLearningAPI.registerBankNode('bank-003', {
        name: 'Asia Pacific Bank',
        region: 'Asia',
        dataSize: 4000
      });

      // Initialize sample fraud network data
      const sampleTransactions = [
        { fromAccount: 'ACC001', toAccount: 'ACC002', amount: 5000, timestamp: new Date().toISOString(), transactionId: 'TXN001' },
        { fromAccount: 'ACC002', toAccount: 'ACC003', amount: 3000, timestamp: new Date().toISOString(), transactionId: 'TXN002' },
        { fromAccount: 'ACC003', toAccount: 'ACC001', amount: 2000, timestamp: new Date().toISOString(), transactionId: 'TXN003' },
        { fromAccount: 'ACC004', toAccount: 'ACC005', amount: 10000, timestamp: new Date().toISOString(), transactionId: 'TXN004' },
        { fromAccount: 'ACC005', toAccount: 'ACC006', amount: 7500, timestamp: new Date().toISOString(), transactionId: 'TXN005' }
      ];

      sampleTransactions.forEach(txn => {
        FraudNetworkAPI.addTransaction(txn);
      });

      // Generate initial compliance reports
      await ComplianceAPI.generateAuditReport('AML', '30d');
      await ComplianceAPI.generateAuditReport('KYC', '30d');
      await ComplianceAPI.generateAuditReport('PCI', '30d');

      console.log('TechFormersAI system initialized successfully');
    } catch (error) {
      console.error('Error initializing system:', error);
    }
  };

  const updateSystemStatus = () => {
    // Simulate system health checks
    setSystemStatus(prev => ({
      ...prev,
      trustScore: Math.random() > 0.1 ? 'operational' : 'degraded',
      lstm: Math.random() > 0.05 ? 'operational' : 'maintenance',
      federatedLearning: Math.random() > 0.08 ? 'operational' : 'degraded',
      fraudNetwork: Math.random() > 0.03 ? 'operational' : 'maintenance',
      adaptiveFriction: Math.random() > 0.06 ? 'operational' : 'degraded',
      compliance: Math.random() > 0.02 ? 'operational' : 'maintenance'
    }));
  };

  const tabs = [
    { id: 'user-interaction', label: 'User Interaction', component: UserInteractionSimulator },
    { id: 'simulation', label: 'Transaction Simulation', component: TransactionSimulationDashboard },
    { id: 'feedback-analytics', label: 'Feedback Analytics', component: FeedbackAnalyticsDashboard },
    { id: 'trust-score', label: 'Trust Score API', component: TrustScoreDashboard },
    { id: 'compliance', label: 'Compliance Dashboard', component: ComplianceDashboard },
    { id: 'federated-learning', label: 'Federated Learning', component: FederatedLearningDashboard },
    { id: 'fraud-network', label: 'Fraud Network Detection', component: FraudNetworkVisualization },
    { id: 'adaptive-friction', label: 'Adaptive Friction Flow', component: AdaptiveFrictionFlow },
    { id: 'behavioral-drift', label: 'Behavioral Drift Detection', component: BehavioralDriftDetection }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component;

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', margin: 0, padding: 0 }}>
      {/* Header */}
      <header style={{
        backgroundColor: '#1a1a1a',
        color: 'white',
        padding: '1rem 2rem',
        borderBottom: '2px solid #00d4ff'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 'bold' }}>
            TechFormersAI
          </h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>
              Federated AI-Powered Fraud & Trust Management Platform
            </div>
            <div style={{
              padding: '0.25rem 0.75rem',
              backgroundColor: '#00d4ff',
              color: '#1a1a1a',
              borderRadius: '4px',
              fontSize: '0.8rem',
              fontWeight: 'bold'
            }}>
              LIVE
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav style={{
        backgroundColor: '#2a2a2a',
        padding: '0.5rem 2rem',
        borderBottom: '1px solid #444'
      }}>
        <div style={{ display: 'flex', gap: '2rem' }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: activeTab === tab.id ? '#00d4ff' : 'transparent',
                color: activeTab === tab.id ? '#1a1a1a' : 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: activeTab === tab.id ? 'bold' : 'normal',
                transition: 'all 0.2s ease'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* System Status Bar */}
      <div style={{
        backgroundColor: '#333',
        padding: '0.5rem 2rem',
        borderBottom: '1px solid #444',
        fontSize: '0.8rem'
      }}>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <span style={{ color: '#ccc' }}>System Status:</span>
          {Object.entries(systemStatus).map(([component, status]) => (
            <div key={component} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: status === 'operational' ? '#00ff00' :
                  status === 'degraded' ? '#ffaa00' : '#ff0000'
              }}></div>
              <span style={{
                color: status === 'operational' ? '#00ff00' :
                  status === 'degraded' ? '#ffaa00' : '#ff0000',
                textTransform: 'capitalize'
              }}>
                {component.replace('-', ' ')}: {status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main style={{
        padding: '2rem',
        backgroundColor: '#f5f5f5',
        minHeight: 'calc(100vh - 200px)'
      }}>
        {ActiveComponent && <ActiveComponent />}
      </main>

      {/* Footer */}
      <footer style={{
        backgroundColor: '#1a1a1a',
        color: 'white',
        padding: '1rem 2rem',
        borderTop: '2px solid #00d4ff',
        textAlign: 'center',
        fontSize: '0.8rem'
      }}>
        <div>
          TechFormersAI Platform | GBM + LSTM + GNN-Ready Architecture |
          Real-time Fraud Detection & Trust Management
        </div>
        <div style={{ marginTop: '0.5rem', opacity: 0.7 }}>
          Federated Learning • Behavioral Analysis • Network Detection • Adaptive Security
        </div>
      </footer>
    </div>
  );
}

export default App;
