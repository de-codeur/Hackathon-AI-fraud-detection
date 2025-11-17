// Transaction Data Simulator for TechFormersAI
class TransactionSimulator {
    constructor() {
        this.users = new Map();
        this.transactions = [];
        this.fraudPatterns = new Map();
        this.isRunning = false;
        this.simulationSpeed = 1000; // milliseconds between transactions
        this.callbacks = new Map();

        this.initializeUsers();
        this.initializeFraudPatterns();
    }

    // Initialize sample users with different risk profiles
    initializeUsers() {
        const userProfiles = [
            {
                id: 'USER001',
                name: 'John Smith',
                accountAge: 1095, // 3 years
                deviceTrust: 0.95,
                locationConsistency: 0.9,
                behavioralPattern: 0.85,
                networkReputation: 0.8,
                riskProfile: 'LOW',
                typicalAmount: 500,
                typicalFrequency: 20,
                location: 'New York, NY',
                device: 'iPhone 13'
            },
            {
                id: 'USER002',
                name: 'Maria Garcia',
                accountAge: 180, // 6 months
                deviceTrust: 0.7,
                locationConsistency: 0.6,
                behavioralPattern: 0.5,
                networkReputation: 0.4,
                riskProfile: 'MEDIUM',
                typicalAmount: 1200,
                typicalFrequency: 8,
                location: 'Los Angeles, CA',
                device: 'Samsung Galaxy'
            },
            {
                id: 'USER003',
                name: 'Robert Johnson',
                accountAge: 30, // 1 month
                deviceTrust: 0.3,
                locationConsistency: 0.2,
                behavioralPattern: 0.1,
                networkReputation: 0.1,
                riskProfile: 'HIGH',
                typicalAmount: 5000,
                typicalFrequency: 2,
                location: 'Miami, FL',
                device: 'Unknown Device'
            },
            {
                id: 'USER004',
                name: 'Sarah Wilson',
                accountAge: 2555, // 7 years
                deviceTrust: 0.98,
                locationConsistency: 0.95,
                behavioralPattern: 0.92,
                networkReputation: 0.9,
                riskProfile: 'LOW',
                typicalAmount: 300,
                typicalFrequency: 35,
                location: 'Seattle, WA',
                device: 'MacBook Pro'
            },
            {
                id: 'USER005',
                name: 'Michael Chen',
                accountAge: 90, // 3 months
                deviceTrust: 0.4,
                locationConsistency: 0.3,
                behavioralPattern: 0.2,
                networkReputation: 0.15,
                riskProfile: 'HIGH',
                typicalAmount: 8000,
                typicalFrequency: 1,
                location: 'Las Vegas, NV',
                device: 'Android Tablet'
            }
        ];

        userProfiles.forEach(profile => {
            this.users.set(profile.id, {
                ...profile,
                transactionHistory: [],
                lastTransaction: null,
                sessionStart: new Date(),
                currentSession: {
                    loginTime: new Date(),
                    deviceTrust: profile.deviceTrust,
                    locationConsistency: profile.locationConsistency,
                    clickPattern: this.generateClickPattern(),
                    scrollBehavior: this.generateScrollBehavior(),
                    typingPattern: this.generateTypingPattern()
                }
            });
        });
    }

