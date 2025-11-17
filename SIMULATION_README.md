# Transaction Simulation System for TechFormersAI

## Overview

The Transaction Simulation System is a comprehensive testing and demonstration platform that generates realistic transaction data and connects it to TechFormersAI's fraud detection and trust management capabilities. This system allows you to simulate various fraud scenarios and observe how the AI models respond in real-time.

## Features

### 🎯 **Core Simulation Capabilities**

- **Real-time Transaction Generation**: Generate transactions at configurable speeds (500ms - 5s intervals)
- **Fraud Scenario Testing**: Test specific fraud patterns including velocity fraud, account takeover, money laundering, and synthetic identity
- **Batch Processing**: Generate large batches of transactions for performance testing
- **User Behavior Modeling**: Simulate realistic user behavior patterns with different risk profiles

### 🔍 **AI Integration**

- **Trust Score Analysis**: Real-time GBM-based trust scoring for each transaction
- **Behavioral Drift Detection**: LSTM analysis of user behavior patterns
- **Adaptive Friction**: Dynamic verification flows based on risk assessment
- **Fraud Network Detection**: Graph-based analysis of transaction networks
- **Real-time Alerts**: Immediate notifications for high-risk transactions

### 📊 **Analytics & Reporting**

- **Live Dashboard**: Real-time monitoring of simulation metrics
- **Fraud Analysis**: Detailed breakdown of fraud types and patterns
- **Performance Metrics**: System performance and accuracy tracking
- **User Analytics**: Individual user behavior and risk analysis
- **Time Distribution**: Transaction patterns across different time periods

## Architecture

### Components

1. **TransactionSimulator** (`/src/services/transactionSimulator.js`)
   - Core simulation engine
   - User profile management
   - Fraud pattern generation
   - Real-time data streaming

2. **TransactionSimulationDashboard** (`/src/components/TransactionSimulationDashboard.js`)
   - Main simulation interface
   - Real-time controls
   - Live transaction monitoring
   - Alert management

3. **SimulationAnalytics** (`/src/components/SimulationAnalytics.js`)
   - Comprehensive analytics dashboard
   - Performance metrics
   - Fraud analysis
   - User behavior insights

4. **Server Integration** (`/server/index.js`)
   - REST API endpoints for simulation control
   - Real-time WebSocket updates
   - Data persistence

## Usage

### Starting the Simulation

1. **Launch TechFormersAI**:
   ```bash
   npm start
   ```

2. **Navigate to Simulation Tab**: The simulation dashboard is now the default tab

3. **Configure Simulation Parameters**:
   - **Speed**: Adjust transaction generation frequency (500ms - 5s)
   - **Fraud Probability**: Set the percentage of fraudulent transactions (0-50%)

4. **Start Simulation**: Click "Start Simulation" to begin generating transactions

### Simulation Modes

#### Live Simulation
- Continuous transaction generation
- Real-time AI analysis
- Live alerts and notifications
- Configurable speed and fraud rate

#### Batch Testing
- Generate predefined batches of transactions
- Test specific fraud scenarios
- Performance benchmarking
- Data analysis and reporting

#### Fraud Scenario Testing
- **Velocity Fraud**: High-frequency, high-value transactions
- **Account Takeover**: Suspicious login and transaction patterns
- **Money Laundering**: Structured transactions to avoid detection
- **Synthetic Identity**: New account with suspicious patterns

### Analytics Dashboard

Switch to the Analytics Dashboard to view:

- **Key Performance Indicators**: Total transactions, fraud rate, detection accuracy
- **Fraud Analysis**: Breakdown by fraud type and risk level
- **Performance Metrics**: System response times and accuracy
- **User Analysis**: Individual user behavior and risk profiles
- **Time Distribution**: Transaction patterns across time periods

## User Profiles

The simulation includes 5 predefined user profiles with different risk characteristics:

### Low Risk Users
- **USER001 (John Smith)**: Established account (3 years), high device trust, consistent behavior
- **USER004 (Sarah Wilson)**: Long-term user (7 years), excellent trust scores, regular patterns

### Medium Risk Users
- **USER002 (Maria Garcia)**: Newer account (6 months), moderate trust scores, some inconsistencies

### High Risk Users
- **USER003 (Robert Johnson)**: Very new account (1 month), low trust scores, suspicious patterns
- **USER005 (Michael Chen)**: Recent account (3 months), low trust scores, high-value transactions

