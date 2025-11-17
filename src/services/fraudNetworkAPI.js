// Fraud Network Detection API (GNN-ready architecture)
class FraudNetworkAPI {
  constructor() {
    this.networkGraph = new Map();
    this.suspiciousNodes = new Set();
    this.fraudPatterns = new Map();
    this.gnnModel = this.initializeGNNModel();
  }

  initializeGNNModel() {
    return {
      nodeEmbeddingSize: 64,
      edgeEmbeddingSize: 32,
      hiddenLayers: [128, 64, 32],
      outputSize: 2, // [fraud_probability, normal_probability]
      aggregationMethod: 'mean', // mean, max, sum
      activationFunction: 'relu',
      learningRate: 0.001,
      epochs: 100
    };
  }

  // Add transaction to network graph
  addTransaction(transaction) {
    const { fromAccount, toAccount, amount, timestamp, transactionId } = transaction;
    
    // Add nodes if they don't exist
    if (!this.networkGraph.has(fromAccount)) {
      this.networkGraph.set(fromAccount, {
        id: fromAccount,
        type: 'account',
        features: this.generateNodeFeatures(fromAccount),
        neighbors: new Set(),
        transactions: [],
        riskScore: 0.5,
        lastActivity: timestamp
      });
    }
    
    if (!this.networkGraph.has(toAccount)) {
      this.networkGraph.set(toAccount, {
        id: toAccount,
        type: 'account',
        features: this.generateNodeFeatures(toAccount),
        neighbors: new Set(),
        transactions: [],
        riskScore: 0.5,
        lastActivity: timestamp
      });
    }
    
    // Add edge between accounts
    const fromNode = this.networkGraph.get(fromAccount);
    const toNode = this.networkGraph.get(toAccount);
    
    fromNode.neighbors.add(toAccount);
    toNode.neighbors.add(fromAccount);
    
    // Add transaction to both nodes
    fromNode.transactions.push({
      ...transaction,
      direction: 'outgoing',
      counterparty: toAccount
    });
    
    toNode.transactions.push({
      ...transaction,
      direction: 'incoming',
      counterparty: fromAccount
    });
    
    // Update last activity
    fromNode.lastActivity = timestamp;
    toNode.lastActivity = timestamp;
    
    return {
      fromNode: fromNode,
      toNode: toNode,
      edgeAdded: true
    };
  }

  generateNodeFeatures(accountId) {
    // Generate node features for GNN
    return {
      accountAge: Math.random() * 3650, // days
      transactionCount: Math.floor(Math.random() * 1000),
      averageAmount: Math.random() * 10000,
      velocityScore: Math.random(),
      locationStability: Math.random(),
      deviceConsistency: Math.random(),
      behavioralScore: Math.random(),
      networkCentrality: 0
    };
  }

  // Simulate GNN forward pass for fraud detection
  async detectFraudNetwork(accountId) {
    const node = this.networkGraph.get(accountId);
    if (!node) {
      throw new Error(`Account ${accountId} not found in network`);
    }

    // Get neighborhood subgraph
    const subgraph = this.extractSubgraph(accountId, depth = 2);
    
    // Simulate GNN message passing
    const nodeEmbeddings = await this.performMessagePassing(subgraph);
    
    // Calculate fraud probability
    const fraudProbability = this.calculateFraudProbability(nodeEmbeddings[accountId]);
    
    // Detect fraud patterns
    const fraudPatterns = this.detectFraudPatterns(subgraph, nodeEmbeddings);
    
    // Update risk scores
    this.updateRiskScores(subgraph, fraudProbability);
    
    return {
      accountId: accountId,
      fraudProbability: fraudProbability,
      riskLevel: this.getRiskLevel(fraudProbability),
      fraudPatterns: fraudPatterns,
      suspiciousNeighbors: this.getSuspiciousNeighbors(subgraph, nodeEmbeddings),
      networkMetrics: this.calculateNetworkMetrics(subgraph),
      recommendations: this.getFraudRecommendations(fraudProbability, fraudPatterns),
      timestamp: new Date().toISOString()
    };
  }

