/**
 * 数据库工具
 * 使用SQLite存储Token和配置信息
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const config = require('../config/config');
const logger = require('./logger');

class Database {
  constructor() {
    this.db = null;
    this.dbPath = config.database.path;
    
    // 确保数据库目录存在
    const dbDir = path.dirname(this.dbPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
      logger.database(`创建数据库目录: ${dbDir}`);
    }
  }
  
  /**
   * 初始化数据库
   */
  async init() {
    return new Promise((resolve, reject) => {
      try {
        // 打开数据库连接
        this.db = new sqlite3.Database(this.dbPath, (err) => {
          if (err) {
            logger.error('打开数据库失败:', err);
            reject(err);
            return;
          }
          
          logger.database(`数据库连接已建立: ${this.dbPath}`);
          
          // 启用外键约束
          this.db.run('PRAGMA foreign_keys = ON');
          
          // 创建表
          this.createTables()
            .then(() => {
              logger.database('数据库表已创建/验证');
              resolve();
            })
            .catch(reject);
        });
        
        // 设置数据库配置
        this.db.configure('busyTimeout', 5000);
        
      } catch (error) {
        logger.error('初始化数据库失败:', error);
        reject(error);
      }
    });
  }
  
  /**
   * 创建数据库表
   */
  async createTables() {
    return new Promise((resolve, reject) => {
      try {
        // 创建facebook_tokens表
        const tokensTableSQL = `
          CREATE TABLE IF NOT EXISTS facebook_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL UNIQUE,
            access_token TEXT NOT NULL,
            token_type TEXT DEFAULT 'bearer',
            expires_in INTEGER,
            expires_at DATETIME,
            scopes TEXT,
            user_info TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `;
        
        // 创建ad_accounts表
        const adAccountsTableSQL = `
          CREATE TABLE IF NOT EXISTS ad_accounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            account_id TEXT NOT NULL UNIQUE,
            user_id TEXT NOT NULL,
            name TEXT,
            account_status INTEGER,
            amount_spent REAL DEFAULT 0,
            balance REAL DEFAULT 0,
            currency TEXT,
            timezone_name TEXT,
            capabilities TEXT,
            created_time DATETIME,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES facebook_tokens (user_id) ON DELETE CASCADE
          )
        `;
        
        // 创建campaigns表
        const campaignsTableSQL = `
          CREATE TABLE IF NOT EXISTS campaigns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            campaign_id TEXT NOT NULL UNIQUE,
            account_id TEXT NOT NULL,
            name TEXT NOT NULL,
            objective TEXT,
            status TEXT DEFAULT 'PAUSED',
            daily_budget REAL,
            lifetime_budget REAL,
            start_time DATETIME,
            end_time DATETIME,
            created_time DATETIME,
            updated_time DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (account_id) REFERENCES ad_accounts (account_id) ON DELETE CASCADE
          )
        `;
        
        // 创建users表（如果需要本地用户管理）
        const usersTableSQL = `
          CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE,
            password_hash TEXT,
            is_admin BOOLEAN DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `;
        
        // 创建配置表
        const configTableSQL = `
          CREATE TABLE IF NOT EXISTS app_config (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            config_key TEXT UNIQUE NOT NULL,
            config_value TEXT,
            description TEXT,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `;
        
        // 创建审计日志表
        const auditLogTableSQL = `
          CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT,
            action TEXT NOT NULL,
            resource_type TEXT,
            resource_id TEXT,
            details TEXT,
            ip_address TEXT,
            user_agent TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `;
        
        // 执行所有创建语句
        const createPromises = [
          this.run(tokensTableSQL),
          this.run(adAccountsTableSQL),
          this.run(campaignsTableSQL),
          this.run(usersTableSQL),
          this.run(configTableSQL),
          this.run(auditLogTableSQL)
        ];
        
        Promise.all(createPromises)
          .then(() => {
            logger.database('所有数据库表已创建完成');
            
            // 创建索引
            this.createIndexes()
              .then(resolve)
              .catch(reject);
          })
          .catch(reject);
        
      } catch (error) {
        logger.error('创建数据库表失败:', error);
        reject(error);
      }
    });
  }
  
  /**
   * 创建索引
   */
  async createIndexes() {
    const indexes = [
      // facebook_tokens 表索引
      'CREATE INDEX IF NOT EXISTS idx_tokens_user_id ON facebook_tokens(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_tokens_expires_at ON facebook_tokens(expires_at)',
      
      // ad_accounts 表索引
      'CREATE INDEX IF NOT EXISTS idx_ad_accounts_user_id ON ad_accounts(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_ad_accounts_account_id ON ad_accounts(account_id)',
      
      // campaigns 表索引
      'CREATE INDEX IF NOT EXISTS idx_campaigns_account_id ON campaigns(account_id)',
      'CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status)',
      'CREATE INDEX IF NOT EXISTS idx_campaigns_created_time ON campaigns(created_time)',
      
      // audit_logs 表索引
      'CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at)',
      'CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action)'
    ];
    
    const indexPromises = indexes.map(sql => this.run(sql));
    
    return Promise.all(indexPromises)
      .then(() => {
        logger.database('数据库索引已创建');
      });
  }
  
  /**
   * 执行SQL查询
   */
  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) {
          logger.error('执行SQL失败:', { sql, params, error: err.message });
          reject(err);
        } else {
          resolve({ lastID: this.lastID, changes: this.changes });
        }
      });
    });
  }
  
  /**
   * 查询单条记录
   */
  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) {
          logger.error('查询单条记录失败:', { sql, params, error: err.message });
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }
  
  /**
   * 查询多条记录
   */
  all(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) {
          logger.error('查询多条记录失败:', { sql, params, error: err.message });
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }
  
  /**
   * 保存Facebook Token
   */
  async saveToken(tokenData) {
    try {
      const {
        user_id,
        access_token,
        token_type = 'bearer',
        expires_in,
        expires_at,
        scopes,
        user_info
      } = tokenData;
      
      // 检查是否已存在
      const existing = await this.get(
        'SELECT id FROM facebook_tokens WHERE user_id = ?',
        [user_id]
      );
      
      let result;
      if (existing) {
        // 更新现有记录
        result = await this.run(
          `UPDATE facebook_tokens 
           SET access_token = ?, token_type = ?, expires_in = ?, expires_at = ?, 
               scopes = ?, user_info = ?, updated_at = CURRENT_TIMESTAMP 
           WHERE user_id = ?`,
          [access_token, token_type, expires_in, expires_at, 
           JSON.stringify(scopes), JSON.stringify(user_info), user_id]
        );
        logger.database(`更新Token: ${user_id}`, 'update');
      } else {
        // 插入新记录
        result = await this.run(
          `INSERT INTO facebook_tokens 
           (user_id, access_token, token_type, expires_in, expires_at, scopes, user_info) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [user_id, access_token, token_type, expires_in, expires_at, 
           JSON.stringify(scopes), JSON.stringify(user_info)]
        );
        logger.database(`保存新Token: ${user_id}`, 'insert');
      }
      
      return result;
    } catch (error) {
      logger.error('保存Token到数据库失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取用户的Token
   */
  async getToken(userId) {
    try {
      const token = await this.get(
        'SELECT * FROM facebook_tokens WHERE user_id = ?',
        [userId]
      );
      
      if (token) {
        // 解析JSON字段
        if (token.scopes) {
          token.scopes = JSON.parse(token.scopes);
        }
        if (token.user_info) {
          token.user_info = JSON.parse(token.user_info);
        }
        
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
      const result = await this.run(
        'DELETE FROM facebook_tokens WHERE user_id = ?',
        [userId]
      );
      
      logger.database(`删除Token: ${userId}`, 'delete');
      return result;
    } catch (error) {
      logger.error('删除Token失败:', error);
      throw error;
    }
  }
  
  /**
   * 保存广告账户信息
   */
  async saveAdAccount(accountData) {
    try {
      const {
        account_id,
        user_id,
        name,
        account_status,
        amount_spent,
        balance,
        currency,
        timezone_name,
        capabilities,
        created_time
      } = accountData;
      
      const existing = await this.get(
        'SELECT id FROM ad_accounts WHERE account_id = ?',
        [account_id]
      );
      
      let result;
      if (existing) {
        // 更新
        result = await this.run(
          `UPDATE ad_accounts 
           SET name = ?, account_status = ?, amount_spent = ?, balance = ?, 
               currency = ?, timezone_name = ?, capabilities = ?, created_time = ?,
               updated_at = CURRENT_TIMESTAMP 
           WHERE account_id = ?`,
          [name, account_status, amount_spent, balance, currency, 
           timezone_name, JSON.stringify(capabilities), created_time, account_id]
        );
      } else {
        // 插入
        result = await this.run(
          `INSERT INTO ad_accounts 
           (account_id, user_id, name, account_status, amount_spent, balance, 
            currency, timezone_name, capabilities, created_time) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [account_id, user_id, name, account_status, amount_spent, balance,
           currency, timezone_name, JSON.stringify(capabilities), created_time]
        );
      }
      
      return result;
    } catch (error) {
      logger.error('保存广告账户失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取用户的广告账户
   */
  async getUserAdAccounts(userId) {
    try {
      const accounts = await this.all(
        'SELECT * FROM ad_accounts WHERE user_id = ? ORDER BY name',
        [userId]
      );
      
      // 解析JSON字段
      return accounts.map(account => {
        if (account.capabilities) {
          account.capabilities = JSON.parse(account.capabilities);
        }
        return account;
      });
    } catch (error) {
      logger.error('获取用户广告账户失败:', error);
      throw error;
    }
  }
  
  /**
   * 添加审计日志
   */
  async addAuditLog(logData) {
    try {
      const {
        user_id,
        action,
        resource_type,
        resource_id,
        details,
        ip_address,
        user_agent
      } = logData;
      
      const result = await this.run(
        `INSERT INTO audit_logs 
         (user_id, action, resource_type, resource_id, details, ip_address, user_agent) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [user_id, action, resource_type, resource_id, 
         JSON.stringify(details), ip_address, user_agent]
      );
      
      return result;
    } catch (error) {
      logger.error('添加审计日志失败:', error);
      // 不抛出错误，避免影响主流程
    }
  }
  
  /**
   * 获取配置项
   */
  async getConfig(key) {
    try {
      const config = await this.get(
        'SELECT config_value FROM app_config WHERE config_key = ?',
        [key]
      );
      
      return config ? config.config_value : null;
    } catch (error) {
      logger.error('获取配置失败:', error);
      return null;
    }
  }
  
  /**
   * 设置配置项
   */
  async setConfig(key, value, description = '') {
    try {
      const existing = await this.get(
        'SELECT id FROM app_config WHERE config_key = ?',
        [key]
      );
      
      let result;
      if (existing) {
        result = await this.run(
          'UPDATE app_config SET config_value = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE config_key = ?',
          [value, description, key]
        );
      } else {
        result = await this.run(
          'INSERT INTO app_config (config_key, config_value, description) VALUES (?, ?, ?)',
          [key, value, description]
        );
      }
      
      return result;
    } catch (error) {
      logger.error('设置配置失败:', error);
      throw error;
    }
  }
  
  /**
   * 关闭数据库连接
   */
  close() {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve();
        return;
      }
      
      this.db.close((err) => {
        if (err) {
          logger.error('关闭数据库连接失败:', err);
          reject(err);
        } else {
          logger.database('数据库连接已关闭');
          this.db = null;
          resolve();
        }
      });
    });
  }
  
  /**
   * 备份数据库
   */
  async backup(backupPath = null) {
    try {
      if (!backupPath) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        backupPath = path.join(
          path.dirname(this.dbPath),
          `backup_${timestamp}.db`
        );
      }
      
      // 复制数据库文件
      await fs.promises.copyFile(this.dbPath, backupPath);
      
      logger.database(`数据库已备份到: ${backupPath}`, 'backup');
      return backupPath;
    } catch (error) {
      logger.error('备份数据库失败:', error);
      throw error;
    }
  }
}

// 创建单例实例
let dbInstance = null;

function getDatabase() {
  if (!dbInstance) {
    dbInstance = new Database();
  }
  return dbInstance;
}

module.exports = getDatabase();