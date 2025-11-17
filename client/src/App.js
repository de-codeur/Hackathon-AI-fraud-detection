import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  BarChart3, 
  Network, 
  Users, 
  AlertTriangle,
  Activity,
  Settings
} from 'lucide-react';

// Components
import Dashboard from './components/Dashboard';
import TrustScoreInterface from './components/TrustScoreInterface';
import ComplianceDashboard from './components/ComplianceDashboard';
import FederatedLearning from './components/FederatedLearning';
import FraudNetworkDetection from './components/FraudNetworkDetection';
import AdaptiveFriction from './components/AdaptiveFriction';
import BehavioralDrift from './components/BehavioralDrift';

// Services
import socketService from './services/socket';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notifications, setNotifications] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to socket
    const socket = socketService.connect();
    setIsConnected(true);

    // Listen for fraud alerts
    socketService.on('fraudAlert', (alert) => {
      setNotifications(prev => [alert, ...prev.slice(0, 4)]);
    });

    // Listen for trust score updates
    socketService.on('trustScoreUpdate', (update) => {
      console.log('Trust score update:', update);
    });

    return () => {
      socketService.disconnect();
      setIsConnected(false);
    };
  }, []);

  const navigation = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'trust-score', label: 'Trust Score API', icon: Shield },
    { id: 'compliance', label: 'Compliance', icon: Activity },
    { id: 'federated-learning', label: 'Federated Learning', icon: Users },
    { id: 'fraud-networks', label: 'Fraud Networks', icon: Network },
    { id: 'adaptive-friction', label: 'Adaptive Friction', icon: Settings },
    { id: 'behavioral-drift', label: 'Behavioral Drift', icon: AlertTriangle },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'trust-score':
        return <TrustScoreInterface />;
      case 'compliance':
        return <ComplianceDashboard />;
      case 'federated-learning':
        return <FederatedLearning />;
      case 'fraud-networks':
        return <FraudNetworkDetection />;
      case 'adaptive-friction':
        return <AdaptiveFriction />;
      case 'behavioral-drift':
        return <BehavioralDrift />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-primary-600" />
              <h1 className="ml-3 text-2xl font-bold text-gray-900">
                TechFormersAI
              </h1>
              <span className="ml-3 text-sm text-gray-500">
                Federated Fraud Detection Platform
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Connection Status */}
              <div className="flex items-center">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                }`} />
                <span className="text-sm text-gray-600">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              
              {/* Notifications */}
              {notifications.length > 0 && (
                <div className="relative">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {notifications.length}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <nav className="w-64 bg-white shadow-sm min-h-screen">
          <div className="p-4">
            <ul className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === item.id
                          ? 'bg-primary-100 text-primary-700'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="mr-3 h-5 w-5" />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Notifications Panel */}
      {notifications.length > 0 && (
        <div className="fixed top-20 right-4 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Fraud Alerts</h3>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.map((notification, index) => (
              <div key={index} className="p-4 border-b border-gray-100 last:border-b-0">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-red-500 mr-3 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {notification.type}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(notification.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
