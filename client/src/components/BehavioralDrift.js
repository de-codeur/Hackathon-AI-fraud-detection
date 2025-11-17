import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  Activity,
  Clock,
  Brain,
  BarChart3,
  RefreshCw
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ScatterChart, Scatter } from 'recharts';

const BehavioralDrift = () => {
  const [userId, setUserId] = useState('');
  const [driftData, setDriftData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [simulationActive, setSimulationActive] = useState(false);
  const [behavioralHistory, setBehavioralHistory] = useState([]);
  const [timeSeriesData, setTimeSeriesData] = useState([]);

  useEffect(() => {
    generateTimeSeriesData();
  }, []);

  const generateTimeSeriesData = () => {
    const data = [];
    const baseAmount = 1000;
    const baseTime = 14; // 2 PM
    
    for (let i = 0; i < 30; i++) {
      const day = i;
      const normalAmount = baseAmount + Math.random() * 200 - 100;
      const normalTime = baseTime + Math.random() * 2 - 1;
      
      // Introduce drift after day 20
      const driftFactor = day > 20 ? (day - 20) * 0.1 : 0;
      
      data.push({
        day: day + 1,
        amount: normalAmount + (driftFactor * 500),
        time: normalTime + (driftFactor * 4),
        location: Math.random() < 0.1 + driftFactor ? 'foreign' : 'domestic',
        velocity: Math.random() * 3 + 1 + driftFactor,
        driftScore: driftFactor,
        isAnomaly: driftFactor > 0.3
      });
    }
    
    setTimeSeriesData(data);
  };

  const analyzeBehavioralDrift = async () => {
    if (!userId) {
      alert('Please enter a User ID');
      return;
    }

    setLoading(true);
    try {
      // Simulate LSTM analysis
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const recentData = timeSeriesData.slice(-10);
      const avgAmount = recentData.reduce((sum, d) => sum + d.amount, 0) / recentData.length;
      const avgTime = recentData.reduce((sum, d) => sum + d.time, 0) / recentData.length;
      const foreignRatio = recentData.filter(d => d.location === 'foreign').length / recentData.length;
      
      const currentData = recentData[recentData.length - 1];
      const amountDrift = Math.abs(currentData.amount - avgAmount) / avgAmount;
      const timeDrift = Math.abs(currentData.time - avgTime) / 24;
      const locationDrift = Math.abs((currentData.location === 'foreign' ? 1 : 0) - foreignRatio);
      
      const totalDrift = (amountDrift + timeDrift + locationDrift) / 3;
      
      const result = {
        userId,
        drift: totalDrift > 0.3,
        confidence: Math.min(totalDrift, 1),
        factors: {
          amountDrift: amountDrift,
          timeDrift: timeDrift,
          locationDrift: locationDrift
        },
        recommendations: [],
        timestamp: new Date()
      };

      if (result.drift) {
        result.recommendations.push('Behavioral anomaly detected - additional verification recommended');
        if (amountDrift > 0.5) {
          result.recommendations.push('Unusual transaction amount pattern');
        }
        if (timeDrift > 0.3) {
          result.recommendations.push('Transaction timing deviation from normal pattern');
        }
        if (locationDrift > 0.4) {
          result.recommendations.push('Unusual location pattern detected');
        }
      }

      setDriftData(result);
      setBehavioralHistory(prev => [result, ...prev.slice(0, 9)]);
    } catch (error) {
      console.error('Error analyzing behavioral drift:', error);
      alert('Error analyzing behavioral drift');
    } finally {
      setLoading(false);
    }
  };

  const startSimulation = () => {
    setSimulationActive(true);
    
    // Simulate real-time behavioral monitoring
    const interval = setInterval(() => {
      const randomUser = `user-${Math.floor(Math.random() * 1000)}`;
      const randomDrift = Math.random();
      
      const simulationResult = {
        userId: randomUser,
        drift: randomDrift > 0.7,
        confidence: randomDrift,
        factors: {
          amountDrift: Math.random() * 0.8,
          timeDrift: Math.random() * 0.6,
          locationDrift: Math.random() * 0.7
        },
        timestamp: new Date()
      };

      setBehavioralHistory(prev => [simulationResult, ...prev.slice(0, 9)]);
    }, 3000);

    setTimeout(() => {
      clearInterval(interval);
      setSimulationActive(false);
    }, 30000);
  };

  const getDriftColor = (drift) => {
    if (drift) return 'text-red-600';
    return 'text-green-600';
  };

  const getDriftIcon = (drift) => {
    return drift ? AlertTriangle : Activity;
  };

  const driftMetrics = [
    {
      title: 'Total Analyses',
      value: behavioralHistory.length,
      icon: BarChart3,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Drift Detected',
      value: behavioralHistory.filter(h => h.drift).length,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      title: 'Avg Confidence',
      value: behavioralHistory.length > 0 
        ? `${(behavioralHistory.reduce((sum, h) => sum + h.confidence, 0) / behavioralHistory.length * 100).toFixed(1)}%`
        : '0%',
      icon: Brain,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Normal Patterns',
      value: behavioralHistory.filter(h => !h.drift).length,
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Brain className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                LSTM Behavioral Drift Detection
              </h1>
              <p className="text-gray-600">
                Deep learning analysis of user behavior patterns and anomalies
              </p>
            </div>
          </div>
          <button
            onClick={startSimulation}
            disabled={simulationActive}
            className="btn-primary flex items-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            {simulationActive ? 'Simulating...' : 'Start Simulation'}
          </button>
        </div>
      </div>

      {/* Input Form */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Behavioral Analysis
        </h2>
        
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              User ID
            </label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Enter user ID for behavioral analysis"
            />
          </div>
          <div className="mt-6">
            <button
              onClick={analyzeBehavioralDrift}
              disabled={loading}
              className="btn-primary flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Analyze Behavior
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {driftMetrics.map((metric, index) => {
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
        {/* Behavioral Time Series */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Behavioral Time Series Analysis
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="amount" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Transaction Amount"
              />
              <Line 
                type="monotone" 
                dataKey="time" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Transaction Time"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Drift Factors */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Drift Factor Analysis
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={timeSeriesData.slice(-10)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="driftScore" fill="#ef4444" name="Drift Score" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Current Analysis Result */}
      {driftData && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-lg shadow-sm p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Behavioral Drift Analysis Result
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="text-center mb-6">
                <div className={`text-4xl font-bold ${getDriftColor(driftData.drift)}`}>
                  {driftData.drift ? 'DRIFT DETECTED' : 'NORMAL BEHAVIOR'}
                </div>
                <div className="text-lg text-gray-700 mt-2">
                  Confidence: {(driftData.confidence * 100).toFixed(1)}%
                </div>
                <div className="flex items-center justify-center mt-2">
                  {React.createElement(getDriftIcon(driftData.drift), {
                    className: `h-8 w-8 ${getDriftColor(driftData.drift)}`
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">User ID:</span>
                  <span className="font-medium">{driftData.userId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Analysis Time:</span>
                  <span className="font-medium">
                    {new Date(driftData.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-3">
                Drift Factors
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount Drift:</span>
                  <span className="font-medium">
                    {(driftData.factors.amountDrift * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time Drift:</span>
                  <span className="font-medium">
                    {(driftData.factors.timeDrift * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Location Drift:</span>
                  <span className="font-medium">
                    {(driftData.factors.locationDrift * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              {driftData.recommendations.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3">
                    Recommendations
                  </h4>
                  <ul className="space-y-2">
                    {driftData.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start">
                        <AlertTriangle className="h-4 w-4 text-yellow-500 mr-2 mt-0.5" />
                        <span className="text-sm text-gray-700">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* LSTM Architecture Info */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          LSTM Neural Network Architecture
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Brain className="h-8 w-8 text-blue-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Sequence Learning</h4>
            <p className="text-sm text-gray-600">
              LSTM networks learn temporal patterns in user transaction sequences
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Pattern Recognition</h4>
            <p className="text-sm text-gray-600">
              Identifies normal behavioral patterns and detects deviations over time
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="h-8 w-8 text-purple-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Anomaly Detection</h4>
            <p className="text-sm text-gray-600">
              Flags unusual patterns that may indicate fraudulent activity or account takeover
            </p>
          </div>
        </div>
      </div>

      {/* Analysis History */}
      {behavioralHistory.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Behavioral Analyses
          </h3>
          <div className="space-y-3">
            {behavioralHistory.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{item.userId}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${getDriftColor(item.drift)}`}>
                    {item.drift ? 'DRIFT' : 'NORMAL'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {(item.confidence * 100).toFixed(1)}% confidence
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BehavioralDrift;
