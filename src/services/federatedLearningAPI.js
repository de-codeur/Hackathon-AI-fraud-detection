// Federated Learning Simulation for Multiple Bank Nodes
class FederatedLearningAPI {
  constructor() {
    this.bankNodes = new Map();
    this.globalModel = this.initializeGlobalModel();
    this.roundNumber = 0;
    this.aggregationMethod = 'fedavg'; // Federated Averaging
    this.minParticipants = 3;
  }

  initializeGlobalModel() {
    return {
      weights: {
        trustScoreWeights: [0.15, 0.12, 0.18, 0.20, 0.15, 0.10, 0.10],
        behavioralWeights: [0.25, 0.20, 0.15, 0.20, 0.20],
        networkWeights: [0.30, 0.25, 0.20, 0.25]
      },
      biases: [0.1, 0.05, 0.08, 0.12],
      metadata: {
        version: '1.0.0',
        lastUpdated: new Date().toISOString(),
        totalRounds: 0,
        participants: 0
      }
    };
  }

  // Register a bank node
  registerBankNode(nodeId, nodeData) {
    const node = {
      id: nodeId,
      name: nodeData.name || `Bank Node ${nodeId}`,
      region: nodeData.region || 'Unknown',
      dataSize: nodeData.dataSize || 1000,
      modelVersion: '1.0.0',
      lastSeen: new Date().toISOString(),
      isActive: true,
      localModel: this.initializeLocalModel(),
      performanceMetrics: {
        accuracy: 0.85,
        precision: 0.82,
        recall: 0.88,
        f1Score: 0.85
      }
    };
    
    this.bankNodes.set(nodeId, node);
    return node;
  }

  initializeLocalModel() {
    return {
      weights: { ...this.globalModel.weights },
      biases: [...this.globalModel.biases],
      localDataSize: 0,
      trainingRounds: 0,
      lastUpdate: new Date().toISOString()
    };
  }

