import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Trust Score API
export const trustScoreAPI = {
  calculate: async (userId, transaction) => {
    const response = await api.post('/trust-score', { userId, transaction });
    return response.data;
  },
};

// Compliance API
export const complianceAPI = {
  getReports: async () => {
    const response = await api.get('/compliance/reports');
    return response.data;
  },
  generateReport: async () => {
    const response = await api.post('/compliance/generate-report');
    return response.data;
  },
};

// Federated Learning API
export const federatedLearningAPI = {
  getStatus: async () => {
    const response = await api.get('/federated-learning/status');
    return response.data;
  },
  getNodes: async () => {
    const response = await api.get('/federated-learning/nodes');
    return response.data;
  },
};

// Fraud Networks API
export const fraudNetworksAPI = {
  getNetworks: async () => {
    const response = await api.get('/fraud-networks');
    return response.data;
  },
};

// Adaptive Friction API
export const adaptiveFrictionAPI = {
  getFrictionLevel: async (userId, transaction, trustScore) => {
    const response = await api.post('/adaptive-friction', {
      userId,
      transaction,
      trustScore,
    });
    return response.data;
  },
};

export default api;
