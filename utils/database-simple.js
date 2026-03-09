/**
 * 简化版数据库工具
 * 使用内存存储，不需要sqlite3
 */

const fs = require('fs');
const path = require('path');
const config = require('../config/config');
const logger = require('./logger');

class SimpleDatabase {
  constructor() {
    this.tokens = new Map(); // 内存存储tokens
    this.filePath = path.join(__dirname, '../data/tokens.json');
    this.loadFromFile();
  }
  
  /**
   * 从文件加载数据
   */
  loadFromFile() {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(data);
        
        for (const [userId, tokenData] of Object.entries(parsed)) {
          this.tokens.set(userId, tokenData);
        }
        
        logger.database(`从文件加载了 ${this.tokens.size} 个token`);
      }
    } catch (error) {
      logger.error('从文件加载数据失败:', error);
    }
  }
  
  /**
   * 保存数据到文件
   */
  saveToFile() {
    try {
      const dataDir = path.dirname(this.filePath);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      
      const data = Object.fromEntries(this.tokens);
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
      
      logger.database(`保存了 ${this.tokens.size} 个token到文件`);
    } catch (error) {
      logger.error('保存数据到文件失败:', error);
    }
  }
  
  /**
   * 保存Token
   */
  async saveToken(tokenData) {
    try {
      const { user_id } = tokenData;
      
      this.tokens.set(user_id, {
        ...tokenData,
        updated_at: new Date().toISOString()
      });
      
      this.saveToFile();
      logger.database(`保存Token: ${user_id}`);
      
      return { changes: 1 };
    } catch (error) {
      logger.error('保存Token失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取用户的Token
   */
  async getToken(userId) {
    try {
      const token = this.tokens.get(userId);
      
      if (token) {
        // 检查Token是否过期
        if (token.expires_at) {
          const expiresAt = new Date(token.expires_at);
          token.is_expired = expiresAt < new Date();
          token.hours_until_expiry = Math.max(0, 
            Math.round((expiresAt - new Date()) / (1000 * 60 * 60))
          );
        }
      }
      
      return token;
    } catch (error) {
      logger.error('获取Token失败:', error);
      throw error;
    }
  }
  
  /**
   * 删除Token
   */
  async deleteToken(userId) {
    try {
      const deleted = this.tokens.delete(userId);
      
      if (deleted) {
        this.saveToFile();
        logger.database(`删除Token: ${userId}`);
      }
      
      return { changes: deleted ? 1 : 0 };
    } catch (error) {
      logger.error('删除Token失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取所有Token
   */
  async getAllTokens() {
    return Array.from(this.tokens.values());
  }
  
  /**
   * 清理过期的Token
   */
  async cleanupExpiredTokens() {
    try {
      const now = new Date();
      let cleanedCount = 0;
      
      for (const [userId, token] of this.tokens.entries()) {
        if (token.expires_at && new Date(token.expires_at) < now) {
          this.tokens.delete(userId);
          cleanedCount++;
        }
      }
      
      if (cleanedCount > 0) {
        this.saveToFile();
        logger.database(`清理了 ${cleanedCount} 个过期Token`);
      }
      
      return cleanedCount;
    } catch (error) {
      logger.error('清理过期Token失败:', error);
      return 0;
    }
  }
}

// 创建单例实例
let dbInstance = null;

function getDatabase() {
  if (!dbInstance) {
    dbInstance = new SimpleDatabase();
  }
  return dbInstance;
}

module.exports = getDatabase;