import React, { useState, useEffect } from 'react';
import AdaptiveFrictionAPI from '../services/adaptiveFrictionAPI';

const AdaptiveFrictionFlow = () => {
  const [frictionFlow, setFrictionFlow] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [stepData, setStepData] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = () => {
    const analyticsData = AdaptiveFrictionAPI.getFrictionAnalytics();
    setAnalytics(analyticsData);
  };

  const generateFrictionFlow = () => {
    const riskAssessment = {
      trustScore: Math.random(),
      fraudProbability: Math.random(),
      behavioralDrift: Math.random(),
      networkRisk: Math.random()
    };

    const transactionData = {
      amount: Math.random() * 20000,
      type: 'transfer',
      timestamp: new Date().toISOString()
    };

    const flow = AdaptiveFrictionAPI.generateFrictionFlow('USER001', riskAssessment, transactionData);
    setFrictionFlow(flow);
    setCurrentStep(0);
    setStepData({});
  };

  const handleStepCompletion = async (stepId, data) => {
    setIsProcessing(true);
    
    try {
      const result = await AdaptiveFrictionAPI.processFrictionStep('USER001', stepId, data);
      
      if (result.success) {
        if (result.completed) {
          alert('All verification steps completed successfully!');
          loadAnalytics(); // Refresh analytics
        } else {
          setCurrentStep(result.nextStep - 1);
        }
      } else {
        alert(`Step failed: ${result.message}`);
      }
    } catch (error) {
      console.error('Error processing step:', error);
      alert('Error processing verification step');
    } finally {
      setIsProcessing(false);
    }
  };

  const simulateStepData = (stepType) => {
    switch (stepType) {
      case 'otp':
        return { type: 'otp', otp: '123456' };
      case 'biometric':
        return { type: 'biometric', biometricData: { confidence: 0.95 } };
      case 'security_questions':
        return { type: 'security_questions', answers: ['Answer1', 'Answer2'] };
      case 'manual_review':
        return { type: 'manual_review', status: 'approved' };
      default:
        return {};
    }
  };

  const getFrictionColor = (level) => {
    switch (level) {
      case 'LOW': return '#00ff00';
      case 'MEDIUM': return '#ffaa00';
      case 'HIGH': return '#ff6600';
      case 'CRITICAL': return '#ff0000';
      default: return '#666';
    }
  };

  const getStepIcon = (stepType) => {
    switch (stepType) {
      case 'otp': return '📱';
      case 'biometric': return '👆';
      case 'security_questions': return '❓';
      case 'manual_review': return '👨‍💼';
      default: return '✅';
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <h2 style={{ color: '#1a1a1a', marginBottom: '2rem', fontSize: '1.5rem' }}>
        Adaptive Friction Flow
      </h2>

      {/* Analytics Overview */}
      {analytics && (
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, color: '#333' }}>Friction Analytics</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {analytics.totalFlows}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Total Flows</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {analytics.completedFlows}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Completed</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {analytics.averageCompletionTime > 0 ? 
                  `${(analytics.averageCompletionTime / 1000).toFixed(0)}s` : '0s'}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Avg Completion Time</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00d4ff' }}>
                {(analytics.satisfactionRate * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Satisfaction Rate</div>
            </div>
          </div>
        </div>
      )}

      {/* Generate Friction Flow */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Generate New Friction Flow</h3>
        <button
          onClick={generateFrictionFlow}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#00d4ff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: 'bold'
          }}
        >
          Generate Adaptive Friction Flow
        </button>
      </div>

      {/* Friction Flow Display */}
      {frictionFlow && (
        <div style={{ 
          backgroundColor: 'white', 
          padding: '1.5rem', 
          borderRadius: '8px', 
          marginBottom: '2rem',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ marginTop: 0, color: '#333' }}>
            Friction Flow: {frictionFlow.frictionLevel}
          </h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <strong>Friction Level:</strong>
              <div style={{ 
                fontSize: '1.2rem', 
                fontWeight: 'bold', 
                color: getFrictionColor(frictionFlow.frictionLevel)
              }}>
                {frictionFlow.frictionLevel}
              </div>
            </div>
            <div>
              <strong>Estimated Time:</strong>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#333' }}>
                {frictionFlow.estimatedTime}s
              </div>
            </div>
            <div>
              <strong>User Experience:</strong>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#333' }}>
                {frictionFlow.userExperience}/100
              </div>
            </div>
            <div>
              <strong>Steps Required:</strong>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#333' }}>
                {frictionFlow.steps.length}
              </div>
            </div>
          </div>

          {/* Friction Steps */}
          <h4>Verification Steps</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {frictionFlow.steps.map((step, index) => (
              <div key={step.id} style={{ 
                padding: '1rem', 
                backgroundColor: index <= currentStep ? '#f0f8ff' : '#f8f9fa', 
                borderRadius: '4px',
                border: index === currentStep ? '2px solid #00d4ff' : '1px solid #ddd',
                position: 'relative'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ fontSize: '1.5rem' }}>
                    {getStepIcon(step.type)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h5 style={{ margin: '0 0 0.5rem 0', color: '#333' }}>
                      {step.title}
                    </h5>
                    <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>
                      {step.description}
                    </p>
                    <div style={{ fontSize: '0.8rem', color: '#888' }}>
                      Method: {step.method} | Est. Time: {step.estimatedTime}s
                    </div>
                  </div>
                  <div>
                    {index < currentStep ? (
                      <span style={{ color: '#00ff00', fontWeight: 'bold' }}>✓ Completed</span>
                    ) : index === currentStep ? (
                      <button
                        onClick={() => handleStepCompletion(step.id, simulateStepData(step.type))}
                        disabled={isProcessing}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#00d4ff',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: isProcessing ? 'not-allowed' : 'pointer',
                          fontSize: '0.9rem',
                          opacity: isProcessing ? 0.7 : 1
                        }}
                      >
                        {isProcessing ? 'Processing...' : 'Complete Step'}
                      </button>
                    ) : (
                      <span style={{ color: '#ccc' }}>Pending</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Alternatives */}
          {frictionFlow.alternatives.length > 0 && (
            <div style={{ marginTop: '1rem' }}>
              <h4>Alternative Options</h4>
              {frictionFlow.alternatives.map((alternative, index) => (
                <div key={index} style={{ 
                  marginBottom: '0.5rem', 
                  padding: '0.75rem', 
                  backgroundColor: '#f8f9fa', 
                  borderRadius: '4px',
                  borderLeft: '4px solid #00d4ff'
                }}>
                  <div><strong>{alternative.type}:</strong> {alternative.description}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.25rem' }}>
                    Benefit: {alternative.benefit} | Risk: {alternative.risk}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Friction Flow Process */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '1.5rem', 
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Adaptive Friction Process</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>1. Risk Assessment</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Real-time analysis of trust scores, fraud probability, behavioral drift, 
              and network risk to determine appropriate friction level.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>2. Flow Generation</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Dynamic creation of verification steps based on risk level, 
              user preferences, and device capabilities.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>3. Step Execution</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Sequential execution of verification steps with real-time validation 
              and adaptive responses to user behavior.
            </p>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '4px',
            border: '2px solid #00d4ff'
          }}>
            <h4 style={{ marginTop: 0, color: '#00d4ff' }}>4. Analytics & Learning</h4>
            <p style={{ margin: '0.5rem 0', fontSize: '0.9rem' }}>
              Continuous monitoring of completion rates, user satisfaction, 
              and friction effectiveness for system improvement.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdaptiveFrictionFlow;
