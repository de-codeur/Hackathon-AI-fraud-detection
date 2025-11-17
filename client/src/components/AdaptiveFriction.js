import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  Smartphone,
  Fingerprint,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Settings,
  Play
} from 'lucide-react';
import { adaptiveFrictionAPI } from '../services/api';

const AdaptiveFriction = () => {
  const [transaction, setTransaction] = useState({
    userId: '',
    amount: '',
    merchant: '',
    location: '',
    isWeekend: false,
    isForeign: false,
    velocity: 1
  });

  const [trustScore, setTrustScore] = useState(0.5);
  const [frictionResult, setFrictionResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [simulationActive, setSimulationActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [simulationHistory, setSimulationHistory] = useState([]);

  const frictionSteps = [
    { id: 'none', name: 'No Friction', icon: CheckCircle, color: 'text-green-600' },
    { id: 'low', name: 'SMS Confirmation', icon: Smartphone, color: 'text-blue-600' },
    { id: 'medium', name: 'OTP Verification', icon: Shield, color: 'text-yellow-600' },
    { id: 'high', name: 'Biometric + Manual Review', icon: Fingerprint, color: 'text-red-600' }
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTransaction(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const calculateFriction = async () => {
    if (!transaction.userId || !transaction.amount) {
      alert('Please fill in User ID and Amount');
      return;
    }

    setLoading(true);
    try {
      const result = await adaptiveFrictionAPI.getFrictionLevel(
        transaction.userId,
        transaction,
        trustScore
      );
      setFrictionResult(result);
      
      // Add to history
      setSimulationHistory(prev => [result, ...prev.slice(0, 9)]);
    } catch (error) {
      console.error('Error calculating friction:', error);
      alert('Error calculating friction level');
    } finally {
      setLoading(false);
    }
  };

  const startSimulation = () => {
    setSimulationActive(true);
    setCurrentStep(0);
    
    // Simulate different friction levels
    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= frictionSteps.length - 1) {
          clearInterval(interval);
          setSimulationActive(false);
          return 0;
        }
        return prev + 1;
      });
    }, 2000);
  };

  const getFrictionColor = (level) => {
    switch (level) {
      case 'none': return 'text-green-600';
      case 'low': return 'text-blue-600';
      case 'medium': return 'text-yellow-600';
      case 'high': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getFrictionIcon = (level) => {
    switch (level) {
      case 'none': return CheckCircle;
      case 'low': return Smartphone;
      case 'medium': return Shield;
      case 'high': return Fingerprint;
      default: return Settings;
    }
  };

  const getEstimatedDelay = (level) => {
    switch (level) {
      case 'none': return '0 seconds';
      case 'low': return '10-30 seconds';
      case 'medium': return '1-2 minutes';
      case 'high': return '5-10 minutes';
      default: return 'Unknown';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Settings className="h-8 w-8 text-primary-600 mr-3" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Adaptive Friction Flow
              </h1>
              <p className="text-gray-600">
                Dynamic security measures based on risk assessment
              </p>
            </div>
          </div>
          <button
            onClick={startSimulation}
            disabled={simulationActive}
            className="btn-primary flex items-center"
          >
            <Play className="h-4 w-4 mr-2" />
            Start Simulation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transaction Input */}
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
                value={transaction.userId}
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
                value={transaction.amount}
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
                value={transaction.merchant}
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
                value={transaction.location}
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
                Trust Score (0-1)
              </label>
              <input
                type="range"
                name="trustScore"
                min="0"
                max="1"
                step="0.1"
                value={trustScore}
                onChange={(e) => setTrustScore(parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>0 (High Risk)</span>
                <span className="font-medium">{(trustScore * 100).toFixed(0)}%</span>
                <span>1 (Low Risk)</span>
              </div>
            </div>

            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isWeekend"
                  checked={transaction.isWeekend}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Weekend Transaction</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isForeign"
                  checked={transaction.isForeign}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Foreign Transaction</span>
              </label>
            </div>

            <button
              onClick={calculateFriction}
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
                  <Shield className="h-4 w-4 mr-2" />
                  Calculate Friction Level
                </>
              )}
            </button>
          </div>
        </div>

        {/* Friction Result */}
        <div className="space-y-6">
          {/* Current Result */}
          {frictionResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-lg shadow-sm p-6"
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Friction Assessment
              </h2>
              
              <div className="text-center mb-6">
                <div className={`text-4xl font-bold ${getFrictionColor(frictionResult.frictionLevel)}`}>
                  {frictionResult.frictionLevel.toUpperCase()}
                </div>
                <div className="text-lg text-gray-700 mt-2">
                  Friction Level
                </div>
                <div className="flex items-center justify-center mt-2">
                  {React.createElement(getFrictionIcon(frictionResult.frictionLevel), {
                    className: `h-8 w-8 ${getFrictionColor(frictionResult.frictionLevel)}`
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">User ID:</span>
                  <span className="font-medium">{frictionResult.userId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estimated Delay:</span>
                  <span className="font-medium">{frictionResult.estimatedDelay}s</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Required Steps:</span>
                  <span className="font-medium">{frictionResult.prompts.length}</span>
                </div>
              </div>

              {frictionResult.prompts.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Required Verification Steps
                  </h3>
                  <ul className="space-y-2">
                    {frictionResult.prompts.map((prompt, index) => (
                      <li key={index} className="flex items-center">
                        <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                          <span className="text-xs font-bold text-primary-600">{index + 1}</span>
                        </div>
                        <span className="text-gray-700">{prompt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}

          {/* Simulation */}
          {simulationActive && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Friction Flow Simulation
              </h2>
              
              <div className="space-y-4">
                {frictionSteps.map((step, index) => {
                  const isActive = index === currentStep;
                  const isCompleted = index < currentStep;
                  const Icon = step.icon;
                  
                  return (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ 
                        opacity: isActive ? 1 : isCompleted ? 0.7 : 0.4,
                        x: 0,
                        scale: isActive ? 1.05 : 1
                      }}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        isActive 
                          ? 'border-primary-300 bg-primary-50' 
                          : isCompleted 
                            ? 'border-green-300 bg-green-50' 
                            : 'border-gray-200 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`p-2 rounded-full mr-3 ${
                          isActive 
                            ? 'bg-primary-100' 
                            : isCompleted 
                              ? 'bg-green-100' 
                              : 'bg-gray-100'
                        }`}>
                          <Icon className={`h-5 w-5 ${
                            isActive 
                              ? 'text-primary-600' 
                              : isCompleted 
                                ? 'text-green-600' 
                                : 'text-gray-400'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{step.name}</h3>
                          <p className="text-sm text-gray-600">
                            {getEstimatedDelay(step.id)}
                          </p>
                        </div>
                        {isActive && (
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600"></div>
                        )}
                        {isCompleted && (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Friction Levels Overview */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Friction Levels Overview
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {frictionSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.id} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center mb-3">
                  <div className={`p-2 rounded-full mr-3 ${step.color.replace('text-', 'bg-').replace('-600', '-100')}`}>
                    <Icon className={`h-5 w-5 ${step.color}`} />
                  </div>
                  <h4 className="font-semibold text-gray-900">{step.name}</h4>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  {getEstimatedDelay(step.id)}
                </p>
                <div className="text-xs text-gray-500">
                  {step.id === 'none' && 'No additional verification required'}
                  {step.id === 'low' && 'SMS confirmation sent to registered phone'}
                  {step.id === 'medium' && 'One-time password verification required'}
                  {step.id === 'high' && 'Biometric authentication + manual review'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* History */}
      {simulationHistory.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Friction Assessments
          </h3>
          <div className="space-y-3">
            {simulationHistory.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{item.userId}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${getFrictionColor(item.frictionLevel)}`}>
                    {item.frictionLevel.toUpperCase()}
                  </p>
                  <p className="text-sm text-gray-600">
                    {item.prompts.length} steps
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

export default AdaptiveFriction;