    // Initialize fraud patterns for simulation
    initializeFraudPatterns() {
        this.fraudPatterns.set('VELOCITY_FRAUD', {
            name: 'Velocity Fraud',
            description: 'Multiple high-value transactions in short time',
            probability: 0.05,
            pattern: (user) => ({
                amount: user.typicalAmount * 5 + Math.random() * 10000,
                frequency: 10, // transactions per hour
                isWeekend: Math.random() > 0.7,
                isForeign: Math.random() > 0.8,
                velocity: 15
            })
        });

        this.fraudPatterns.set('ACCOUNT_TAKEOVER', {
            name: 'Account Takeover',
            description: 'Suspicious login and transaction patterns',
            probability: 0.03,
            pattern: (user) => ({
                amount: user.typicalAmount * 3,
                frequency: 1,
                isWeekend: Math.random() > 0.5,
                isForeign: true,
                velocity: 1,
                deviceTrust: 0.1,
                locationConsistency: 0.1,
                behavioralPattern: 0.05
            })
        });

        this.fraudPatterns.set('MONEY_LAUNDERING', {
            name: 'Money Laundering',
            description: 'Structured transactions to avoid detection',
            probability: 0.02,
            pattern: (user) => ({
                amount: 9500, // Just under reporting threshold
                frequency: 5,
                isWeekend: false,
                isForeign: Math.random() > 0.6,
                velocity: 3,
                structuredAmount: true
            })
        });

        this.fraudPatterns.set('SYNTHETIC_IDENTITY', {
            name: 'Synthetic Identity',
            description: 'New account with suspicious patterns',
            probability: 0.04,
            pattern: (user) => ({
                amount: user.typicalAmount * 2,
                frequency: 1,
                isWeekend: Math.random() > 0.4,
                isForeign: Math.random() > 0.7,
                velocity: 1,
                accountAge: 1,
                deviceTrust: 0.2,
                networkReputation: 0.1
            })
        });
    }

    // Generate realistic transaction data
    generateTransaction(userId, fraudType = null) {
        const user = this.users.get(userId);
        if (!user) return null;

        let transactionData;

        if (fraudType && this.fraudPatterns.has(fraudType)) {
            const fraudPattern = this.fraudPatterns.get(fraudType);
            transactionData = fraudPattern.pattern(user);
        } else {
            // Generate normal transaction
            transactionData = this.generateNormalTransaction(user);
        }

        const transaction = {
            id: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId: userId,
            userName: user.name,
            timestamp: new Date().toISOString(),
            amount: transactionData.amount,
            currency: 'USD',
            type: this.getTransactionType(transactionData.amount),
            merchant: this.getRandomMerchant(),
            location: transactionData.isForeign ? this.getForeignLocation() : user.location,
            isForeign: transactionData.isForeign || false,
            isWeekend: transactionData.isWeekend || this.isWeekend(),
            velocity: transactionData.velocity || this.calculateVelocity(user),
            deviceTrust: transactionData.deviceTrust || user.deviceTrust,
            locationConsistency: transactionData.locationConsistency || user.locationConsistency,
            behavioralPattern: transactionData.behavioralPattern || user.behavioralPattern,
            networkReputation: transactionData.networkReputation || user.networkReputation,
            accountAge: transactionData.accountAge || user.accountAge,
            transactionFrequency: user.typicalFrequency,
            fraudType: fraudType || 'NORMAL',
            riskIndicators: this.getRiskIndicators(transactionData, user)
        };

        // Update user's transaction history
        user.transactionHistory.push(transaction);
        user.lastTransaction = transaction;

        // Update session data
        this.updateSessionData(user, transaction);

        return transaction;
    }

    generateNormalTransaction(user) {
        const amountVariation = 0.3;
        const baseAmount = user.typicalAmount;
        const amount = baseAmount * (1 + (Math.random() - 0.5) * amountVariation);

        return {
            amount: Math.max(10, Math.round(amount)),
            frequency: user.typicalFrequency,
            isWeekend: Math.random() > 0.7,
            isForeign: Math.random() > 0.9,
            velocity: Math.max(1, user.typicalFrequency / 30 + Math.random() * 2)
        };
    }

    getTransactionType(amount) {
        if (amount < 100) return 'PURCHASE';
        if (amount < 1000) return 'TRANSFER';
        if (amount < 5000) return 'PAYMENT';
        return 'WIRE_TRANSFER';
    }

    getRandomMerchant() {
        const merchants = [
            'Amazon', 'Walmart', 'Target', 'Starbucks', 'McDonald\'s',
            'Apple Store', 'Google Play', 'Netflix', 'Spotify', 'Uber',
            'Airbnb', 'Booking.com', 'PayPal', 'Venmo', 'Cash App',
            'Bank Transfer', 'ATM Withdrawal', 'Gas Station', 'Grocery Store',
            'Restaurant', 'Hotel', 'Airlines', 'Online Store', 'Subscription'
        ];
        return merchants[Math.floor(Math.random() * merchants.length)];
    }

