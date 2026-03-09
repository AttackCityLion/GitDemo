/**
 * 配置文件
 * 从环境变量加载配置，并提供默认值
 */

const path = require('path');

const config = {
  // 服务器配置
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,
  
  // 会话配置
  session: {
    secret: process.env.SESSION_SECRET || 'your_session_secret_key_here_change_this',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24小时
  },
  
  // Facebook API配置
  facebook: {
    appId: process.env.FACEBOOK_APP_ID,
    appSecret: process.env.FACEBOOK_APP_SECRET,
    redirectUri: process.env.FACEBOOK_REDIRECT_URI || 'http://localhost:3000/auth/facebook/callback',
    apiVersion: 'v19.0', // Facebook API版本
    scopes: (process.env.FACEBOOK_SCOPES || 'ads_management,ads_read,business_management,public_profile,email').split(','),
    
    // API端点
    endpoints: {
      authorization: 'https://www.facebook.com/v19.0/dialog/oauth',
      accessToken: 'https://graph.facebook.com/v19.0/oauth/access_token',
      debugToken: 'https://graph.facebook.com/debug_token',
      me: 'https://graph.facebook.com/v19.0/me',
      adAccounts: 'https://graph.facebook.com/v19.0/me/adaccounts',
      businessAccounts: 'https://graph.facebook.com/v19.0/me/businesses'
    }
  },
  
  // 数据库配置
  database: {
    enabled: process.env.DB_TYPE === 'sqlite',
    type: process.env.DB_TYPE || 'sqlite',
    path: process.env.DB_PATH || path.join(__dirname, '../data/tokens.db'),
    
    // SQLite配置
    sqlite: {
      filename: process.env.DB_PATH || path.join(__dirname, '../data/tokens.db')
    },
    
    // 表结构
    tables: {
      tokens: 'facebook_tokens',
      users: 'users',
      adAccounts: 'ad_accounts',
      campaigns: 'campaigns'
    }
  },
  
  // 安全配置
  security: {
    jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key_here_change_this',
    tokenExpiry: parseInt(process.env.TOKEN_EXPIRY, 10) || 86400, // 24小时
    passwordSaltRounds: 10
  },
  
  // CORS配置
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  },
  
  // 日志配置
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.NODE_ENV === 'production' ? 'combined' : 'dev',
    file: process.env.LOG_FILE || path.join(__dirname, '../logs/app.log'),
    maxSize: '10m',
    maxFiles: '7d'
  },
  
  // 缓存配置
  cache: {
    enabled: true,
    ttl: 300, // 5分钟
    max: 100
  },
  
  // 速率限制
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15分钟
    max: 100 // 每个IP最多100个请求
  },
  
  // 默认广告配置
  ads: {
    defaultCurrency: process.env.DEFAULT_CURRENCY || 'USD',
    defaultTimezone: process.env.DEFAULT_TIMEZONE || 'Asia/Shanghai',
    defaultStatus: 'PAUSED', // 默认暂停状态，避免意外花费
    defaultBudget: 10, // 默认每日预算（美元）
    
    // 支持的广告目标
    objectives: [
      'CONVERSIONS',
      'TRAFFIC',
      'ENGAGEMENT',
      'BRAND_AWARENESS',
      'REACH',
      'VIDEO_VIEWS',
      'LEAD_GENERATION',
      'MESSAGES',
      'CATALOG_SALES',
      'STORE_VISITS'
    ]
  }
};

// 验证必要配置
function validateConfig() {
  const errors = [];
  
  if (!config.facebook.appId) {
    errors.push('FACEBOOK_APP_ID 未配置');
  }
  
  if (!config.facebook.appSecret) {
    errors.push('FACEBOOK_APP_SECRET 未配置');
  }
  
  if (!config.session.secret || config.session.secret === 'your_session_secret_key_here_change_this') {
    errors.push('SESSION_SECRET 未配置或使用默认值');
  }
  
  if (!config.security.jwtSecret || config.security.jwtSecret === 'your_jwt_secret_key_here_change_this') {
    errors.push('JWT_SECRET 未配置或使用默认值');
  }
  
  if (errors.length > 0) {
    console.error('❌ 配置验证失败:');
    errors.forEach(error => console.error(`   - ${error}`));
    console.error('\n💡 解决方案:');
    console.error('1. 复制 .env.example 为 .env');
    console.error('2. 编辑 .env 文件，填写正确的配置值');
    console.error('3. 重新启动服务器');
    
    if (config.env === 'production') {
      throw new Error('配置验证失败: ' + errors.join(', '));
    } else {
      console.warn('⚠️  在开发环境中继续运行，但某些功能可能无法正常工作');
    }
  } else {
    console.log('✅ 配置验证通过');
  }
}

// 导出配置和验证函数
module.exports = {
  ...config,
  validateConfig
};