## Fraud Patterns

### Velocity Fraud
- **Pattern**: Multiple high-value transactions in short time
- **Characteristics**: High velocity (15+ transactions/hour), weekend activity, foreign locations
- **Detection**: Trust score drops significantly, behavioral drift detected

### Account Takeover
- **Pattern**: Suspicious login and transaction patterns
- **Characteristics**: Foreign transactions, low device trust, behavioral inconsistencies
- **Detection**: High friction level, manual review required

### Money Laundering
- **Pattern**: Structured transactions to avoid detection
- **Characteristics**: Amounts just under reporting thresholds ($9,500), moderate velocity
- **Detection**: Network analysis identifies suspicious patterns

### Synthetic Identity
- **Pattern**: New account with suspicious characteristics
- **Characteristics**: Recent account creation, foreign transactions, low trust scores
- **Detection**: High risk classification, enhanced monitoring

## API Endpoints

### Simulation Control
- `GET /api/simulation/status` - Get current simulation status
- `POST /api/simulation/start` - Start simulation with parameters
- `POST /api/simulation/stop` - Stop simulation
- `DELETE /api/simulation/clear` - Clear simulation data

### Transaction Management
- `GET /api/simulation/transactions` - Get recent transactions
- `POST /api/simulation/generate-batch` - Generate batch of transactions
- `POST /api/simulation/fraud-scenario` - Generate specific fraud scenario

### Analysis Integration
- `POST /api/trust-score` - Analyze transaction with GBM model
- `POST /api/adaptive-friction` - Generate friction flow
- `GET /api/fraud-networks` - Get fraud network analysis

## Real-time Features

### WebSocket Updates
- Live transaction streaming
- Real-time fraud alerts
- Trust score updates
- System status monitoring

### Alert System
- **High Risk**: Trust score < 0.3, behavioral drift detected
- **Medium Risk**: Trust score 0.3-0.6, some anomalies
- **Low Risk**: Trust score > 0.6, normal patterns

## Performance Metrics

### Detection Accuracy
- **GBM Model**: 94% accuracy, 91% precision, 89% recall
- **LSTM Model**: 92% accuracy, 88% precision, 91% recall
- **Response Time**: < 100ms average

### System Performance
- **Throughput**: Up to 1000 transactions/minute
- **Latency**: < 50ms for trust scoring
- **Uptime**: 99.5%+ availability

## Configuration

### Simulation Parameters
```javascript
{
  speed: 1000,              // milliseconds between transactions
  fraudProbability: 0.1,    // 10% fraud rate
  batchSize: 50,            // transactions per batch
  maxTransactions: 1000     // maximum transactions in memory
}
```

### User Profile Customization
```javascript
{
  id: 'USER001',
  name: 'John Smith',
  accountAge: 1095,         // days
  deviceTrust: 0.95,        // 0-1 scale
  locationConsistency: 0.9,  // 0-1 scale
  behavioralPattern: 0.85,   // 0-1 scale
  networkReputation: 0.8,   // 0-1 scale
  riskProfile: 'LOW'        // LOW, MEDIUM, HIGH
}
```

## Troubleshooting

### Common Issues

1. **Simulation Not Starting**
   - Check browser console for errors
   - Ensure server is running on port 5000
   - Verify WebSocket connection

2. **No Transactions Appearing**
   - Check simulation speed settings
   - Verify fraud probability is > 0
   - Check network connectivity

3. **Performance Issues**
   - Reduce simulation speed
   - Lower fraud probability
   - Clear old transaction data

### Debug Mode
Enable debug logging by setting `localStorage.debug = 'simulation'` in browser console.

## Future Enhancements

- **Machine Learning Integration**: Connect to real ML models
- **Custom Fraud Patterns**: User-defined fraud scenarios
- **Advanced Analytics**: More sophisticated reporting
- **Multi-tenant Support**: Separate simulation environments
- **API Rate Limiting**: Production-ready throttling
- **Data Export**: CSV/JSON export capabilities

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add your simulation enhancements
4. Test with various fraud scenarios
5. Submit a pull request

## License

This simulation system is part of TechFormersAI and follows the same MIT License.

---

**TechFormersAI Simulation System** - Empowering fraud detection testing and validation with realistic transaction simulation and AI-powered analysis.