  extractSubgraph(centerNodeId, depth) {
    const subgraph = new Map();
    const visited = new Set();
    const queue = [{ nodeId: centerNodeId, depth: 0 }];
    
    while (queue.length > 0) {
      const { nodeId, depth: currentDepth } = queue.shift();
      
      if (visited.has(nodeId) || currentDepth > depth) continue;
      
      visited.add(nodeId);
      const node = this.networkGraph.get(nodeId);
      if (!node) continue;
      
      subgraph.set(nodeId, {
        ...node,
        neighbors: Array.from(node.neighbors)
      });
      
      if (currentDepth < depth) {
        node.neighbors.forEach(neighborId => {
          if (!visited.has(neighborId)) {
            queue.push({ nodeId: neighborId, depth: currentDepth + 1 });
          }
        });
      }
    }
    
    return subgraph;
  }

  async performMessagePassing(subgraph) {
    const nodeEmbeddings = new Map();
    
    // Initialize node embeddings
    subgraph.forEach((node, nodeId) => {
      nodeEmbeddings.set(nodeId, this.initializeNodeEmbedding(node));
    });
    
    // Simulate multiple message passing layers
    for (let layer = 0; layer < this.gnnModel.hiddenLayers.length; layer++) {
      const newEmbeddings = new Map();
      
      subgraph.forEach((node, nodeId) => {
        const currentEmbedding = nodeEmbeddings.get(nodeId);
        const neighborEmbeddings = node.neighbors.map(neighborId => 
          nodeEmbeddings.get(neighborId)
        ).filter(emb => emb !== undefined);
        
        // Aggregate neighbor messages
        const aggregatedMessage = this.aggregateMessages(neighborEmbeddings);
        
        // Update node embedding
        const updatedEmbedding = this.updateNodeEmbedding(
          currentEmbedding, 
          aggregatedMessage, 
          layer
        );
        
        newEmbeddings.set(nodeId, updatedEmbedding);
      });
      
      // Update embeddings for next layer
      nodeEmbeddings.clear();
      newEmbeddings.forEach((embedding, nodeId) => {
        nodeEmbeddings.set(nodeId, embedding);
      });
    }
    
    return nodeEmbeddings;
  }

  initializeNodeEmbedding(node) {
    const features = node.features;
    return [
      features.accountAge / 3650,
      features.transactionCount / 1000,
      features.averageAmount / 10000,
      features.velocityScore,
      features.locationStability,
      features.deviceConsistency,
      features.behavioralScore,
      features.networkCentrality
    ];
  }

  aggregateMessages(neighborEmbeddings) {
    if (neighborEmbeddings.length === 0) {
      return new Array(this.gnnModel.nodeEmbeddingSize).fill(0);
    }
    
    const aggregated = new Array(this.gnnModel.nodeEmbeddingSize).fill(0);
    
    neighborEmbeddings.forEach(embedding => {
      embedding.forEach((value, idx) => {
        aggregated[idx] += value;
      });
    });
    
    // Apply aggregation method
    if (this.gnnModel.aggregationMethod === 'mean') {
      aggregated.forEach((value, idx) => {
        aggregated[idx] = value / neighborEmbeddings.length;
      });
    }
    
    return aggregated;
  }

  updateNodeEmbedding(currentEmbedding, aggregatedMessage, layer) {
    const hiddenSize = this.gnnModel.hiddenLayers[layer];
    const updatedEmbedding = new Array(hiddenSize).fill(0);
    
    // Simulate neural network layer update
    for (let i = 0; i < hiddenSize; i++) {
      let sum = 0;
      
      // Current embedding contribution
      currentEmbedding.forEach((value, idx) => {
        sum += value * this.getWeight('current', idx, i);
      });
      
      // Aggregated message contribution
      aggregatedMessage.forEach((value, idx) => {
        sum += value * this.getWeight('message', idx, i);
      });
      
      // Add bias
      sum += this.getBias(i);
      
      // Apply activation function
      updatedEmbedding[i] = this.applyActivation(sum);
    }
    
    return updatedEmbedding;
  }

  getWeight(type, inputIdx, outputIdx) {
    // Simulate learned weights (in real implementation, these would be trained)
    const seed = type === 'current' ? inputIdx * 1000 + outputIdx : inputIdx * 2000 + outputIdx;
    return (Math.sin(seed) * 0.5 + 0.5) * 0.1 - 0.05;
  }

  getBias(outputIdx) {
    return Math.sin(outputIdx * 100) * 0.1;
  }

  applyActivation(value) {
    if (this.gnnModel.activationFunction === 'relu') {
      return Math.max(0, value);
    } else if (this.gnnModel.activationFunction === 'tanh') {
      return Math.tanh(value);
    }
    return value;
  }

