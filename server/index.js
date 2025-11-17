const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const { v4: uuidv4 } = require('uuid');
const moment = require('moment');
const _ = require('lodash');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory data stores (in production, use proper databases)
const transactions = [];
const trustScores = new Map();
const bankNodes = new Map();
const fraudNetworks = [];
const auditReports = [];
const simulationData = {
  isRunning: false,
  speed: 1000,
  fraudProbability: 0.1,
  totalTransactions: 0,
  fraudTransactions: 0,
  alerts: []
};

// Initialize bank nodes
const initializeBankNodes = () => {
  const nodeIds = ['bank-001', 'bank-002', 'bank-003', 'bank-004'];
  nodeIds.forEach(nodeId => {
    bankNodes.set(nodeId, {
      id: nodeId,
      name: `Bank ${nodeId.split('-')[1]}`,
      region: ['North', 'South', 'East', 'West'][Math.floor(Math.random() * 4)],
      trustScore: 0.85 + Math.random() * 0.1,
      transactionCount: Math.floor(Math.random() * 1000) + 500,
      fraudDetected: Math.floor(Math.random() * 50) + 10,
      lastUpdate: new Date(),
      modelVersion: '1.2.3',
      federatedRounds: Math.floor(Math.random() * 20) + 5
    });
  });
};

// GBM Trust Score Calculator (simplified simulation)
const calculateTrustScore = (transaction) => {
  const baseScore = 0.5;
  const amountFactor = Math.min(transaction.amount / 10000, 1) * 0.2;
  const timeFactor = transaction.isWeekend ? -0.1 : 0.1;
  const locationFactor = transaction.isForeign ? -0.15 : 0.05;
  const velocityFactor = transaction.velocity > 5 ? -0.2 : 0.1;

  return Math.max(0, Math.min(1, baseScore + amountFactor + timeFactor + locationFactor + velocityFactor));
};

// LSTM Behavioral Drift Detection (simplified simulation)
const detectBehavioralDrift = (userId, recentTransactions) => {
  if (recentTransactions.length < 10) return { drift: false, confidence: 0 };

  const avgAmount = _.meanBy(recentTransactions, 'amount');
  const avgTime = _.meanBy(recentTransactions, t => new Date(t.timestamp).getHours());
  const foreignRatio = recentTransactions.filter(t => t.isForeign).length / recentTransactions.length;

  const currentTransaction = recentTransactions[recentTransactions.length - 1];
  const amountDrift = Math.abs(currentTransaction.amount - avgAmount) / avgAmount;
  const timeDrift = Math.abs(new Date(currentTransaction.timestamp).getHours() - avgTime) / 24;
  const locationDrift = Math.abs((currentTransaction.isForeign ? 1 : 0) - foreignRatio);

  const totalDrift = (amountDrift + timeDrift + locationDrift) / 3;
  return {
    drift: totalDrift > 0.3,
    confidence: Math.min(totalDrift, 1),
    factors: { amountDrift, timeDrift, locationDrift }
  };
};

// Federated Learning Simulation
const simulateFederatedLearning = () => {
  const nodes = Array.from(bankNodes.values());
  const globalModel = {
    accuracy: 0.92 + Math.random() * 0.05,
    precision: 0.89 + Math.random() * 0.06,
    recall: 0.91 + Math.random() * 0.05,
    f1Score: 0.90 + Math.random() * 0.05,
    lastUpdate: new Date(),
    round: Math.floor(Math.random() * 50) + 1
  };

  return { globalModel, nodes };
};

// Generate fraud network data
const generateFraudNetwork = () => {
  const networks = [];
  for (let i = 0; i < 5; i++) {
    networks.push({
      id: `network-${i}`,
      name: `Fraud Ring ${i + 1}`,
      nodes: Math.floor(Math.random() * 20) + 5,
      transactions: Math.floor(Math.random() * 100) + 20,
      totalAmount: Math.floor(Math.random() * 1000000) + 100000,
      riskLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
      detectedAt: moment().subtract(Math.floor(Math.random() * 30), 'days').toDate(),
      status: ['Active', 'Investigated', 'Resolved'][Math.floor(Math.random() * 3)]
    });
  }
  return networks;
};

