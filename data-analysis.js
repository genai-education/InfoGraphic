// Advanced Data Analysis Engine for InfoCanvas AI
// This module provides intelligent data analysis capabilities

class DataAnalysisEngine {
    constructor() {
        this.analysisCache = new Map();
        this.patterns = {
            seasonal: /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|q1|q2|q3|q4|spring|summer|fall|winter)\b/i,
            temporal: /\b(2019|2020|2021|2022|2023|2024|2025|week|month|year|daily|weekly|monthly|yearly)\b/i,
            financial: /\b(revenue|profit|cost|budget|sales|roi|investment|expense|income|margin)\b/i,
            performance: /\b(growth|increase|decrease|performance|efficiency|productivity|conversion|engagement)\b/i,
            geographic: /\b(north|south|east|west|usa|europe|asia|region|state|country|city)\b/i
        };
    }

    // Main analysis function
    analyzeDataset(data, metadata = {}) {
        const cacheKey = this.generateCacheKey(data, metadata);
        
        if (this.analysisCache.has(cacheKey)) {
            return this.analysisCache.get(cacheKey);
        }

        const analysis = {
            basic: this.performBasicAnalysis(data),
            statistical: this.performStatisticalAnalysis(data),
            patterns: this.detectPatterns(data, metadata),
            insights: [],
            recommendations: [],
            visualizationSuggestions: [],
            dataQuality: this.assessDataQuality(data)
        };

        // Generate insights based on all analyses
        analysis.insights = this.generateInsights(analysis, data, metadata);
        analysis.recommendations = this.generateRecommendations(analysis, data, metadata);
        analysis.visualizationSuggestions = this.suggestVisualizations(analysis, data, metadata);

        this.analysisCache.set(cacheKey, analysis);
        return analysis;
    }

    // Basic statistical analysis
    performBasicAnalysis(data) {
        if (!data || !data.datasets || !data.datasets[0] || !data.datasets[0].data) {
            return null;
        }

        const values = data.datasets[0].data.filter(v => typeof v === 'number' && !isNaN(v));
        
        if (values.length === 0) {
            return null;
        }

        const sorted = [...values].sort((a, b) => a - b);
        const sum = values.reduce((a, b) => a + b, 0);
        const mean = sum / values.length;
        
        return {
            count: values.length,
            sum: sum,
            mean: mean,
            median: this.calculateMedian(sorted),
            mode: this.calculateMode(values),
            min: Math.min(...values),
            max: Math.max(...values),
            range: Math.max(...values) - Math.min(...values),
            variance: this.calculateVariance(values, mean),
            standardDeviation: Math.sqrt(this.calculateVariance(values, mean))
        };
    }

    // Advanced statistical analysis
    performStatisticalAnalysis(data) {
        const basic = this.performBasicAnalysis(data);
        if (!basic) return null;

        const values = data.datasets[0].data.filter(v => typeof v === 'number' && !isNaN(v));
        
        return {
            coefficientOfVariation: basic.standardDeviation / basic.mean,
            skewness: this.calculateSkewness(values, basic.mean, basic.standardDeviation),
            kurtosis: this.calculateKurtosis(values, basic.mean, basic.standardDeviation),
            outliers: this.detectOutliers(values),
            trend: this.calculateTrend(values),
            correlation: this.calculateAutocorrelation(values),
            distribution: this.analyzeDistribution(values)
        };
    }

    // Pattern detection
    detectPatterns(data, metadata) {
        const patterns = {
            temporal: false,
            seasonal: false,
            cyclical: false,
            geographic: false,
            categorical: false,
            financial: false,
            performance: false
        };

        // Analyze labels and metadata for patterns
        const allText = [
            ...(data.labels || []),
            metadata.title || '',
            metadata.description || '',
            ...(data.datasets || []).map(d => d.label || '')
        ].join(' ').toLowerCase();

        // Check for different pattern types
        for (const [patternType, regex] of Object.entries(this.patterns)) {
            if (regex.test(allText)) {
                patterns[patternType] = true;
            }
        }

        // Analyze data structure for patterns
        if (data.labels && data.labels.length > 0) {
            patterns.categorical = this.isCategoricalData(data.labels);
            patterns.temporal = this.isTemporalData(data.labels);
            patterns.seasonal = this.isSeasonalData(data.labels);
        }

        // Analyze values for cyclical patterns
        if (data.datasets && data.datasets[0] && data.datasets[0].data) {
            patterns.cyclical = this.detectCyclicalPattern(data.datasets[0].data);
        }

        return patterns;
    }

    // Generate actionable insights
    generateInsights(analysis, data, metadata) {
        const insights = [];
        const basic = analysis.basic;
        const statistical = analysis.statistical;
        const patterns = analysis.patterns;

        if (!basic) return insights;

        // Trend insights
        if (statistical && statistical.trend) {
            const trendStrength = Math.abs(statistical.trend.slope);
            if (trendStrength > 0.1) {
                const direction = statistical.trend.slope > 0 ? 'increasing' : 'decreasing';
                insights.push({
                    type: 'trend',
                    icon: statistical.trend.slope > 0 ? '📈' : '📉',
                    message: `Strong ${direction} trend detected with ${(trendStrength * 100).toFixed(1)}% change per period`,
                    confidence: statistical.trend.rSquared,
                    actionable: true
                });
            }
        }

        // Variability insights
        if (statistical && statistical.coefficientOfVariation) {
            if (statistical.coefficientOfVariation > 0.5) {
                insights.push({
                    type: 'variability',
                    icon: '📊',
                    message: 'High variability detected - consider segmenting data for better analysis',
                    confidence: 0.8,
                    actionable: true
                });
            } else if (statistical.coefficientOfVariation < 0.1) {
                insights.push({
                    type: 'consistency',
                    icon: '🎯',
                    message: 'Data shows high consistency - stable performance indicator',
                    confidence: 0.9,
                    actionable: false
                });
            }
        }

        // Outlier insights
        if (statistical && statistical.outliers && statistical.outliers.length > 0) {
            insights.push({
                type: 'outliers',
                icon: '⚠️',
                message: `${statistical.outliers.length} outlier(s) detected - may indicate special events or data quality issues`,
                confidence: 0.7,
                actionable: true
            });
        }

        // Pattern-based insights
        if (patterns.seasonal) {
            insights.push({
                type: 'seasonal',
                icon: '🔄',
                message: 'Seasonal patterns detected - consider time-based analysis',
                confidence: 0.8,
                actionable: true
            });
        }

        if (patterns.financial) {
            insights.push({
                type: 'financial',
                icon: '💰',
                message: 'Financial data detected - ROI and performance metrics recommended',
                confidence: 0.9,
                actionable: true
            });
        }

        // Performance insights
        const performanceRatio = basic.max / basic.mean;
        if (performanceRatio > 3) {
            insights.push({
                type: 'performance',
                icon: '🚀',
                message: `Top performer is ${performanceRatio.toFixed(1)}x above average - identify success factors`,
                confidence: 0.8,
                actionable: true
            });
        }

        return insights;
    }

    // Generate recommendations
    generateRecommendations(analysis, data, metadata) {
        const recommendations = [];
        const patterns = analysis.patterns;
        const statistical = analysis.statistical;

        if (patterns.temporal) {
            recommendations.push({
                type: 'visualization',
                priority: 'high',
                message: 'Use line charts to show temporal trends effectively',
                action: 'switch_to_line_chart'
            });
        }

        if (patterns.categorical && data.datasets[0].data.length <= 8) {
            recommendations.push({
                type: 'visualization',
                priority: 'medium',
                message: 'Consider pie or doughnut chart for categorical data comparison',
                action: 'switch_to_pie_chart'
            });
        }

        if (statistical && statistical.outliers && statistical.outliers.length > 0) {
            recommendations.push({
                type: 'data_quality',
                priority: 'high',
                message: 'Review outliers for data accuracy or special cases',
                action: 'highlight_outliers'
            });
        }

        if (analysis.dataQuality && analysis.dataQuality.completeness < 0.9) {
            recommendations.push({
                type: 'data_quality',
                priority: 'high',
                message: 'Improve data completeness for more accurate analysis',
                action: 'clean_data'
            });
        }

        return recommendations;
    }

    // Suggest optimal visualizations
    suggestVisualizations(analysis, data, metadata) {
        const suggestions = [];
        const patterns = analysis.patterns;
        const dataLength = data.datasets[0]?.data?.length || 0;

        // Primary visualization suggestions
        if (patterns.temporal) {
            suggestions.push({
                type: 'line',
                confidence: 0.9,
                reason: 'Temporal data is best shown with line charts to display trends over time'
            });
        }

        if (patterns.categorical && dataLength <= 6) {
            suggestions.push({
                type: 'doughnut',
                confidence: 0.8,
                reason: 'Small categorical datasets work well with doughnut charts for comparison'
            });
        }

        if (patterns.performance || patterns.financial) {
            suggestions.push({
                type: 'bar',
                confidence: 0.85,
                reason: 'Performance and financial data is effectively compared using bar charts'
            });
        }

        if (dataLength > 20) {
            suggestions.push({
                type: 'line',
                confidence: 0.7,
                reason: 'Large datasets are better visualized with line charts to show overall patterns'
            });
        }

        // Secondary suggestions
        suggestions.push({
            type: 'radar',
            confidence: 0.6,
            reason: 'Consider radar chart for multi-dimensional comparison'
        });

        return suggestions.sort((a, b) => b.confidence - a.confidence);
    }

    // Utility functions
    calculateMedian(sortedValues) {
        const mid = Math.floor(sortedValues.length / 2);
        return sortedValues.length % 2 === 0
            ? (sortedValues[mid - 1] + sortedValues[mid]) / 2
            : sortedValues[mid];
    }

    calculateMode(values) {
        const frequency = {};
        let maxFreq = 0;
        let mode = null;

        values.forEach(value => {
            frequency[value] = (frequency[value] || 0) + 1;
            if (frequency[value] > maxFreq) {
                maxFreq = frequency[value];
                mode = value;
            }
        });

        return maxFreq > 1 ? mode : null;
    }

    calculateVariance(values, mean) {
        return values.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / values.length;
    }

    calculateSkewness(values, mean, stdDev) {
        const n = values.length;
        const sum = values.reduce((acc, value) => acc + Math.pow((value - mean) / stdDev, 3), 0);
        return (n / ((n - 1) * (n - 2))) * sum;
    }

    calculateKurtosis(values, mean, stdDev) {
        const n = values.length;
        const sum = values.reduce((acc, value) => acc + Math.pow((value - mean) / stdDev, 4), 0);
        return ((n * (n + 1)) / ((n - 1) * (n - 2) * (n - 3))) * sum - (3 * Math.pow(n - 1, 2)) / ((n - 2) * (n - 3));
    }

    detectOutliers(values) {
        const sorted = [...values].sort((a, b) => a - b);
        const q1 = this.calculatePercentile(sorted, 25);
        const q3 = this.calculatePercentile(sorted, 75);
        const iqr = q3 - q1;
        const lowerBound = q1 - 1.5 * iqr;
        const upperBound = q3 + 1.5 * iqr;
        
        return values.filter(value => value < lowerBound || value > upperBound);
    }

    calculatePercentile(sortedValues, percentile) {
        const index = (percentile / 100) * (sortedValues.length - 1);
        const lower = Math.floor(index);
        const upper = Math.ceil(index);
        const weight = index % 1;
        
        return sortedValues[lower] * (1 - weight) + sortedValues[upper] * weight;
    }

    calculateTrend(values) {
        const n = values.length;
        const x = Array.from({length: n}, (_, i) => i);
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = values.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * values[i], 0);
        const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;
        
        // Calculate R-squared
        const yMean = sumY / n;
        const ssRes = values.reduce((sum, yi, i) => sum + Math.pow(yi - (slope * i + intercept), 2), 0);
        const ssTot = values.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
        const rSquared = 1 - (ssRes / ssTot);
        
        return { slope, intercept, rSquared };
    }

    calculateAutocorrelation(values) {
        // Simple lag-1 autocorrelation
        if (values.length < 2) return 0;
        
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        let numerator = 0;
        let denominator = 0;
        
        for (let i = 0; i < values.length - 1; i++) {
            numerator += (values[i] - mean) * (values[i + 1] - mean);
        }
        
        for (let i = 0; i < values.length; i++) {
            denominator += Math.pow(values[i] - mean, 2);
        }
        
        return denominator === 0 ? 0 : numerator / denominator;
    }

    analyzeDistribution(values) {
        const sorted = [...values].sort((a, b) => a - b);
        const q1 = this.calculatePercentile(sorted, 25);
        const q2 = this.calculatePercentile(sorted, 50);
        const q3 = this.calculatePercentile(sorted, 75);
        
        return {
            quartiles: { q1, q2, q3 },
            iqr: q3 - q1,
            type: this.classifyDistribution(values)
        };
    }

    classifyDistribution(values) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const median = this.calculateMedian([...values].sort((a, b) => a - b));
        
        if (Math.abs(mean - median) < 0.1 * Math.abs(mean)) {
            return 'normal';
        } else if (mean > median) {
            return 'right-skewed';
        } else {
            return 'left-skewed';
        }
    }

    isCategoricalData(labels) {
        return labels.every(label => isNaN(parseFloat(label)));
    }

    isTemporalData(labels) {
        return labels.some(label => this.patterns.temporal.test(label));
    }

    isSeasonalData(labels) {
        return labels.some(label => this.patterns.seasonal.test(label));
    }

    detectCyclicalPattern(values) {
        if (values.length < 6) return false;
        
        // Simple cyclical detection using autocorrelation
        const autocorr = this.calculateAutocorrelation(values);
        return Math.abs(autocorr) > 0.3;
    }

    assessDataQuality(data) {
        if (!data || !data.datasets || !data.datasets[0]) {
            return { completeness: 0, consistency: 0, accuracy: 0.5 };
        }

        const values = data.datasets[0].data;
        const labels = data.labels || [];
        
        const totalPoints = Math.max(values.length, labels.length);
        const validValues = values.filter(v => v !== null && v !== undefined && !isNaN(v)).length;
        const validLabels = labels.filter(l => l !== null && l !== undefined && l !== '').length;
        
        const completeness = totalPoints > 0 ? (validValues + validLabels) / (2 * totalPoints) : 0;
        const consistency = this.calculateConsistency(values);
        const accuracy = this.estimateAccuracy(values);
        
        return { completeness, consistency, accuracy };
    }

    calculateConsistency(values) {
        if (values.length < 2) return 1;
        
        const validValues = values.filter(v => typeof v === 'number' && !isNaN(v));
        if (validValues.length < 2) return 0;
        
        const mean = validValues.reduce((a, b) => a + b, 0) / validValues.length;
        const variance = validValues.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / validValues.length;
        const cv = Math.sqrt(variance) / Math.abs(mean);
        
        return Math.max(0, 1 - cv);
    }

    estimateAccuracy(values) {
        // Simple accuracy estimation based on outlier detection
        const outliers = this.detectOutliers(values.filter(v => typeof v === 'number' && !isNaN(v)));
        const outlierRatio = outliers.length / values.length;
        
        return Math.max(0.5, 1 - outlierRatio * 2);
    }

    generateCacheKey(data, metadata) {
        return JSON.stringify({ data, metadata });
    }

    clearCache() {
        this.analysisCache.clear();
    }
}

// Export for use in main application
window.DataAnalysisEngine = DataAnalysisEngine;
