import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Network, 
  TrendingUp,
  Activity,
  Shield,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { federatedLearningAPI } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const FederatedLearning = () => {
  const [globalModel, setGlobalModel] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trainingRounds, setTrainingRounds] = useState([]);

  useEffect(() => {
    fetchFederatedData();
    // Simulate training rounds
    generateTrainingRounds();
  }, []);

  const fetchFederatedData = async () => {
    try {
      const [statusData, nodesData] = await Promise.all([
        federatedLearningAPI.getStatus(),
        federatedLearningAPI.getNodes()
      ]);
      
      setGlobalModel(statusData.globalModel);
      setNodes(nodesData);
    } catch (error) {
      console.error('Error fetching federated data:', error);
    }
  };

  const generateTrainingRounds = () => {
    const rounds = Array.from({ length: 20 }, (_, i) => ({
      round: i + 1,
      accuracy: 0.75 + (i * 0.01) + Math.random() * 0.02,
      precision: 0.72 + (i * 0.01) + Math.random() * 0.02,
      recall: 0.78 + (i * 0.01) + Math.random() * 0.02,
      f1Score: 0.75 + (i * 0.01) + Math.random() * 0.02,
      timestamp: new Date(Date.now() - (19 - i) * 24 * 60 * 60 * 1000)
    }));
    setTrainingRounds(rounds);
  };

  const startFederatedTraining = async () => {
    setLoading(true);
    try {
      // Simulate federated training
      await new Promise(resolve => setTimeout(resolve, 2000));
      await fetchFederatedData();
    } catch (error) {
      console.error('Error starting training:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNodeStatusColor = (node) => {
    if (node.trustScore >= 0.9) return 'text-green-600';
    if (node.trustScore >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getNodeStatusIcon = (node) => {
    if (node.trustScore >= 0.9) return CheckCircle;
    if (node.trustScore >= 0.7) return Clock;
    return AlertTriangle;
  };

  const modelMetrics = [
    {
      title: 'Global Accuracy',
      value: globalModel ? `${(globalModel.accuracy * 100).toFixed(2)}%` : '0%',
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Precision',
      value: globalModel ? `${(globalModel.precision * 100).toFixed(2)}%` : '0%',
      icon: Shield,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Recall',
      value: globalModel ? `${(globalModel.recall * 100).toFixed(2)}%` : '0%',
      icon: Activity,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'F1 Score',
      value: globalModel ? `${(globalModel.f1Score * 100).toFixed(2)}%` : '0%',
      icon: Network,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Federated Learning Network
              </h1>
              <p className="text-gray-600">
                Distributed AI model training across multiple bank nodes
              </p>
            </div>
          </div>
          <button
            onClick={startFederatedTraining}
            disabled={loading}
            className="btn-primary flex items-center"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Training...
              </>
            ) : (
              <>
                <Activity className="h-4 w-4 mr-2" />
                Start Training Round
              </>
            )}
          </button>
        </div>
      </div>

      {/* Global Model Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {modelMetrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {metric.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {metric.value}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${metric.bgColor}`}>
                  <Icon className={`h-6 w-6 ${metric.color}`} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Training Progress */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Training Progress
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trainingRounds}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="round" />
              <YAxis domain={[0.7, 1]} />
              <Tooltip 
                formatter={(value) => [`${(value * 100).toFixed(2)}%`, '']}
              />
              <Line 
                type="monotone" 
                dataKey="accuracy" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Accuracy"
              />
              <Line 
                type="monotone" 
                dataKey="precision" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Precision"
              />
              <Line 
                type="monotone" 
                dataKey="recall" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                name="Recall"
              />
              <Line 
                type="monotone" 
                dataKey="f1Score" 
                stroke="#6366f1" 
                strokeWidth={2}
                name="F1 Score"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Node Performance */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Node Performance
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={nodes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="transactionCount" fill="#3b82f6" name="Transactions" />
              <Bar dataKey="fraudDetected" fill="#ef4444" name="Fraud Detected" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Federated Nodes */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Federated Learning Nodes
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {nodes.map((node, index) => {
            const StatusIcon = getNodeStatusIcon(node);
            return (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{node.name}</h4>
                  <StatusIcon className={`h-5 w-5 ${getNodeStatusColor(node)}`} />
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Region:</span>
                    <span className="font-medium">{node.region}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Trust Score:</span>
                    <span className={`font-medium ${getNodeStatusColor(node)}`}>
                      {(node.trustScore * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Transactions:</span>
                    <span className="font-medium">{node.transactionCount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Fraud Detected:</span>
                    <span className="font-medium text-red-600">{node.fraudDetected}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Model Version:</span>
                    <span className="font-medium">{node.modelVersion}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Training Rounds:</span>
                    <span className="font-medium">{node.federatedRounds}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Last Update:</span>
                    <span>{new Date(node.lastUpdate).toLocaleDateString()}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Federated Learning Process */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Federated Learning Process
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Local Training</h4>
            <p className="text-sm text-gray-600">
              Each bank node trains its local model on private transaction data
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Network className="h-8 w-8 text-green-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Model Aggregation</h4>
            <p className="text-sm text-gray-600">
              Global model is updated by aggregating local model parameters
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Privacy Preserved</h4>
            <p className="text-sm text-gray-600">
              Raw data never leaves individual nodes, ensuring privacy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FederatedLearning;