  // Simulate local training on a bank node
  async simulateLocalTraining(nodeId, localData) {
    const node = this.bankNodes.get(nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found`);
    }

    // Simulate local training process
    const trainingResult = await this.performLocalTraining(node.localModel, localData);
    
    // Update node's local model
    node.localModel = {
      ...node.localModel,
      weights: trainingResult.weights,
      biases: trainingResult.biases,
      localDataSize: localData.length,
      trainingRounds: node.localModel.trainingRounds + 1,
      lastUpdate: new Date().toISOString()
    };

    // Update performance metrics
    node.performanceMetrics = trainingResult.metrics;
    node.lastSeen = new Date().toISOString();

    return {
      nodeId: nodeId,
      trainingResult: trainingResult,
      modelUpdate: {
        weights: trainingResult.weights,
        biases: trainingResult.biases,
        dataSize: localData.length
      }
    };
  }

  async performLocalTraining(localModel, localData) {
    // Simulate local training with gradient descent
    return new Promise((resolve) => {
      setTimeout(() => {
        const updatedWeights = this.updateWeights(localModel.weights, localData);
        const updatedBiases = this.updateBiases(localModel.biases, localData);
        
        const metrics = this.calculateLocalMetrics(localData);
        
        resolve({
          weights: updatedWeights,
          biases: updatedBiases,
          metrics: metrics,
          trainingLoss: this.calculateTrainingLoss(localData),
          validationLoss: this.calculateValidationLoss(localData)
        });
      }, 200);
    });
  }

  updateWeights(currentWeights, localData) {
    const learningRate = 0.01;
    const updatedWeights = { ...currentWeights };
    
    // Simulate weight updates based on local data
    Object.keys(updatedWeights).forEach(key => {
      updatedWeights[key] = updatedWeights[key].map(weight => {
        const gradient = this.calculateGradient(weight, localData);
        return weight - learningRate * gradient;
      });
    });
    
    return updatedWeights;
  }

  updateBiases(currentBiases, localData) {
    const learningRate = 0.01;
    return currentBiases.map(bias => {
      const gradient = this.calculateBiasGradient(bias, localData);
      return bias - learningRate * gradient;
    });
  }

  calculateGradient(weight, localData) {
    // Simulate gradient calculation
    const randomFactor = (Math.random() - 0.5) * 0.1;
    return weight * 0.1 + randomFactor;
  }

  calculateBiasGradient(bias, localData) {
    // Simulate bias gradient calculation
    const randomFactor = (Math.random() - 0.5) * 0.05;
    return bias * 0.05 + randomFactor;
  }

  calculateLocalMetrics(localData) {
    // Simulate local performance metrics
    const baseAccuracy = 0.85;
    const variation = (Math.random() - 0.5) * 0.1;
    
    return {
      accuracy: Math.max(0.7, Math.min(0.95, baseAccuracy + variation)),
      precision: Math.max(0.7, Math.min(0.95, baseAccuracy + variation - 0.03)),
      recall: Math.max(0.7, Math.min(0.95, baseAccuracy + variation + 0.02)),
      f1Score: Math.max(0.7, Math.min(0.95, baseAccuracy + variation - 0.01))
    };
  }

  calculateTrainingLoss(localData) {
    return Math.random() * 0.5 + 0.1;
  }

  calculateValidationLoss(localData) {
    return Math.random() * 0.6 + 0.15;
  }

  // Federated aggregation
  async performFederatedAggregation() {
    const activeNodes = Array.from(this.bankNodes.values()).filter(node => node.isActive);
    
    if (activeNodes.length < this.minParticipants) {
      throw new Error(`Insufficient participants. Need at least ${this.minParticipants}, got ${activeNodes.length}`);
    }

    this.roundNumber++;
    
    // Collect model updates from all active nodes
    const modelUpdates = activeNodes.map(node => ({
      nodeId: node.id,
      weights: node.localModel.weights,
      biases: node.localModel.biases,
      dataSize: node.localModel.localDataSize
    }));

    // Perform federated averaging
    const aggregatedModel = this.federatedAveraging(modelUpdates);
    
    // Update global model
    this.globalModel = {
      ...this.globalModel,
      weights: aggregatedModel.weights,
      biases: aggregatedModel.biases,
      metadata: {
        ...this.globalModel.metadata,
        version: `1.0.${this.roundNumber}`,
        lastUpdated: new Date().toISOString(),
        totalRounds: this.roundNumber,
        participants: activeNodes.length
      }
    };

    // Distribute updated global model to all nodes
    await this.distributeGlobalModel(activeNodes);

    return {
      roundNumber: this.roundNumber,
      participants: activeNodes.length,
      aggregatedModel: aggregatedModel,
      globalModel: this.globalModel,
      performanceMetrics: this.calculateGlobalMetrics(activeNodes)
    };
  }

  federatedAveraging(modelUpdates) {
    const totalDataSize = modelUpdates.reduce((sum, update) => sum + update.dataSize, 0);
    
    // Weighted average based on data size
    const aggregatedWeights = {};
    const aggregatedBiases = new Array(this.globalModel.biases.length).fill(0);

    // Initialize aggregated weights
    Object.keys(this.globalModel.weights).forEach(key => {
      aggregatedWeights[key] = new Array(this.globalModel.weights[key].length).fill(0);
    });

    // Calculate weighted averages
    modelUpdates.forEach(update => {
      const weight = update.dataSize / totalDataSize;
      
      Object.keys(update.weights).forEach(key => {
        update.weights[key].forEach((w, idx) => {
          aggregatedWeights[key][idx] += w * weight;
        });
      });
      
      update.biases.forEach((bias, idx) => {
        aggregatedBiases[idx] += bias * weight;
      });
    });

    return {
      weights: aggregatedWeights,
      biases: aggregatedBiases
    };
  }

  async distributeGlobalModel(activeNodes) {
    // Simulate distributing global model to all nodes
    activeNodes.forEach(node => {
      node.localModel = {
        ...node.localModel,
        weights: { ...this.globalModel.weights },
        biases: [...this.globalModel.biases],
        modelVersion: this.globalModel.metadata.version
      };
    });
  }

  calculateGlobalMetrics(activeNodes) {
    const totalAccuracy = activeNodes.reduce((sum, node) => sum + node.performanceMetrics.accuracy, 0);
    const totalPrecision = activeNodes.reduce((sum, node) => sum + node.performanceMetrics.precision, 0);
    const totalRecall = activeNodes.reduce((sum, node) => sum + node.performanceMetrics.recall, 0);
    const totalF1Score = activeNodes.reduce((sum, node) => sum + node.performanceMetrics.f1Score, 0);
    
    return {
      averageAccuracy: totalAccuracy / activeNodes.length,
      averagePrecision: totalPrecision / activeNodes.length,
      averageRecall: totalRecall / activeNodes.length,
      averageF1Score: totalF1Score / activeNodes.length,
      totalParticipants: activeNodes.length,
      modelVersion: this.globalModel.metadata.version
    };
  }

  // Get federated learning status
  getFederatedLearningStatus() {
    const activeNodes = Array.from(this.bankNodes.values()).filter(node => node.isActive);
    
    return {
      roundNumber: this.roundNumber,
      activeNodes: activeNodes.length,
      totalNodes: this.bankNodes.size,
      globalModelVersion: this.globalModel.metadata.version,
      lastAggregation: this.globalModel.metadata.lastUpdated,
      canStartRound: activeNodes.length >= this.minParticipants,
      nodeStatus: activeNodes.map(node => ({
        id: node.id,
        name: node.name,
        region: node.region,
        dataSize: node.localModel.localDataSize,
        lastSeen: node.lastSeen,
        performance: node.performanceMetrics
      }))
    };
  }

  // Simulate network communication delays
  async simulateNetworkDelay(minDelay = 100, maxDelay = 500) {
    const delay = Math.random() * (maxDelay - minDelay) + minDelay;
    return new Promise(resolve => setTimeout(resolve, delay));
  }
}

export default new FederatedLearningAPI();