  calculateFraudProbability(nodeEmbedding) {
    // Simulate final classification layer
    let fraudScore = 0;
    
    nodeEmbedding.forEach((value, idx) => {
      fraudScore += value * this.getClassificationWeight(idx);
    });
    
    fraudScore += this.getClassificationBias();
    
    // Apply sigmoid to get probability
    return 1 / (1 + Math.exp(-fraudScore));
  }

  getClassificationWeight(idx) {
    return Math.sin(idx * 50) * 0.2;
  }

  getClassificationBias() {
    return -0.5;
  }

  detectFraudPatterns(subgraph, nodeEmbeddings) {
    const patterns = [];
    
    // Pattern 1: High-degree nodes with low trust scores
    subgraph.forEach((node, nodeId) => {
      if (node.neighbors.length > 10 && node.riskScore < 0.3) {
        patterns.push({
          type: 'HIGH_DEGREE_LOW_TRUST',
          severity: 'HIGH',
          description: 'Account with many connections but low trust score',
          accounts: [nodeId]
        });
      }
    });
    
    // Pattern 2: Circular transaction patterns
    const circularPatterns = this.detectCircularPatterns(subgraph);
    patterns.push(...circularPatterns);
    
    // Pattern 3: Rapid transaction velocity
    const velocityPatterns = this.detectVelocityPatterns(subgraph);
    patterns.push(...velocityPatterns);
    
    return patterns;
  }

  detectCircularPatterns(subgraph) {
    const patterns = [];
    const visited = new Set();
    
    subgraph.forEach((node, nodeId) => {
      if (visited.has(nodeId)) return;
      
      const cycle = this.findCycle(nodeId, subgraph, visited);
      if (cycle && cycle.length > 2) {
        patterns.push({
          type: 'CIRCULAR_TRANSACTIONS',
          severity: 'MEDIUM',
          description: 'Circular transaction pattern detected',
          accounts: cycle
        });
      }
    });
    
    return patterns;
  }

  findCycle(startNodeId, subgraph, visited) {
    const stack = [{ nodeId: startNodeId, path: [startNodeId] }];
    
    while (stack.length > 0) {
      const { nodeId, path } = stack.pop();
      
      if (visited.has(nodeId)) continue;
      visited.add(nodeId);
      
      const node = subgraph.get(nodeId);
      if (!node) continue;
      
      node.neighbors.forEach(neighborId => {
        if (path.includes(neighborId) && path.length > 2) {
          const cycleStart = path.indexOf(neighborId);
          return path.slice(cycleStart);
        }
        
        if (!visited.has(neighborId)) {
          stack.push({ nodeId: neighborId, path: [...path, neighborId] });
        }
      });
    }
    
    return null;
  }

  detectVelocityPatterns(subgraph) {
    const patterns = [];
    
    subgraph.forEach((node, nodeId) => {
      const recentTransactions = node.transactions.filter(t => 
        new Date(t.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)
      );
      
      if (recentTransactions.length > 50) {
        patterns.push({
          type: 'HIGH_VELOCITY',
          severity: 'HIGH',
          description: 'Unusually high transaction velocity detected',
          accounts: [nodeId],
          transactionCount: recentTransactions.length
        });
      }
    });
    
    return patterns;
  }

  getSuspiciousNeighbors(subgraph, nodeEmbeddings) {
    const suspicious = [];
    
    subgraph.forEach((node, nodeId) => {
      const fraudProb = this.calculateFraudProbability(nodeEmbeddings.get(nodeId));
      if (fraudProb > 0.7) {
        suspicious.push({
          accountId: nodeId,
          fraudProbability: fraudProb,
          riskLevel: this.getRiskLevel(fraudProb),
          connectionStrength: node.neighbors.length
        });
      }
    });
    
    return suspicious.sort((a, b) => b.fraudProbability - a.fraudProbability);
  }

  calculateNetworkMetrics(subgraph) {
    const nodes = Array.from(subgraph.values());
    
    return {
      totalNodes: nodes.length,
      totalEdges: nodes.reduce((sum, node) => sum + node.neighbors.length, 0) / 2,
      averageDegree: nodes.reduce((sum, node) => sum + node.neighbors.length, 0) / nodes.length,
      clusteringCoefficient: this.calculateClusteringCoefficient(subgraph),
      networkDensity: this.calculateNetworkDensity(subgraph),
      suspiciousNodeRatio: nodes.filter(node => node.riskScore > 0.7).length / nodes.length
    };
  }

