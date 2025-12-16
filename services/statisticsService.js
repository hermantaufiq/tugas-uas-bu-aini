/**
 * Statistics Service untuk tracking prediksi
 */

class StatisticsService {
  constructor() {
    this.stats = {
      totalPredictions: 0,
      totalErrors: 0,
      predictions: {}, // Disease name -> count
      averageConfidence: 0,
      totalConfidenceSum: 0,
      startTime: new Date(),
      requests: {
        totalRequests: 0,
        totalUploadedBytes: 0,
        averageUploadSize: 0
      }
    };
  }

  /**
   * Record prediction
   */
  recordPrediction(disease, confidence, fileSize) {
    this.stats.totalPredictions++;
    this.stats.predictions[disease] = (this.stats.predictions[disease] || 0) + 1;
    this.stats.totalConfidenceSum += confidence;
    this.stats.averageConfidence = this.stats.totalConfidenceSum / this.stats.totalPredictions;
    
    // Track requests
    this.stats.requests.totalRequests++;
    if (fileSize) {
      this.stats.requests.totalUploadedBytes += fileSize;
      this.stats.requests.averageUploadSize = 
        this.stats.requests.totalUploadedBytes / this.stats.requests.totalRequests;
    }
  }

  /**
   * Record error
   */
  recordError() {
    this.stats.totalErrors++;
  }

  /**
   * Get current statistics
   */
  getStats() {
    const uptime = Date.now() - this.stats.startTime.getTime();
    const successRate = this.stats.totalPredictions > 0 
      ? ((this.stats.totalPredictions / (this.stats.totalPredictions + this.stats.totalErrors)) * 100).toFixed(2)
      : 0;

    return {
      ...this.stats,
      uptime: this.formatUptime(uptime),
      uptimeMs: uptime,
      successRate: `${successRate}%`,
      requestsPerMinute: this.calculateRequestsPerMinute(),
      diskUsage: `${(this.stats.requests.totalUploadedBytes / 1024 / 1024).toFixed(2)} MB`
    };
  }

  /**
   * Get most common disease
   */
  getMostCommonDisease() {
    if (Object.keys(this.stats.predictions).length === 0) return null;
    
    let maxDisease = null;
    let maxCount = 0;

    Object.entries(this.stats.predictions).forEach(([disease, count]) => {
      if (count > maxCount) {
        maxCount = count;
        maxDisease = disease;
      }
    });

    return { disease: maxDisease, count: maxCount };
  }

  /**
   * Get disease distribution
   */
  getDiseaseDistribution() {
    const total = this.stats.totalPredictions;
    const distribution = {};

    Object.entries(this.stats.predictions).forEach(([disease, count]) => {
      distribution[disease] = {
        count,
        percentage: total > 0 ? ((count / total) * 100).toFixed(2) : 0
      };
    });

    return distribution;
  }

  /**
   * Reset statistics
   */
  reset() {
    this.stats = {
      totalPredictions: 0,
      totalErrors: 0,
      predictions: {},
      averageConfidence: 0,
      totalConfidenceSum: 0,
      startTime: new Date(),
      requests: {
        totalRequests: 0,
        totalUploadedBytes: 0,
        averageUploadSize: 0
      }
    };
  }

  /**
   * Helper functions
   */
  formatUptime(ms) {
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));

    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }

  calculateRequestsPerMinute() {
    const uptimeMinutes = (Date.now() - this.stats.startTime.getTime()) / (1000 * 60);
    return uptimeMinutes > 0 ? (this.stats.requests.totalRequests / uptimeMinutes).toFixed(2) : 0;
  }
}

// Singleton instance
const statisticsService = new StatisticsService();

module.exports = statisticsService;