// Generate audit reports
const generateAuditReport = () => {
  return {
    id: uuidv4(),
    timestamp: new Date(),
    period: 'Last 30 days',
    totalTransactions: Math.floor(Math.random() * 100000) + 50000,
    fraudDetected: Math.floor(Math.random() * 500) + 100,
    falsePositives: Math.floor(Math.random() * 50) + 10,
    complianceScore: 0.85 + Math.random() * 0.1,
    recommendations: [
      'Increase monitoring for weekend transactions',
      'Review velocity thresholds for high-value transfers',
      'Implement additional biometric verification for foreign transactions'
    ],
    violations: Math.floor(Math.random() * 10) + 1,
    nextAudit: moment().add(30, 'days').toDate()
  };
};

// API Routes

// Trust Score API
app.post('/api/trust-score', (req, res) => {
  const { userId, transaction } = req.body;

  const trustScore = calculateTrustScore(transaction);
  const userTransactions = transactions.filter(t => t.userId === userId).slice(-20);
  const behavioralDrift = detectBehavioralDrift(userId, userTransactions);

  const result = {
    userId,
    trustScore,
    riskLevel: trustScore < 0.3 ? 'High' : trustScore < 0.7 ? 'Medium' : 'Low',
    behavioralDrift,
    timestamp: new Date(),
    recommendations: []
  };

  if (trustScore < 0.5) {
    result.recommendations.push('Additional verification required');
  }
  if (behavioralDrift.drift) {
    result.recommendations.push('Behavioral anomaly detected');
  }

  transactions.push({
    id: uuidv4(),
    userId,
    ...transaction,
    trustScore,
    timestamp: new Date()
  });

  res.json(result);
});

// Compliance Dashboard API
app.get('/api/compliance/reports', (req, res) => {
  const reports = auditReports.slice(-10);
  res.json(reports);
});

app.post('/api/compliance/generate-report', (req, res) => {
  const report = generateAuditReport();
  auditReports.push(report);
  res.json(report);
});

// Federated Learning API
app.get('/api/federated-learning/status', (req, res) => {
  const status = simulateFederatedLearning();
  res.json(status);
});

app.get('/api/federated-learning/nodes', (req, res) => {
  const nodes = Array.from(bankNodes.values());
  res.json(nodes);
});

// Fraud Network Detection API
app.get('/api/fraud-networks', (req, res) => {
  const networks = generateFraudNetwork();
  res.json(networks);
});

// Adaptive Friction API
app.post('/api/adaptive-friction', (req, res) => {
  const { userId, transaction, trustScore } = req.body;

  let frictionLevel = 'none';
  let prompts = [];

  if (trustScore < 0.3) {
    frictionLevel = 'high';
    prompts = ['OTP Verification', 'Biometric Authentication', 'Manual Review'];
  } else if (trustScore < 0.6) {
    frictionLevel = 'medium';
    prompts = ['OTP Verification'];
  } else if (trustScore < 0.8) {
    frictionLevel = 'low';
    prompts = ['SMS Confirmation'];
  }

  res.json({
    userId,
    frictionLevel,
    prompts,
    estimatedDelay: frictionLevel === 'high' ? 300 : frictionLevel === 'medium' ? 60 : 10,
    timestamp: new Date()
  });
});

// Simulation API
app.get('/api/simulation/status', (req, res) => {
  res.json(simulationData);
});

app.post('/api/simulation/start', (req, res) => {
  const { speed, fraudProbability } = req.body;
  simulationData.isRunning = true;
  simulationData.speed = speed || 1000;
  simulationData.fraudProbability = fraudProbability || 0.1;

  res.json({ success: true, message: 'Simulation started' });
});

app.post('/api/simulation/stop', (req, res) => {
  simulationData.isRunning = false;
  res.json({ success: true, message: 'Simulation stopped' });
});

app.get('/api/simulation/transactions', (req, res) => {
  const limit = parseInt(req.query.limit) || 100;
  res.json(transactions.slice(-limit));
});

app.post('/api/simulation/generate-batch', (req, res) => {
  const { count, fraudRatio } = req.body;
  const batchCount = count || 10;
  const fraudRate = fraudRatio || 0.2;

  const batchTransactions = [];
  for (let i = 0; i < batchCount; i++) {
    const transaction = generateSampleTransaction(fraudRate);
    transactions.push(transaction);
    batchTransactions.push(transaction);
  }

  simulationData.totalTransactions += batchCount;
  simulationData.fraudTransactions += batchTransactions.filter(t => t.fraudType !== 'NORMAL').length;

  res.json({ success: true, transactions: batchTransactions });
});

