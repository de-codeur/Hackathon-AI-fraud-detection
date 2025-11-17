import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Calculator, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { trustScoreAPI } from '../services/api';

const TrustScoreInterface = () => {
  const [formData, setFormData] = useState({
    userId: '',
    amount: '',
    merchant: '',
    location: '',
    timeOfDay: '',
    isWeekend: false,
    isForeign: false,
    velocity: 1
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const calculateTrustScore = async () => {
    if (!formData.userId || !formData.amount) {
      alert('Please fill in User ID and Amount');
      return;
    }

    setLoading(true);
    try {
      const transaction = {
        amount: parseFloat(formData.amount),
        merchant: formData.merchant,
        location: formData.location,
        timeOfDay: formData.timeOfDay,
        isWeekend: formData.isWeekend,
        isForeign: formData.isForeign,
        velocity: parseInt(formData.velocity)
      };

      const response = await trustScoreAPI.calculate(formData.userId, transaction);
      setResult(response);
      
      // Add to history
      setHistory(prev => [response, ...prev.slice(0, 9)]);
    } catch (error) {
      console.error('Error calculating trust score:', error);
      alert('Error calculating trust score');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (score) => {
    if (score >= 0.7) return 'text-green-600';
    if (score >= 0.4) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRiskLevel = (score) => {
    if (score >= 0.7) return 'Low Risk';
    if (score >= 0.4) return 'Medium Risk';
    return 'High Risk';
  };

  const getRiskIcon = (score) => {
    if (score >= 0.7) return CheckCircle;
    if (score >= 0.4) return Clock;
    return AlertTriangle;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center">
          <Shield className="h-8 w-8 text-primary-600 mr-3" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Trust Score API Interface
            </h1>
            <p className="text-gray-600">
              GBM-powered real-time fraud scoring with behavioral analysis
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Transaction Details
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                User ID
              </label>
              <input
                type="text"
                name="userId"
                value={formData.userId}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter user ID"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount ($)
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter transaction amount"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Merchant
              </label>
              <input
                type="text"
                name="merchant"
                value={formData.merchant}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter merchant name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <select
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select location</option>
                <option value="domestic">Domestic</option>
                <option value="international">International</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time of Day
              </label>
              <select
                name="timeOfDay"
                value={formData.timeOfDay}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select time</option>
                <option value="morning">Morning (6AM-12PM)</option>
                <option value="afternoon">Afternoon (12PM-6PM)</option>
                <option value="evening">Evening (6PM-12AM)</option>
                <option value="night">Night (12AM-6AM)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Transaction Velocity (per hour)
              </label>
              <input
                type="number"
                name="velocity"
                value={formData.velocity}
                onChange={handleInputChange}
                min="1"
                max="20"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isWeekend"
                  checked={formData.isWeekend}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Weekend Transaction</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isForeign"
                  checked={formData.isForeign}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Foreign Transaction</span>
              </label>
            </div>

            <button
              onClick={calculateTrustScore}
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Calculating...
                </>
              ) : (
                <>
                  <Calculator className="h-4 w-4 mr-2" />
                  Calculate Trust Score
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          {/* Current Result */}
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Trust Score Result
              </h2>
              
              <div className="text-center mb-6">
                <div className={`text-6xl font-bold ${getRiskColor(result.trustScore)}`}>
                  {(result.trustScore * 100).toFixed(1)}
                </div>
                <div className="text-2xl font-semibold text-gray-700 mt-2">
                  {getRiskLevel(result.trustScore)}
                </div>
                <div className="flex items-center justify-center mt-2">
                  {React.createElement(getRiskIcon(result.trustScore), {
                    className: `h-6 w-6 ${getRiskColor(result.trustScore)}`
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">User ID:</span>
                  <span className="font-medium">{result.userId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Risk Level:</span>
                  <span className={`font-medium ${getRiskColor(result.trustScore)}`}>
                    {result.riskLevel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Behavioral Drift:</span>
                  <span className={`font-medium ${
                    result.behavioralDrift.drift ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {result.behavioralDrift.drift ? 'Detected' : 'Normal'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Confidence:</span>
                  <span className="font-medium">
                    {(result.behavioralDrift.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              </div>

              {result.recommendations.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Recommendations
                  </h3>
                  <ul className="space-y-2">
                    {result.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start">
                        <AlertTriangle className="h-4 w-4 text-yellow-500 mr-2 mt-0.5" />
                        <span className="text-sm text-gray-700">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Recent Calculations
              </h2>
              <div className="space-y-3">
                {history.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{item.userId}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${getRiskColor(item.trustScore)}`}>
                        {(item.trustScore * 100).toFixed(1)}
                      </p>
                      <p className="text-sm text-gray-600">{item.riskLevel}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TrustScoreInterface;