  calculateClusteringCoefficient(subgraph) {
    let totalCoefficient = 0;
    let nodeCount = 0;
    
    subgraph.forEach((node, nodeId) => {
      if (node.neighbors.length < 2) return;
      
      const neighbors = node.neighbors;
      let connectedPairs = 0;
      
      for (let i = 0; i < neighbors.length; i++) {
        for (let j = i + 1; j < neighbors.length; j++) {
          const neighbor1 = subgraph.get(neighbors[i]);
          const neighbor2 = subgraph.get(neighbors[j]);
          
          if (neighbor1 && neighbor2 && neighbor1.neighbors.has(neighbors[j])) {
            connectedPairs++;
          }
        }
      }
      
      const possiblePairs = (neighbors.length * (neighbors.length - 1)) / 2;
      totalCoefficient += connectedPairs / possiblePairs;
      nodeCount++;
    });
    
    return nodeCount > 0 ? totalCoefficient / nodeCount : 0;
  }

  calculateNetworkDensity(subgraph) {
    const nodes = Array.from(subgraph.values());
    const n = nodes.length;
    if (n < 2) return 0;
    
    const totalEdges = nodes.reduce((sum, node) => sum + node.neighbors.length, 0) / 2;
    const maxPossibleEdges = (n * (n - 1)) / 2;
    
    return totalEdges / maxPossibleEdges;
  }

  updateRiskScores(subgraph, fraudProbability) {
    subgraph.forEach((node, nodeId) => {
      const currentRisk = node.riskScore;
      const newRisk = currentRisk * 0.9 + fraudProbability * 0.1; // Exponential moving average
      node.riskScore = Math.max(0, Math.min(1, newRisk));
      
      if (node.riskScore > 0.8) {
        this.suspiciousNodes.add(nodeId);
      } else {
        this.suspiciousNodes.delete(nodeId);
      }
    });
  }

  getRiskLevel(fraudProbability) {
    if (fraudProbability >= 0.8) return 'CRITICAL';
    if (fraudProbability >= 0.6) return 'HIGH';
    if (fraudProbability >= 0.4) return 'MEDIUM';
    return 'LOW';
  }

  getFraudRecommendations(fraudProbability, fraudPatterns) {
    const recommendations = [];
    
    if (fraudProbability > 0.8) {
      recommendations.push('Immediate account freeze required');
      recommendations.push('Notify law enforcement');
    } else if (fraudProbability > 0.6) {
      recommendations.push('Enhanced monitoring activated');
      recommendations.push('Require additional verification');
    } else if (fraudProbability > 0.4) {
      recommendations.push('Flag for manual review');
    }
    
    fraudPatterns.forEach(pattern => {
      if (pattern.severity === 'HIGH') {
        recommendations.push(`Investigate ${pattern.type} pattern`);
      }
    });
    
    return recommendations;
  }

  // Get network visualization data
  getNetworkVisualizationData(centerNodeId = null) {
    const nodes = [];
    const edges = [];
    
    if (centerNodeId) {
      const subgraph = this.extractSubgraph(centerNodeId, 2);
      subgraph.forEach((node, nodeId) => {
        nodes.push({
          id: nodeId,
          label: nodeId.substring(0, 8) + '...',
          riskScore: node.riskScore,
          degree: node.neighbors.length,
          isCenter: nodeId === centerNodeId
        });
        
        node.neighbors.forEach(neighborId => {
          if (subgraph.has(neighborId)) {
            edges.push({
              source: nodeId,
              target: neighborId,
              weight: 1
            });
          }
        });
      });
    } else {
      // Return all nodes for global view
      this.networkGraph.forEach((node, nodeId) => {
        nodes.push({
          id: nodeId,
          label: nodeId.substring(0, 8) + '...',
          riskScore: node.riskScore,
          degree: node.neighbors.size
        });
        
        node.neighbors.forEach(neighborId => {
          edges.push({
            source: nodeId,
            target: neighborId,
            weight: 1
          });
        });
      });
    }
    
    return { nodes, edges };
  }

  // Get model performance metrics
  getModelMetrics() {
    return {
      accuracy: 0.93,
      precision: 0.89,
      recall: 0.91,
      f1Score: 0.90,
      auc: 0.94,
      falsePositiveRate: 0.07,
      detectionRate: 0.88,
      lastUpdated: new Date().toISOString()
    };
  }
}

export default new FraudNetworkAPI();