app.post('/api/simulation/fraud-scenario', (req, res) => {
  const { scenarioType } = req.body;
  const transaction = generateFraudScenario(scenarioType);
  transactions.push(transaction);
  simulationData.totalTransactions += 1;
  if (transaction.fraudType !== 'NORMAL') {
    simulationData.fraudTransactions += 1;
  }

  res.json({ success: true, transaction });
});

app.delete('/api/simulation/clear', (req, res) => {
  transactions.length = 0;
  simulationData.totalTransactions = 0;
  simulationData.fraudTransactions = 0;
  simulationData.alerts = [];

  res.json({ success: true, message: 'Simulation data cleared' });
});

// Helper functions for simulation
const generateSampleTransaction = (fraudRate = 0.2) => {
  const isFraud = Math.random() < fraudRate;
  const fraudTypes = ['VELOCITY_FRAUD', 'ACCOUNT_TAKEOVER', 'MONEY_LAUNDERING', 'SYNTHETIC_IDENTITY'];
  const fraudType = isFraud ? fraudTypes[Math.floor(Math.random() * fraudTypes.length)] : 'NORMAL';

  const users = ['USER001', 'USER002', 'USER003', 'USER004', 'USER005'];
  const merchants = ['Amazon', 'Walmart', 'Target', 'Starbucks', 'Apple Store', 'Google Play'];

  return {
    id: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId: users[Math.floor(Math.random() * users.length)],
    timestamp: new Date().toISOString(),
    amount: Math.floor(Math.random() * 10000) + 100,
    merchant: merchants[Math.floor(Math.random() * merchants.length)],
    fraudType: fraudType,
    isForeign: Math.random() < 0.1,
    isWeekend: Math.random() < 0.3,
    velocity: Math.floor(Math.random() * 20) + 1
  };
};

const generateFraudScenario = (scenarioType) => {
  const users = ['USER001', 'USER002', 'USER003', 'USER004', 'USER005'];
  const merchants = ['Amazon', 'Walmart', 'Target', 'Starbucks', 'Apple Store', 'Google Play'];

  let transaction = {
    id: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId: users[Math.floor(Math.random() * users.length)],
    timestamp: new Date().toISOString(),
    merchant: merchants[Math.floor(Math.random() * merchants.length)],
    fraudType: scenarioType,
    isForeign: false,
    isWeekend: false,
    velocity: 1
  };

  switch (scenarioType) {
    case 'VELOCITY_FRAUD':
      transaction.amount = Math.floor(Math.random() * 20000) + 10000;
      transaction.velocity = 15;
      transaction.isWeekend = Math.random() > 0.7;
      break;
    case 'ACCOUNT_TAKEOVER':
      transaction.amount = Math.floor(Math.random() * 5000) + 2000;
      transaction.isForeign = true;
      transaction.velocity = 1;
      break;
    case 'MONEY_LAUNDERING':
      transaction.amount = 9500; // Just under reporting threshold
      transaction.velocity = 3;
      break;
    case 'SYNTHETIC_IDENTITY':
      transaction.amount = Math.floor(Math.random() * 3000) + 1000;
      transaction.isForeign = Math.random() > 0.7;
      transaction.velocity = 1;
      break;
    default:
      transaction.amount = Math.floor(Math.random() * 1000) + 100;
  }

  return transaction;
};

// Real-time updates via Socket.IO
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Send real-time fraud alerts
  setInterval(() => {
    if (Math.random() < 0.1) { // 10% chance of fraud alert
      socket.emit('fraudAlert', {
        id: uuidv4(),
        type: 'Suspicious Transaction',
        severity: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
        message: 'Unusual spending pattern detected',
        timestamp: new Date()
      });
    }
  }, 5000);

  // Send trust score updates
  setInterval(() => {
    const randomUser = `user-${Math.floor(Math.random() * 1000)}`;
    const randomScore = Math.random();
    socket.emit('trustScoreUpdate', {
      userId: randomUser,
      trustScore: randomScore,
      timestamp: new Date()
    });
  }, 3000);

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Initialize data
initializeBankNodes();

// Generate initial audit report
auditReports.push(generateAuditReport());

server.listen(PORT, () => {
  console.log(`TechFormersAI Server running on port ${PORT}`);
});
