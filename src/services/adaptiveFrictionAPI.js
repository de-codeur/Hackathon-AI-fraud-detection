// Adaptive Friction Flow API with OTP/Biometric prompts
class AdaptiveFrictionAPI {
  constructor() {
    this.frictionLevels = {
      LOW: { required: [], optional: [] },
      MEDIUM: { required: ['otp'], optional: ['biometric'] },
      HIGH: { required: ['otp', 'biometric'], optional: ['security_questions'] },
      CRITICAL: { required: ['otp', 'biometric', 'security_questions', 'manual_review'], optional: [] }
    };
    
    this.userPreferences = new Map();
    this.deviceCapabilities = new Map();
    this.frictionHistory = new Map();
  }

  // Determine appropriate friction level based on risk assessment
  determineFrictionLevel(riskAssessment) {
    const { trustScore, fraudProbability, behavioralDrift, networkRisk } = riskAssessment;
    
    // Calculate composite risk score
    const compositeRisk = this.calculateCompositeRisk({
      trustScore: 1 - trustScore, // Invert trust score to get risk
      fraudProbability,
      behavioralDrift,
      networkRisk
    });
    
    // Determine friction level based on composite risk
    if (compositeRisk >= 0.8) return 'CRITICAL';
    if (compositeRisk >= 0.6) return 'HIGH';
    if (compositeRisk >= 0.4) return 'MEDIUM';
    return 'LOW';
  }

  calculateCompositeRisk(riskFactors) {
    const weights = {
      trustScore: 0.3,
      fraudProbability: 0.3,
      behavioralDrift: 0.2,
      networkRisk: 0.2
    };
    
    let weightedSum = 0;
    Object.keys(riskFactors).forEach(factor => {
      weightedSum += riskFactors[factor] * (weights[factor] || 0);
    });
    
    return Math.min(1, weightedSum);
  }

  // Generate friction flow for user
  generateFrictionFlow(userId, riskAssessment, transactionData) {
    const frictionLevel = this.determineFrictionLevel(riskAssessment);
    const userPrefs = this.userPreferences.get(userId) || this.getDefaultPreferences();
    const deviceCaps = this.deviceCapabilities.get(userId) || this.getDefaultDeviceCapabilities();
    
    const frictionFlow = {
      userId: userId,
      frictionLevel: frictionLevel,
      steps: this.generateFrictionSteps(frictionLevel, userPrefs, deviceCaps, transactionData),
      estimatedTime: this.estimateCompletionTime(frictionLevel),
      userExperience: this.calculateUserExperience(frictionLevel, userPrefs),
      alternatives: this.generateAlternatives(frictionLevel, userPrefs, deviceCaps)
    };
    
    // Store friction history
    this.recordFrictionEvent(userId, frictionFlow);
    
    return frictionFlow;
  }

  generateFrictionSteps(frictionLevel, userPrefs, deviceCaps, transactionData) {
    const level = this.frictionLevels[frictionLevel];
    const steps = [];
    let stepId = 1;
    
    // Required steps
    level.required.forEach(stepType => {
      if (this.isStepAvailable(stepType, deviceCaps)) {
        steps.push(this.createFrictionStep(stepId++, stepType, transactionData, userPrefs));
      }
    });
    
    // Optional steps (if user prefers higher security)
    if (userPrefs.securityPreference === 'HIGH') {
      level.optional.forEach(stepType => {
        if (this.isStepAvailable(stepType, deviceCaps)) {
          steps.push(this.createFrictionStep(stepId++, stepType, transactionData, userPrefs));
        }
      });
    }
    
    return steps;
  }

  createFrictionStep(stepId, stepType, transactionData, userPrefs) {
    const stepTemplates = {
      otp: {
        id: stepId,
        type: 'otp',
        title: 'Verify with OTP',
        description: 'Enter the one-time password sent to your registered device',
        method: userPrefs.otpMethod || 'sms',
        estimatedTime: 30,
        required: true,
        config: {
          length: 6,
          expiry: 300, // 5 minutes
          resendCooldown: 60
        }
      },
      biometric: {
        id: stepId,
        type: 'biometric',
        title: 'Biometric Verification',
        description: 'Use your fingerprint or face recognition',
        method: userPrefs.biometricMethod || 'fingerprint',
        estimatedTime: 10,
        required: true,
        config: {
          fallbackEnabled: true,
          maxAttempts: 3
        }
      },
      security_questions: {
        id: stepId,
        type: 'security_questions',
        title: 'Security Questions',
        description: 'Answer your security questions',
        method: 'questions',
        estimatedTime: 60,
        required: true,
        config: {
          questionCount: 2,
          maxAttempts: 2
        }
      },
      manual_review: {
        id: stepId,
        type: 'manual_review',
        title: 'Manual Review Required',
        description: 'Your transaction requires manual review',
        method: 'review',
        estimatedTime: 300, // 5 minutes
        required: true,
        config: {
          reviewQueue: 'high_priority',
          estimatedWaitTime: 300
        }
      }
    };
    
    return stepTemplates[stepType] || null;
  }

