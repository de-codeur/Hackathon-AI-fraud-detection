import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  Shield, 
  AlertTriangle,
  Activity,
  Users,
  DollarSign,
  Clock
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const [metrics, setMetrics] = useState({
    totalTransactions: 0,
    fraudDetected: 0,
    trustScoreAvg: 0,
    activeNodes: 0,
    complianceScore: 0,
    falsePositives: 0
  });

  const [chartData, setChartData] = useState([]);
  const [fraudTrends, setFraudTrends] = useState([]);
  const [nodeStatus, setNodeStatus] = useState([]);

  useEffect(() => {
    // Simulate real-time data updates
    const interval = setInterval(() => {
      setMetrics(prev => ({
        totalTransactions: prev.totalTransactions + Math.floor(Math.random() * 10),
        fraudDetected: prev.fraudDetected + (Math.random() < 0.1 ? 1 : 0),
        trustScoreAvg: 0.75 + Math.random() * 0.2,
        activeNodes: 4,
        complianceScore: 0.85 + Math.random() * 0.1,
        falsePositives: prev.falsePositives + (Math.random() < 0.05 ? 1 : 0)
      }));

      // Update chart data
      const now = new Date();
      const newDataPoint = {
        time: now.toLocaleTimeString(),
        transactions: Math.floor(Math.random() * 100) + 50,
        fraud: Math.floor(Math.random() * 5),
        trustScore: 0.7 + Math.random() * 0.3
      };
      
      setChartData(prev => [...prev.slice(-19), newDataPoint]);
      
      // Update fraud trends
      const fraudData = Array.from({ length: 7 }, (_, i) => ({
        day: `Day ${i + 1}`,
        fraud: Math.floor(Math.random() * 20) + 5,
        prevented: Math.floor(Math.random() * 15) + 10
      }));
      setFraudTrends(fraudData);

      // Update node status
      const nodes = [
        { name: 'Bank-001', status: 'active', transactions: Math.floor(Math.random() * 1000) + 500 },
        { name: 'Bank-002', status: 'active', transactions: Math.floor(Math.random() * 1000) + 500 },
        { name: 'Bank-003', status: 'warning', transactions: Math.floor(Math.random() * 1000) + 500 },
        { name: 'Bank-004', status: 'active', transactions: Math.floor(Math.random() * 1000) + 500 }
      ];
      setNodeStatus(nodes);

    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const metricCards = [
    {
      title: 'Total Transactions',
      value: metrics.totalTransactions.toLocaleString(),
      icon: DollarSign,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      trend: '+12.5%'
    },
    {
      title: 'Fraud Detected',
      value: metrics.fraudDetected,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      trend: '-8.2%'
    },
    {
      title: 'Avg Trust Score',
      value: (metrics.trustScoreAvg * 100).toFixed(1) + '%',
      icon: Shield,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      trend: '+2.1%'
    },
    {
      title: 'Active Nodes',
      value: metrics.activeNodes,
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      trend: '100%'
    },
    {
      title: 'Compliance Score',
      value: (metrics.complianceScore * 100).toFixed(1) + '%',
      icon: Activity,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100',
      trend: '+1.5%'
    },
    {
      title: 'False Positives',
      value: metrics.falsePositives,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      trend: '-15.3%'
    }
  ];

  const pieData = [
    { name: 'Low Risk', value: 65, color: '#10b981' },
    { name: 'Medium Risk', value: 25, color: '#f59e0b' },
    { name: 'High Risk', value: 10, color: '#ef4444' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          TechFormersAI Dashboard
        </h1>
        <p className="text-gray-600">
          Real-time fraud detection and trust management across federated banking network
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metricCards.map((metric, index) => {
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
                  <p className="text-sm text-green-600 flex items-center mt-1">
                    <TrendingUp className="h-4 w-4 mr-1" />
                    {metric.trend}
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

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Transactions */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Real-time Transaction Flow
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="transactions" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Transactions"
              />
              <Line 
                type="monotone" 
                dataKey="fraud" 
                stroke="#ef4444" 
                strokeWidth={2}
                name="Fraud Attempts"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Fraud Trends */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Fraud Detection Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={fraudTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="fraud" fill="#ef4444" name="Fraud Detected" />
              <Bar dataKey="prevented" fill="#10b981" name="Fraud Prevented" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Risk Distribution and Node Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Risk Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {pieData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div 
                    className="w-3 h-3 rounded-full mr-2" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Node Status */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Federated Node Status
          </h3>
          <div className="space-y-4">
            {nodeStatus.map((node, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-3 ${
                    node.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'
                  }`} />
                  <span className="font-medium text-gray-900">{node.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">
                    {node.transactions.toLocaleString()} transactions
                  </p>
                  <p className={`text-xs ${
                    node.status === 'active' ? 'text-green-600' : 'text-yellow-600'
                  }`}>
                    {node.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
