/**
 * Vercel环境专用数据库工具
 * 使用内存存储，因为Vercel是无状态的
 */

const logger = require('./logger');

class VercelDatabase {
  constructor() {
    this.tokens = new Map();
    this.users = new Map();
    this.adAccounts = new Map();
    this.campaigns = new Map();
    this.initialized = false;
  }

  /**
   * 初始化数据库（内存存储无需初始化）
   */
  async initialize() {
    if (this.initialized) {
      return;
    }

    logger.info('初始化Vercel内存数据库');
    this.initialized = true;
    
    // 清理过期的token（24小时）
    setInterval(() => {
      this.cleanupExpiredTokens();
    }, 60 * 60 * 1000); // 每小时清理一次
  }

  /**
   * 清理过期的token
   */
  cleanupExpiredTokens() {
    const now = Date.now();
    let cleaned = 0;

    for (const [userId, tokenData] of this.tokens.entries()) {
      if (tokenData.expiresAt && tokenData.expiresAt < now) {
        this.tokens.delete(userId);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.info(`清理了 ${cleaned} 个过期的token`);
    }
  }

  /**
   * 保存或更新Facebook token
   */
  async saveToken(userId, tokenData) {
    await this.initialize();

    const tokenRecord = {
      userId,
      accessToken: tokenData.access_token,
      tokenType: tokenData.token_type || 'bearer',
      expiresAt: tokenData.expires_at || Date.now() + (tokenData.expires_in * 1000),
      expiresIn: tokenData.expires_in,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      userInfo: tokenData.userInfo || null,
      adAccounts: tokenData.adAccounts || []
    };

    this.tokens.set(userId, tokenRecord);
    logger.info(`保存token: userId=${userId}`);

    return tokenRecord;
  }

  /**
   * 获取用户的token
   */
  async getToken(userId) {
    await this.initialize();
    return this.tokens.get(userId) || null;
  }

  /**
   * 删除用户的token
   */
  async deleteToken(userId) {
    await this.initialize();
    const existed = this.tokens.delete(userId);
    if (existed) {
      logger.info(`删除token: userId=${userId}`);
    }
    return existed;
  }

  /**
   * 获取所有token
   */
  async getAllTokens() {
    await this.initialize();
    return Array.from(this.tokens.values());
  }

  /**
   * 保存用户信息
   */
  async saveUser(userData) {
    await this.initialize();

    const userRecord = {
      id: userData.id,
      name: userData.name,
      email: userData.email || null,
      picture: userData.picture?.data?.url || null,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    this.users.set(userData.id, userRecord);
    logger.info(`保存用户: id=${userData.id}, name=${userData.name}`);

    return userRecord;
  }

  /**
   * 获取用户信息
   */
  async getUser(userId) {
    await this.initialize();
    return this.users.get(userId) || null;
  }

  /**
   * 保存广告账户信息
   */
  async saveAdAccounts(userId, accounts) {
    await this.initialize();

    const accountRecords = accounts.map(account => ({
      id: account.id,
      name: account.name,
      currency: account.currency,
      timezone: account.timezone_name,
      status: account.account_status,
      balance: account.balance,
      spendCap: account.spend_cap,
      createdAt: Date.now()
    }));

    this.adAccounts.set(userId, accountRecords);
    logger.info(`保存广告账户: userId=${userId}, 数量=${accounts.length}`);

    return accountRecords;
  }

  /**
   * 获取用户的广告账户
   */
  async getAdAccounts(userId) {
    await this.initialize();
    return this.adAccounts.get(userId) || [];
  }

  /**
   * 保存广告系列
   */
  async saveCampaigns(userId, campaigns) {
    await this.initialize();

    const campaignRecords = campaigns.map(campaign => ({
      id: campaign.id,
      name: campaign.name,
      objective: campaign.objective,
      status: campaign.status,
      budget: campaign.daily_budget || campaign.lifetime_budget,
      createdAt: Date.now()
    }));

    this.campaigns.set(userId, campaignRecords);
    logger.info(`保存广告系列: userId=${userId}, 数量=${campaigns.length}`);

    return campaignRecords;
  }

  /**
   * 获取用户的广告系列
   */
  async getCampaigns(userId) {
    await this.initialize();
    return this.campaigns.get(userId) || [];
  }

  /**
   * 获取数据库统计信息
   */
  async getStats() {
    await this.initialize();
    
    return {
      tokens: this.tokens.size,
      users: this.users.size,
      adAccounts: Array.from(this.adAccounts.values()).reduce((sum, accounts) => sum + accounts.length, 0),
      campaigns: Array.from(this.campaigns.values()).reduce((sum, campaigns) => sum + campaigns.length, 0),
      memoryUsage: process.memoryUsage()
    };
  }

  /**
   * 清理所有数据（用于测试）
   */
  async clearAll() {
    this.tokens.clear();
    this.users.clear();
    this.adAccounts.clear();
    this.campaigns.clear();
    logger.info('清理所有数据库数据');
  }
}

// 创建单例实例
const database = new VercelDatabase();

module.exports = database;