  isStepAvailable(stepType, deviceCaps) {
    const availability = {
      otp: deviceCaps.hasSMS || deviceCaps.hasEmail,
      biometric: deviceCaps.hasFingerprint || deviceCaps.hasFaceRecognition,
      security_questions: deviceCaps.hasSecurityQuestions,
      manual_review: true // Always available
    };
    
    return availability[stepType] || false;
  }

  getDefaultPreferences() {
    return {
      securityPreference: 'MEDIUM',
      otpMethod: 'sms',
      biometricMethod: 'fingerprint',
      preferredLanguage: 'en',
      accessibilityMode: false
    };
  }

  getDefaultDeviceCapabilities() {
    return {
      hasSMS: true,
      hasEmail: true,
      hasFingerprint: false,
      hasFaceRecognition: false,
      hasSecurityQuestions: true,
      hasHardwareToken: false
    };
  }

  estimateCompletionTime(frictionLevel) {
    const timeEstimates = {
      LOW: 0,
      MEDIUM: 30,
      HIGH: 90,
      CRITICAL: 300
    };
    
    return timeEstimates[frictionLevel] || 0;
  }

  calculateUserExperience(frictionLevel, userPrefs) {
    const baseScore = {
      LOW: 100,
      MEDIUM: 80,
      HIGH: 60,
      CRITICAL: 40
    };
    
    let score = baseScore[frictionLevel] || 50;
    
    // Adjust based on user preferences
    if (userPrefs.securityPreference === 'HIGH') {
      score += 10; // User prefers security over convenience
    } else if (userPrefs.securityPreference === 'LOW') {
      score -= 10; // User prefers convenience over security
    }
    
    return Math.max(0, Math.min(100, score));
  }

  generateAlternatives(frictionLevel, userPrefs, deviceCaps) {
    const alternatives = [];
    
    if (frictionLevel === 'CRITICAL') {
      alternatives.push({
        type: 'schedule_later',
        description: 'Schedule transaction for later when risk is lower',
        benefit: 'Reduced friction',
        risk: 'Delayed execution'
      });
    }
    
    if (frictionLevel === 'HIGH' && deviceCaps.hasHardwareToken) {
      alternatives.push({
        type: 'hardware_token',
        description: 'Use hardware security token',
        benefit: 'Faster verification',
        risk: 'Requires token'
      });
    }
    
    if (userPrefs.accessibilityMode) {
      alternatives.push({
        type: 'accessibility_mode',
        description: 'Use accessibility-friendly verification',
        benefit: 'Better accessibility',
        risk: 'May take longer'
      });
    }
    
    return alternatives;
  }

  recordFrictionEvent(userId, frictionFlow) {
    const history = this.frictionHistory.get(userId) || [];
    history.push({
      timestamp: new Date().toISOString(),
      frictionLevel: frictionFlow.frictionLevel,
      stepsCompleted: 0,
      totalSteps: frictionFlow.steps.length,
      completionTime: null,
      userSatisfaction: null
    });
    
    // Keep only last 100 events
    if (history.length > 100) {
      history.splice(0, history.length - 100);
    }
    
    this.frictionHistory.set(userId, history);
  }

  // Process friction step completion
  async processFrictionStep(userId, stepId, stepData) {
    const userHistory = this.frictionHistory.get(userId) || [];
    const currentEvent = userHistory[userHistory.length - 1];
    
    if (!currentEvent) {
      throw new Error('No active friction flow found');
    }
    
    // Validate step data based on step type
    const validationResult = await this.validateStepData(stepId, stepData);
    
    if (validationResult.isValid) {
      currentEvent.stepsCompleted++;
      
      // Check if all steps are completed
      if (currentEvent.stepsCompleted >= currentEvent.totalSteps) {
        currentEvent.completionTime = new Date().toISOString();
        currentEvent.userSatisfaction = this.calculateSatisfaction(currentEvent);
        
        return {
          completed: true,
          success: true,
          message: 'All verification steps completed successfully',
          nextAction: 'proceed_with_transaction'
        };
      } else {
        return {
          completed: false,
          success: true,
          message: 'Step completed successfully',
          nextStep: currentEvent.stepsCompleted + 1,
          remainingSteps: currentEvent.totalSteps - currentEvent.stepsCompleted
        };
      }
    } else {
      return {
        completed: false,
        success: false,
        message: validationResult.error,
        retryCount: validationResult.retryCount || 0,
        maxRetries: validationResult.maxRetries || 3
      };
    }
  }

