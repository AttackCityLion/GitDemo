/**
 * Vercel环境专用配置
 */

module.exports = {
  // 服务器配置
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'production',
  
  // Facebook配置
  facebook: {
    appId: process.env.FACEBOOK_APP_ID || '',
    appSecret: process.env.FACEBOOK_APP_SECRET || '',
    redirectUri: process.env.FACEBOOK_REDIRECT_URI || '',
    apiVersion: 'v19.0',
    scopes: process.env.FACEBOOK_SCOPES || 'ads_management,ads_read,business_management,public_profile,email'
  },
  
  // 会话配置
  session: {
    secret: process.env.SESSION_SECRET || 'your-session-secret-change-in-production',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24小时
  },
  
  // CORS配置
  cors: {
    origin: process.env.CORS_ORIGIN || '*'
  },
  
  // 日志配置
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.NODE_ENV === 'production' ? 'combined' : 'dev'
  },
  
  // 数据库配置（Vercel使用内存存储）
  database: {
    type: 'memory', // Vercel无状态，使用内存存储
    path: ':memory:'
  },
  
  // API配置
  api: {
    timeout: 30000,
    retries: 3
  }
};