    getForeignLocation() {
        const locations = [
            'London, UK', 'Paris, France', 'Tokyo, Japan', 'Sydney, Australia',
            'Toronto, Canada', 'Mexico City, Mexico', 'São Paulo, Brazil',
            'Mumbai, India', 'Dubai, UAE', 'Singapore', 'Hong Kong',
            'Berlin, Germany', 'Rome, Italy', 'Madrid, Spain'
        ];
        return locations[Math.floor(Math.random() * locations.length)];
    }

    isWeekend() {
        const day = new Date().getDay();
        return day === 0 || day === 6;
    }

    calculateVelocity(user) {
        const recentTransactions = user.transactionHistory.slice(-10);
        if (recentTransactions.length < 2) return 1;

        const timeDiff = (new Date() - new Date(recentTransactions[0].timestamp)) / (1000 * 60 * 60); // hours
        return recentTransactions.length / Math.max(1, timeDiff);
    }

    getRiskIndicators(transactionData, user) {
        const indicators = [];

        if (transactionData.amount > user.typicalAmount * 3) {
            indicators.push('HIGH_AMOUNT');
        }
        if (transactionData.isForeign && user.locationConsistency < 0.5) {
            indicators.push('FOREIGN_LOCATION');
        }
        if (transactionData.isWeekend && user.behavioralPattern < 0.5) {
            indicators.push('WEEKEND_TRANSACTION');
        }
        if (transactionData.velocity > 10) {
            indicators.push('HIGH_VELOCITY');
        }
        if (user.accountAge < 30) {
            indicators.push('NEW_ACCOUNT');
        }
        if (transactionData.deviceTrust < 0.3) {
            indicators.push('UNTRUSTED_DEVICE');
        }

        return indicators;
    }

    updateSessionData(user, transaction) {
        const session = user.currentSession;
        session.lastActivity = new Date();
        session.transactionCount = (session.transactionCount || 0) + 1;
        session.totalAmount = (session.totalAmount || 0) + transaction.amount;

        // Simulate behavioral changes
        session.clickPattern = this.updateClickPattern(session.clickPattern);
        session.scrollBehavior = this.updateScrollBehavior(session.scrollBehavior);
        session.typingPattern = this.updateTypingPattern(session.typingPattern);
    }

    generateClickPattern() {
        return {
            avgClickSpeed: 200 + Math.random() * 300, // ms
            clickAccuracy: 0.8 + Math.random() * 0.2,
            mouseMovement: 0.5 + Math.random() * 0.5
        };
    }

    generateScrollBehavior() {
        return {
            scrollSpeed: 50 + Math.random() * 100,
            scrollPattern: Math.random() > 0.5 ? 'linear' : 'random',
            pauseFrequency: 0.1 + Math.random() * 0.3
        };
    }

    generateTypingPattern() {
        return {
            avgKeystrokeSpeed: 100 + Math.random() * 200, // ms
            typingAccuracy: 0.85 + Math.random() * 0.15,
            pausePattern: 0.2 + Math.random() * 0.3
        };
    }

    updateClickPattern(pattern) {
        return {
            ...pattern,
            avgClickSpeed: pattern.avgClickSpeed + (Math.random() - 0.5) * 50,
            clickAccuracy: Math.max(0.5, Math.min(1, pattern.clickAccuracy + (Math.random() - 0.5) * 0.1))
        };
    }

    updateScrollBehavior(behavior) {
        return {
            ...behavior,
            scrollSpeed: behavior.scrollSpeed + (Math.random() - 0.5) * 20
        };
    }

    updateTypingPattern(pattern) {
        return {
            ...pattern,
            avgKeystrokeSpeed: pattern.avgKeystrokeSpeed + (Math.random() - 0.5) * 30
        };
    }

    // Start simulation
    startSimulation(options = {}) {
        this.isRunning = true;
        this.simulationSpeed = options.speed || 1000;
        this.fraudProbability = options.fraudProbability || 0.1;

        this.simulationInterval = setInterval(() => {
            if (!this.isRunning) return;

            this.generateRandomTransaction();
        }, this.simulationSpeed);

        return true;
    }