  async validateStepData(stepId, stepData) {
    // Simulate step validation
    return new Promise((resolve) => {
      setTimeout(() => {
        const stepType = stepData.type;
        let isValid = false;
        let error = '';
        let retryCount = 0;
        let maxRetries = 3;
        
        switch (stepType) {
          case 'otp':
            isValid = this.validateOTP(stepData.otp);
            error = isValid ? '' : 'Invalid OTP code';
            maxRetries = 3;
            break;
            
          case 'biometric':
            isValid = this.validateBiometric(stepData.biometricData);
            error = isValid ? '' : 'Biometric verification failed';
            maxRetries = 3;
            break;
            
          case 'security_questions':
            isValid = this.validateSecurityQuestions(stepData.answers);
            error = isValid ? '' : 'Incorrect security question answers';
            maxRetries = 2;
            break;
            
          case 'manual_review':
            isValid = true; // Manual review is always "valid" as it's processed by humans
            break;
            
          default:
            isValid = false;
            error = 'Unknown step type';
        }
        
        resolve({
          isValid,
          error,
          retryCount,
          maxRetries
        });
      }, 100);
    });
  }

  validateOTP(otp) {
    // Simulate OTP validation
    return otp && otp.length === 6 && /^\d+$/.test(otp);
  }

  validateBiometric(biometricData) {
    // Simulate biometric validation
    return biometricData && biometricData.confidence > 0.8;
  }

  validateSecurityQuestions(answers) {
    // Simulate security question validation
    return answers && answers.length >= 2 && answers.every(answer => answer.length > 3);
  }

  calculateSatisfaction(event) {
    const completionTime = new Date(event.completionTime) - new Date(event.timestamp);
    const expectedTime = this.estimateCompletionTime(event.frictionLevel) * 1000;
    
    // Calculate satisfaction based on completion time vs expected time
    const timeRatio = completionTime / expectedTime;
    
    if (timeRatio <= 0.5) return 'VERY_SATISFIED';
    if (timeRatio <= 1.0) return 'SATISFIED';
    if (timeRatio <= 1.5) return 'NEUTRAL';
    if (timeRatio <= 2.0) return 'DISSATISFIED';
    return 'VERY_DISSATISFIED';
  }

  // Get friction analytics
  getFrictionAnalytics(userId = null) {
    if (userId) {
      const userHistory = this.frictionHistory.get(userId) || [];
      return this.calculateUserAnalytics(userHistory);
    } else {
      return this.calculateGlobalAnalytics();
    }
  }

  calculateUserAnalytics(userHistory) {
    if (userHistory.length === 0) {
      return {
        totalFlows: 0,
        averageCompletionTime: 0,
        satisfactionRate: 0,
        frictionLevelDistribution: {},
        commonIssues: []
      };
    }
    
    const completedFlows = userHistory.filter(event => event.completionTime);
    const totalCompletionTime = completedFlows.reduce((sum, event) => {
      return sum + (new Date(event.completionTime) - new Date(event.timestamp));
    }, 0);
    
    const satisfactionCounts = completedFlows.reduce((counts, event) => {
      counts[event.userSatisfaction] = (counts[event.userSatisfaction] || 0) + 1;
      return counts;
    }, {});
    
    const frictionLevelCounts = userHistory.reduce((counts, event) => {
      counts[event.frictionLevel] = (counts[event.frictionLevel] || 0) + 1;
      return counts;
    }, {});
    
    return {
      totalFlows: userHistory.length,
      completedFlows: completedFlows.length,
      averageCompletionTime: completedFlows.length > 0 ? totalCompletionTime / completedFlows.length : 0,
      satisfactionRate: completedFlows.length > 0 ? 
        (satisfactionCounts['VERY_SATISFIED'] + satisfactionCounts['SATISFIED']) / completedFlows.length : 0,
      frictionLevelDistribution: frictionLevelCounts,
      satisfactionDistribution: satisfactionCounts
    };
  }

  calculateGlobalAnalytics() {
    const allHistory = Array.from(this.frictionHistory.values()).flat();
    return this.calculateUserAnalytics(allHistory);
  }

  // Update user preferences
  updateUserPreferences(userId, preferences) {
    const currentPrefs = this.userPreferences.get(userId) || this.getDefaultPreferences();
    this.userPreferences.set(userId, { ...currentPrefs, ...preferences });
  }

  // Update device capabilities
  updateDeviceCapabilities(userId, capabilities) {
    const currentCaps = this.deviceCapabilities.get(userId) || this.getDefaultDeviceCapabilities();
    this.deviceCapabilities.set(userId, { ...currentCaps, ...capabilities });
  }
}

export default new AdaptiveFrictionAPI();
