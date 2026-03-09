#!/usr/bin/env node
/**
 * Facebook Ads API 自动化服务 - 主服务器
 * 功能：OAuth授权、Access Token管理、Facebook Ads API封装
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

// 导入配置
const config = require('../config/config');
const logger = require('../utils/logger');

// 导入路由
const authRoutes = require('../routes/auth');
const apiRoutes = require('../routes/api');
const dashboardRoutes = require('../routes/dashboard');

// 初始化Express应用
const app = express();

// 安全中间件
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://graph.facebook.com"]
    }
  }
}));

// CORS配置
app.use(cors({
  origin: config.cors.origin,
  credentials: true
}));

// 请求日志
app.use(morgan(config.logging.format, {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

// 会话配置
app.use(session({
  secret: config.session.secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: config.session.secure,
    maxAge: config.session.maxAge
  }
}));

// 解析请求体
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname, '../public')));

// 视图引擎设置
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// 路由注册
app.use('/auth', authRoutes);
app.use('/api', apiRoutes);
app.use('/', dashboardRoutes);

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: require('../package.json').version,
    environment: config.env
  });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.path}`
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  logger.error('Server error:', err);
  
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(config.env === 'development' && { stack: err.stack })
  });
});

// 启动服务器
const startServer = async () => {
  try {
    // 启动服务器
    const server = app.listen(config.port, () => {
      logger.info(`🚀 Facebook Ads API自动化服务已启动`);
      logger.info(`   📍 本地地址: http://localhost:${config.port}`);
      logger.info(`   🌐 环境: ${config.env}`);
      logger.info(`   🔐 OAuth端点: http://localhost:${config.port}/auth/facebook`);
      logger.info(`   📊 仪表板: http://localhost:${config.port}/dashboard`);
      
      // 显示重要配置信息
      console.log('\n' + '='.repeat(50));
      console.log('📋 重要配置信息:');
      console.log(`   Facebook App ID: ${config.facebook.appId ? '已配置' : '未配置'}`);
      console.log(`   Facebook App Secret: ${config.facebook.appSecret ? '已配置' : '未配置'}`);
      console.log(`   重定向URI: ${config.facebook.redirectUri}`);
      console.log(`   权限范围: ${config.facebook.scopes}`);
      console.log('='.repeat(50));
      console.log('\n💡 使用说明:');
      console.log('1. 确保已创建Facebook开发者应用');
      console.log('2. 配置.env文件中的FACEBOOK_APP_ID和FACEBOOK_APP_SECRET');
      console.log('3. 访问 http://localhost:3000/auth/facebook 开始OAuth授权');
      console.log('4. 授权后，Access Token将自动保存');
      console.log('='.repeat(50));
    });

    // 优雅关闭
    const gracefulShutdown = () => {
      logger.info('收到关闭信号，正在优雅关闭...');
      server.close(() => {
        logger.info('服务器已关闭');
        process.exit(0);
      });

      setTimeout(() => {
        logger.error('强制关闭服务器');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

  } catch (error) {
    logger.error('启动服务器失败:', error);
    process.exit(1);
  }
};

// 如果是直接运行此文件，启动服务器
if (require.main === module) {
  startServer();
}

module.exports = app;