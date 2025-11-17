import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Network, 
  AlertTriangle,
  Users,
  DollarSign,
  Activity,
  Eye,
  EyeOff,
  RefreshCw
} from 'lucide-react';
import { fraudNetworksAPI } from '../services/api';

const FraudNetworkDetection = () => {
  const [networks, setNetworks] = useState([]);
  const [selectedNetwork, setSelectedNetwork] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [simulationData, setSimulationData] = useState([]);
  const svgRef = useRef(null);

  useEffect(() => {
    fetchNetworks();
    generateSimulationData();
  }, []);

  const fetchNetworks = async () => {
    try {
      const data = await fraudNetworksAPI.getNetworks();
      setNetworks(data);
      if (data.length > 0) {
        setSelectedNetwork(data[0]);
      }
    } catch (error) {
      console.error('Error fetching networks:', error);
    }
  };

  const generateSimulationData = () => {
    // Generate synthetic network data for visualization
    const nodes = [];
    const edges = [];
    
    // Create central fraud ring
    const centerNode = {
      id: 'center',
      x: 300,
      y: 200,
      type: 'fraud-ring',
      risk: 'high',
      amount: 500000
    };
    nodes.push(centerNode);

    // Create connected accounts
    for (let i = 0; i < 15; i++) {
      const angle = (i / 15) * 2 * Math.PI;
      const radius = 100 + Math.random() * 50;
      const node = {
        id: `node-${i}`,
        x: 300 + Math.cos(angle) * radius,
        y: 200 + Math.sin(angle) * radius,
        type: i < 5 ? 'fraud-account' : 'suspicious-account',
        risk: i < 5 ? 'high' : i < 10 ? 'medium' : 'low',
        amount: Math.floor(Math.random() * 100000) + 10000
      };
      nodes.push(node);

      // Create edges
      if (i < 8) {
        edges.push({
          id: `edge-${i}`,
          source: 'center',
          target: `node-${i}`,
          weight: Math.random() * 0.8 + 0.2,
          type: 'transaction'
        });
      }

      // Create some inter-connections
      if (i > 0 && Math.random() < 0.3) {
        edges.push({
          id: `edge-inter-${i}`,
          source: `node-${i - 1}`,
          target: `node-${i}`,
          weight: Math.random() * 0.6 + 0.1,
          type: 'transfer'
        });
      }
    }

    setSimulationData({ nodes, edges });
  };

  const refreshNetworks = async () => {
    setLoading(true);
    try {
      await fetchNetworks();
      generateSimulationData();
    } catch (error) {
      console.error('Error refreshing networks:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getNodeSize = (amount) => {
    return Math.max(8, Math.min(20, Math.sqrt(amount) / 100));
  };

  const renderNetworkVisualization = () => {
    if (!simulationData.nodes) return null;

    return (
      <svg
        ref={svgRef}
        width="100%"
        height="500"
        className="border border-gray-200 rounded-lg bg-gray-50"
        viewBox="0 0 600 400"
      >
        {/* Render edges */}
        {simulationData.edges.map((edge) => {
          const sourceNode = simulationData.nodes.find(n => n.id === edge.source);
          const targetNode = simulationData.nodes.find(n => n.id === edge.target);
          
          if (!sourceNode || !targetNode) return null;

          return (
            <line
              key={edge.id}
              x1={sourceNode.x}
              y1={sourceNode.y}
              x2={targetNode.x}
              y2={targetNode.y}
              stroke={getRiskColor(edge.source === 'center' ? 'high' : 'medium')}
              strokeWidth={edge.weight * 3}
              opacity={0.6}
              className="network-edge"
            />
          );
        })}

        {/* Render nodes */}
        {simulationData.nodes.map((node) => (
          <g key={node.id}>
            <circle
              cx={node.x}
              cy={node.y}
              r={getNodeSize(node.amount)}
              fill={getRiskColor(node.risk)}
              stroke="white"
              strokeWidth="2"
              className="network-node cursor-pointer"
              onClick={() => {
                // Handle node click
                console.log('Node clicked:', node);
              }}
            />
            {showLabels && (
              <text
                x={node.x}
                y={node.y - getNodeSize(node.amount) - 5}
                textAnchor="middle"
                fontSize="10"
                fill="#374151"
                className="pointer-events-none"
              >
                {node.id}
              </text>
            )}
          </g>
        ))}
      </svg>
    );
  };

  const networkMetrics = [
    {
      title: 'Active Networks',
      value: networks.length,
      icon: Network,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      title: 'Total Nodes',
      value: networks.reduce((sum, net) => sum + net.nodes, 0),
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Total Amount',
      value: `$${networks.reduce((sum, net) => sum + net.totalAmount, 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'High Risk Networks',
      value: networks.filter(net => net.riskLevel === 'High').length,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Network className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Fraud Network Detection
              </h1>
              <p className="text-gray-600">
                GNN-ready architecture for network-level fraud detection
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowLabels(!showLabels)}
              className="btn-secondary flex items-center"
            >
              {showLabels ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
              {showLabels ? 'Hide Labels' : 'Show Labels'}
            </button>
            <button
              onClick={refreshNetworks}
              disabled={loading}
              className="btn-primary flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Refreshing...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {networkMetrics.map((metric, index) => {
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

      {/* Network Visualization */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Fraud Network Visualization
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
              High Risk
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
              Medium Risk
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
              Low Risk
            </div>
          </div>
        </div>
        
        <div className="mb-4 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center">
            <Activity className="h-5 w-5 text-blue-600 mr-2" />
            <div>
              <p className="text-sm font-medium text-blue-900">
                GNN-Ready Architecture
              </p>
              <p className="text-sm text-blue-700">
                This visualization represents the graph structure that will be processed by Graph Neural Networks for advanced fraud detection.
              </p>
            </div>
          </div>
        </div>

        {renderNetworkVisualization()}
      </div>

      {/* Network Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Networks List */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Detected Networks
          </h3>
          <div className="space-y-3">
            {networks.map((network, index) => (
              <div
                key={network.id}
                onClick={() => setSelectedNetwork(network)}
                className={`p-4 rounded-lg cursor-pointer transition-colors ${
                  selectedNetwork?.id === network.id 
                    ? 'bg-primary-50 border-2 border-primary-200' 
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">{network.name}</h4>
                    <p className="text-sm text-gray-600">
                      {network.nodes} nodes • {network.transactions} transactions
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${
                      network.riskLevel === 'High' ? 'text-red-600' :
                      network.riskLevel === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {network.riskLevel}
                    </p>
                    <p className="text-sm text-gray-600">
                      ${network.totalAmount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Network Details */}
        {selectedNetwork && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Network Details - {selectedNetwork.name}
            </h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Risk Level</p>
                  <p className={`text-lg font-bold ${
                    selectedNetwork.riskLevel === 'High' ? 'text-red-600' :
                    selectedNetwork.riskLevel === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {selectedNetwork.riskLevel}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedNetwork.status}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="text-lg font-bold text-gray-900">
                    ${selectedNetwork.totalAmount.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Transactions</p>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedNetwork.transactions}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-red-50 rounded-lg">
                <div className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
                  <div>
                    <p className="text-sm font-medium text-red-900">
                      Detected On
                    </p>
                    <p className="text-sm text-red-700">
                      {new Date(selectedNetwork.detectedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* GNN Architecture Info */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Graph Neural Network Architecture
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Network className="h-8 w-8 text-blue-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Graph Construction</h4>
            <p className="text-sm text-gray-600">
              Transform transaction data into graph structures with nodes as accounts and edges as relationships
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Activity className="h-8 w-8 text-green-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Feature Learning</h4>
            <p className="text-sm text-gray-600">
              GNN layers learn node embeddings that capture complex fraud patterns and network behaviors
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="h-8 w-8 text-purple-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Fraud Detection</h4>
            <p className="text-sm text-gray-600">
              Classify nodes and edges to identify fraud rings, money laundering, and suspicious patterns
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FraudNetworkDetection;