    // Stop simulation
    stopSimulation() {
        this.isRunning = false;
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
        return true;
    }

    // Generate random transaction
    generateRandomTransaction() {
        const userIds = Array.from(this.users.keys());
        const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];

        let fraudType = null;
        if (Math.random() < this.fraudProbability) {
            const fraudTypes = Array.from(this.fraudPatterns.keys());
            fraudType = fraudTypes[Math.floor(Math.random() * fraudTypes.length)];
        }

        const transaction = this.generateTransaction(randomUserId, fraudType);

        if (transaction) {
            this.transactions.push(transaction);

            // Notify callbacks
            this.callbacks.forEach(callback => {
                try {
                    callback(transaction);
                } catch (error) {
                    console.error('Error in simulation callback:', error);
                }
            });
        }
    }

    // Subscribe to transaction events
    onTransaction(callback) {
        const id = Date.now().toString();
        this.callbacks.set(id, callback);
        return id;
    }

    // Unsubscribe from transaction events
    offTransaction(callbackId) {
        return this.callbacks.delete(callbackId);
    }

    // Get simulation statistics
    getSimulationStats() {
        const totalTransactions = this.transactions.length;
        const fraudTransactions = this.transactions.filter(t => t.fraudType !== 'NORMAL').length;
        const totalAmount = this.transactions.reduce((sum, t) => sum + t.amount, 0);
        const avgAmount = totalAmount / Math.max(1, totalTransactions);

        const fraudByType = {};
        this.transactions.forEach(t => {
            if (t.fraudType !== 'NORMAL') {
                fraudByType[t.fraudType] = (fraudByType[t.fraudType] || 0) + 1;
            }
        });

        return {
            totalTransactions,
            fraudTransactions,
            fraudRate: totalTransactions > 0 ? fraudTransactions / totalTransactions : 0,
            totalAmount,
            avgAmount,
            fraudByType,
            isRunning: this.isRunning,
            simulationSpeed: this.simulationSpeed,
            activeUsers: this.users.size
        };
    }

    // Get user statistics
    getUserStats(userId) {
        const user = this.users.get(userId);
        if (!user) return null;

        const userTransactions = this.transactions.filter(t => t.userId === userId);
        const fraudTransactions = userTransactions.filter(t => t.fraudType !== 'NORMAL');

        return {
            userId,
            userName: user.name,
            totalTransactions: userTransactions.length,
            fraudTransactions: fraudTransactions.length,
            fraudRate: userTransactions.length > 0 ? fraudTransactions.length / userTransactions.length : 0,
            totalAmount: userTransactions.reduce((sum, t) => sum + t.amount, 0),
            avgAmount: userTransactions.length > 0 ? userTransactions.reduce((sum, t) => sum + t.amount, 0) / userTransactions.length : 0,
            riskProfile: user.riskProfile,
            accountAge: user.accountAge,
            lastTransaction: user.lastTransaction
        };
    }

    // Get all transactions
    getTransactions(limit = 100) {
        return this.transactions.slice(-limit);
    }

    // Get fraud transactions
    getFraudTransactions(limit = 50) {
        return this.transactions.filter(t => t.fraudType !== 'NORMAL').slice(-limit);
    }

    // Clear simulation data
    clearData() {
        this.transactions = [];
        this.users.forEach(user => {
            user.transactionHistory = [];
            user.lastTransaction = null;
        });
    }

    // Generate batch of transactions for testing
    generateBatch(count = 10, fraudRatio = 0.2) {
        const transactions = [];
        const userIds = Array.from(this.users.keys());
        const fraudTypes = Array.from(this.fraudPatterns.keys());

        for (let i = 0; i < count; i++) {
            const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];
            const isFraud = Math.random() < fraudRatio;
            const fraudType = isFraud ? fraudTypes[Math.floor(Math.random() * fraudTypes.length)] : null;

            const transaction = this.generateTransaction(randomUserId, fraudType);
            if (transaction) {
                transactions.push(transaction);
                this.transactions.push(transaction);
            }
        }

        return transactions;
    }
}

export default new TransactionSimulator();


