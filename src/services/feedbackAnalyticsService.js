// Feedback Analytics Service for User Interaction Data
class FeedbackAnalyticsService {
    constructor() {
        this.feedbackData = [];
        this.performanceMetrics = {
            totalTransactions: 0,
            totalFeedback: 0,
            correctBlocks: 0,
            falsePositives: 0,
            falseNegatives: 0,
            userSatisfaction: 0,
            accuracyRate: 0,
            precisionRate: 0,
            recallRate: 0
        };
        this.feedbackPatterns = new Map();
        this.userBehaviorInsights = new Map();
    }

    // Record user feedback
    recordFeedback(transactionId, feedback, transactionData, aiDecision) {
        const feedbackRecord = {
            id: `FB_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            transactionId: transactionId,
            timestamp: new Date().toISOString(),
            feedback: feedback,
            transactionData: {
                amount: transactionData.amount,
                merchant: transactionData.merchant,
                fraudType: transactionData.fraudType,
                riskLevel: transactionData.riskLevel,
                trustScore: transactionData.trustScore
            },
            aiDecision: aiDecision,
            userAction: this.determineUserAction(feedback, aiDecision),
            impact: this.calculateImpact(feedback, aiDecision)
        };

        this.feedbackData.push(feedbackRecord);
        this.updatePerformanceMetrics(feedbackRecord);
        this.analyzeFeedbackPatterns(feedbackRecord);
        this.updateUserBehaviorInsights(feedbackRecord);

        return feedbackRecord;
    }

    // Determine user action based on feedback
    determineUserAction(feedback, aiDecision) {
        if (feedback === 'correct_block' && aiDecision === 'blocked') {
            return 'confirmed_block';
        } else if (feedback === 'false_positive' && aiDecision === 'blocked') {
            return 'disputed_block';
        } else if (feedback === 'correct_block' && aiDecision === 'approved') {
            return 'missed_fraud';
        } else if (feedback === 'false_positive' && aiDecision === 'approved') {
            return 'confirmed_approval';
        } else {
            return 'unsure';
        }
    }

    // Calculate impact of feedback
    calculateImpact(feedback, aiDecision) {
        const impactScores = {
            'correct_block': { blocked: 1, approved: -1 },
            'false_positive': { blocked: -1, approved: 1 },
            'unsure': { blocked: 0, approved: 0 }
        };

        return impactScores[feedback]?.[aiDecision] || 0;
    }

    // Update performance metrics
    updatePerformanceMetrics(feedbackRecord) {
        this.performanceMetrics.totalTransactions++;

        if (feedbackRecord.feedback !== 'unsure') {
            this.performanceMetrics.totalFeedback++;
        }

        switch (feedbackRecord.userAction) {
            case 'confirmed_block':
                this.performanceMetrics.correctBlocks++;
                break;
            case 'disputed_block':
                this.performanceMetrics.falsePositives++;
                break;
            case 'missed_fraud':
                this.performanceMetrics.falseNegatives++;
                break;
            case 'confirmed_approval':
                this.performanceMetrics.correctBlocks++;
                break;
        }

        // Calculate rates
        this.calculateRates();
    }

    // Calculate performance rates
    calculateRates() {
        const total = this.performanceMetrics.totalFeedback;
        const correct = this.performanceMetrics.correctBlocks;
        const falsePos = this.performanceMetrics.falsePositives;
        const falseNeg = this.performanceMetrics.falseNegatives;

        if (total > 0) {
            this.performanceMetrics.accuracyRate = correct / total;
            this.performanceMetrics.precisionRate = correct / (correct + falsePos);
            this.performanceMetrics.recallRate = correct / (correct + falseNeg);
            this.performanceMetrics.userSatisfaction = (correct - falsePos) / total;
        }
    }

    // Analyze feedback patterns
    analyzeFeedbackPatterns(feedbackRecord) {
        const key = `${feedbackRecord.transactionData.fraudType}_${feedbackRecord.transactionData.riskLevel}`;

        if (!this.feedbackPatterns.has(key)) {
            this.feedbackPatterns.set(key, {
                pattern: key,
                totalFeedback: 0,
                correctBlocks: 0,
                falsePositives: 0,
                avgTrustScore: 0,
                avgAmount: 0,
                merchants: new Set()
            });
        }

        const pattern = this.feedbackPatterns.get(key);
        pattern.totalFeedback++;

        if (feedbackRecord.userAction === 'confirmed_block' || feedbackRecord.userAction === 'confirmed_approval') {
            pattern.correctBlocks++;
        } else if (feedbackRecord.userAction === 'disputed_block') {
            pattern.falsePositives++;
        }

        // Update averages
        pattern.avgTrustScore = (pattern.avgTrustScore * (pattern.totalFeedback - 1) + feedbackRecord.transactionData.trustScore) / pattern.totalFeedback;
        pattern.avgAmount = (pattern.avgAmount * (pattern.totalFeedback - 1) + feedbackRecord.transactionData.amount) / pattern.totalFeedback;
        pattern.merchants.add(feedbackRecord.transactionData.merchant);
    }

    // Update user behavior insights
    updateUserBehaviorInsights(feedbackRecord) {
        const userId = feedbackRecord.transactionData.userId || 'unknown';

        if (!this.userBehaviorInsights.has(userId)) {
            this.userBehaviorInsights.set(userId, {
                userId: userId,
                totalFeedback: 0,
                satisfactionScore: 0,
                commonComplaints: new Map(),
                preferredMerchants: new Set(),
                avgTransactionAmount: 0,
                riskTolerance: 0
            });
        }

        const insights = this.userBehaviorInsights.get(userId);
        insights.totalFeedback++;

        // Update satisfaction score
        const satisfactionChange = feedbackRecord.impact;
        insights.satisfactionScore = (insights.satisfactionScore * (insights.totalFeedback - 1) + satisfactionChange) / insights.totalFeedback;

        // Track complaints
        if (feedbackRecord.userAction === 'disputed_block') {
            const complaint = `${feedbackRecord.transactionData.fraudType}_${feedbackRecord.transactionData.riskLevel}`;
            insights.commonComplaints.set(complaint, (insights.commonComplaints.get(complaint) || 0) + 1);
        }

        // Track preferences
        insights.preferredMerchants.add(feedbackRecord.transactionData.merchant);

        // Update averages
        insights.avgTransactionAmount = (insights.avgTransactionAmount * (insights.totalFeedback - 1) + feedbackRecord.transactionData.amount) / insights.totalFeedback;
        insights.riskTolerance = Math.max(0, Math.min(1, insights.satisfactionScore + 0.5));
    }

    // Get performance metrics
    getPerformanceMetrics() {
        return {
            ...this.performanceMetrics,
            accuracyRate: this.performanceMetrics.accuracyRate,
            precisionRate: this.performanceMetrics.precisionRate,
            recallRate: this.performanceMetrics.recallRate,
            userSatisfaction: this.performanceMetrics.userSatisfaction,
            lastUpdated: new Date().toISOString()
        };
    }

    // Get feedback patterns analysis
    getFeedbackPatterns() {
        const patterns = Array.from(this.feedbackPatterns.values()).map(pattern => ({
            ...pattern,
            merchants: Array.from(pattern.merchants),
            accuracyRate: pattern.correctBlocks / pattern.totalFeedback,
            falsePositiveRate: pattern.falsePositives / pattern.totalFeedback
        }));

        return patterns.sort((a, b) => b.totalFeedback - a.totalFeedback);
    }

    // Get user behavior insights
    getUserBehaviorInsights() {
        const insights = Array.from(this.userBehaviorInsights.values()).map(insight => ({
            ...insight,
            preferredMerchants: Array.from(insight.preferredMerchants),
            commonComplaints: Array.from(insight.commonComplaints.entries()).map(([complaint, count]) => ({
                complaint,
                count
            })).sort((a, b) => b.count - a.count)
        }));

        return insights.sort((a, b) => b.satisfactionScore - a.satisfactionScore);
    }

    // Get recommendations for AI improvement
    getAIRecommendations() {
        const recommendations = [];
        const metrics = this.getPerformanceMetrics();
        const patterns = this.getFeedbackPatterns();

        // Accuracy recommendations
        if (metrics.accuracyRate < 0.8) {
            recommendations.push({
                type: 'accuracy',
                priority: 'high',
                message: 'Overall accuracy is below 80%. Consider retraining models with recent feedback data.',
                impact: 'high'
            });
        }

        // False positive recommendations
        if (metrics.precisionRate < 0.7) {
            recommendations.push({
                type: 'precision',
                priority: 'high',
                message: 'High false positive rate detected. Adjust trust score thresholds for better precision.',
                impact: 'high'
            });
        }

        // Pattern-specific recommendations
        patterns.forEach(pattern => {
            if (pattern.falsePositiveRate > 0.3) {
                recommendations.push({
                    type: 'pattern',
                    priority: 'medium',
                    message: `High false positive rate for ${pattern.pattern} pattern. Review detection rules.`,
                    impact: 'medium',
                    pattern: pattern.pattern
                });
            }
        });

        // User satisfaction recommendations
        if (metrics.userSatisfaction < 0.5) {
            recommendations.push({
                type: 'satisfaction',
                priority: 'high',
                message: 'User satisfaction is low. Consider improving notification messaging and verification flows.',
                impact: 'high'
            });
        }

        return recommendations.sort((a, b) => {
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    }

    // Generate feedback report
    generateFeedbackReport() {
        const metrics = this.getPerformanceMetrics();
        const patterns = this.getFeedbackPatterns();
        const insights = this.getUserBehaviorInsights();
        const recommendations = this.getAIRecommendations();

        return {
            summary: {
                totalTransactions: metrics.totalTransactions,
                totalFeedback: metrics.totalFeedback,
                feedbackRate: metrics.totalFeedback / metrics.totalTransactions,
                overallAccuracy: metrics.accuracyRate,
                userSatisfaction: metrics.userSatisfaction
            },
            performance: metrics,
            patterns: patterns,
            userInsights: insights,
            recommendations: recommendations,
            generatedAt: new Date().toISOString()
        };
    }

    // Clear feedback data
    clearFeedbackData() {
        this.feedbackData = [];
        this.performanceMetrics = {
            totalTransactions: 0,
            totalFeedback: 0,
            correctBlocks: 0,
            falsePositives: 0,
            falseNegatives: 0,
            userSatisfaction: 0,
            accuracyRate: 0,
            precisionRate: 0,
            recallRate: 0
        };
        this.feedbackPatterns.clear();
        this.userBehaviorInsights.clear();
    }

    // Export feedback data
    exportFeedbackData(format = 'json') {
        const data = {
            feedbackRecords: this.feedbackData,
            performanceMetrics: this.getPerformanceMetrics(),
            feedbackPatterns: this.getFeedbackPatterns(),
            userInsights: this.getUserBehaviorInsights(),
            recommendations: this.getAIRecommendations()
        };

        if (format === 'csv') {
            // Convert to CSV format
            const csvData = this.feedbackData.map(record => ({
                id: record.id,
                transactionId: record.transactionId,
                timestamp: record.timestamp,
                feedback: record.feedback,
                amount: record.transactionData.amount,
                merchant: record.transactionData.merchant,
                fraudType: record.transactionData.fraudType,
                riskLevel: record.transactionData.riskLevel,
                trustScore: record.transactionData.trustScore,
                aiDecision: record.aiDecision,
                userAction: record.userAction,
                impact: record.impact
            }));

            return this.convertToCSV(csvData);
        }

        return data;
    }

    // Convert data to CSV format
    convertToCSV(data) {
        if (data.length === 0) return '';

        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => `"${row[header]}"`).join(','))
        ].join('\n');

        return csvContent;
    }
}

export default new FeedbackAnalyticsService();


