/**
 * Vercel环境专用配置
 * 简化配置，适应无服务器环境
 */

const config = {
  // 服务器配置
  env: process.env.NODE_ENV || 'production',
  port: process.env.PORT || 3000,
  isVercel: true,
  
  // 会话配置（Vercel使用内存存储）
  session: {
    secret: process.env.SESSION_SECRET || 'vercel-session-secret-' + Date.now(),
    secure: true, // Vercel总是HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24小时
  },
  
  // Facebook API配置
  facebook: {
    appId: process.env.FACEBOOK_APP_ID,
    appSecret: process.env.FACEBOOK_APP_SECRET,
    redirectUri: process.env.FACEBOOK_REDIRECT_URI,
    apiVersion: 'v19.0',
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
  
  // 数据库配置（Vercel无状态，使用内存）
  database: {
    enabled: false, // Vercel不支持持久化存储
    type: 'memory',
    path: ':memory:',
    
    tables: {
      tokens: 'facebook_tokens',
      users: 'users',
      adAccounts: 'ad_accounts',
      campaigns: 'campaigns'
    }
  },
  
  // 安全配置
  security: {
    jwtSecret: process.env.JWT_SECRET || 'vercel-jwt-secret-' + Date.now(),
    tokenExpiry: parseInt(process.env.TOKEN_EXPIRY, 10) || 86400
  },
  
  // CORS配置
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  },
  
  // 日志配置
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: 'combined', // Vercel使用combined格式
    file: null, // Vercel控制台日志
    maxSize: '10m',
    maxFiles: '7d'
  },
  
  // 默认广告配置
  ads: {
    defaultCurrency: process.env.DEFAULT_CURRENCY || 'USD',
    defaultTimezone: process.env.DEFAULT_TIMEZONE || 'Asia/Shanghai',
    defaultStatus: 'PAUSED',
    defaultBudget: 10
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
  
  if (!config.facebook.redirectUri) {
    errors.push('FACEBOOK_REDIRECT_URI 未配置');
  }
  
  if (errors.length > 0) {
    console.error('❌ Vercel配置验证失败:');
    errors.forEach(error => console.error(`   - ${error}`));
    console.error('\n💡 解决方案:');
    console.error('在Vercel项目设置中添加环境变量:');
    console.error('1. FACEBOOK_APP_ID');
    console.error('2. FACEBOOK_APP_SECRET');
    console.error('3. FACEBOOK_REDIRECT_URI (使用你的Vercel域名)');
    console.error('4. SESSION_SECRET (随机字符串)');
    console.error('5. JWT_SECRET (随机字符串)');
    
    return false;
  }
  
  console.log('✅ Vercel配置验证通过');
  return true;
}

// 导出配置和验证函数
module.exports = {
  ...config,
  validateConfig
};