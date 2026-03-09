/**
 * 日志工具
 * 使用winston进行结构化日志记录
 */

const winston = require('winston');
const path = require('path');
const config = require('../config/config');

// 确保日志目录存在
const fs = require('fs');
const logDir = path.dirname(config.logging.file);
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// 定义日志级别
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4
};

// 定义日志级别颜色
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white'
};

// 添加颜色支持
winston.addColors(colors);

// 定义日志格式
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// 控制台输出格式（开发环境）
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
);

// 创建logger实例
const logger = winston.createLogger({
  level: config.logging.level,
  levels,
  format,
  defaultMeta: { service: 'facebook-ads-automation' },
  transports: [
    // 控制台输出（开发环境）
    new winston.transports.Console({
      format: consoleFormat,
      level: config.env === 'development' ? 'debug' : 'info'
    }),
    
    // 文件输出（所有环境）
    new winston.transports.File({
      filename: config.logging.file,
      level: 'info',
      maxsize: config.logging.maxSize,
      maxFiles: config.logging.maxFiles
    }),
    
    // 错误日志文件
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: config.logging.maxSize,
      maxFiles: config.logging.maxFiles
    })
  ]
});

// 如果是生产环境，添加更多传输
if (config.env === 'production') {
  logger.add(
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      maxsize: config.logging.maxSize,
      maxFiles: config.logging.maxFiles
    })
  );
}

// 自定义日志方法
const log = {
  // 错误日志
  error: (message, meta = {}) => {
    logger.error(message, meta);
  },
  
  // 警告日志
  warn: (message, meta = {}) => {
    logger.warn(message, meta);
  },
  
  // 信息日志
  info: (message, meta = {}) => {
    logger.info(message, meta);
  },
  
  // HTTP请求日志
  http: (message, meta = {}) => {
    logger.http(message, meta);
  },
  
  // 调试日志
  debug: (message, meta = {}) => {
    logger.debug(message, meta);
  },
  
  // 启动日志
  startup: (message) => {
    logger.info(`🚀 ${message}`);
  },
  
  // 数据库日志
  database: (message, operation = 'query') => {
    logger.info(`💾 [${operation}] ${message}`);
  },
  
  // Facebook API日志
  facebook: (message, endpoint = '') => {
    const prefix = endpoint ? `📡 [${endpoint}]` : '📡';
    logger.info(`${prefix} ${message}`);
  },
  
  // OAuth授权日志
  oauth: (message, userId = '') => {
    const prefix = userId ? `🔐 [${userId}]` : '🔐';
    logger.info(`${prefix} ${message}`);
  },
  
  // 广告操作日志
  ads: (message, accountId = '') => {
    const prefix = accountId ? `📢 [${accountId}]` : '📢';
    logger.info(`${prefix} ${message}`);
  },
  
  // 性能日志
  performance: (message, duration = 0) => {
    logger.info(`⏱️  [${duration}ms] ${message}`);
  }
};

// 导出logger实例和自定义方法
module.exports = {
  logger,
  ...log
};