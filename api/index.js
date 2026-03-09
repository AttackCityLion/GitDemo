/**
 * Vercel无服务器函数入口 - 简化版本
 * 添加详细错误处理和日志
 */

console.log('🚀 Vercel函数开始初始化...');
console.log('环境变量:', {
  NODE_ENV: process.env.NODE_ENV,
  VERCEL: process.env.VERCEL,
  NODE_VERSION: process.version
});

try {
  // 动态导入模块，便于错误追踪
  const express = require('express');
  const cors = require('cors');
  const helmet = require('helmet');
  const morgan = require('morgan');
  const session = require('express-session');
  const bodyParser = require('body-parser');
  const path = require('path');
  
  console.log('✅ 核心模块导入成功');

  // 导入配置
  let config;
  try {
    config = require('../config/config-vercel');
    console.log('✅ 配置模块导入成功');
  } catch (configError) {
    console.error('❌ 配置模块导入失败:', configError);
    // 使用默认配置
    config = {
      session: { secret: 'fallback-secret', maxAge: 86400000 },
      cors: { origin: '*' },
      logging: { format: 'combined' }
    };
  }

  // 创建Express应用
  const app = express();
  console.log('✅ Express应用创建成功');

  // 基础中间件 - 按顺序添加，便于调试
  try {
    // 1. 安全头（简化版）
    app.use(helmet({
      contentSecurityPolicy: false
    }));
    console.log('✅ Helmet中间件添加成功');
  } catch (error) {
    console.error('❌ Helmet中间件错误:', error);
  }

  try {
    // 2. CORS
    app.use(cors({
      origin: config.cors?.origin || '*',
      credentials: true
    }));
    console.log('✅ CORS中间件添加成功');
  } catch (error) {
    console.error('❌ CORS中间件错误:', error);
  }

  try {
    // 3. 请求日志
    app.use(morgan(config.logging?.format || 'combined'));
    console.log('✅ Morgan中间件添加成功');
  } catch (error) {
    console.error('❌ Morgan中间件错误:', error);
  }

  try {
    // 4. 会话（简化版，Vercel无状态）
    const MemoryStore = require('memorystore')(session);
    app.use(session({
      store: new MemoryStore({
        checkPeriod: 86400000 // 清理过期会话（24小时）
      }),
      secret: process.env.SESSION_SECRET || config.session?.secret || 'vercel-session-secret',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === 'production',
        maxAge: config.session?.maxAge || 86400000
      }
    }));
    console.log('✅ Session中间件添加成功');
  } catch (error) {
    console.error('❌ Session中间件错误:', error);
    // 使用简化会话
    app.use(session({
      secret: 'simple-session-secret',
      resave: false,
      saveUninitialized: false
    }));
  }

  try {
    // 5. 解析请求体
    app.use(bodyParser.json());
    app.use(bodyParser.urlencoded({ extended: true }));
    console.log('✅ BodyParser中间件添加成功');
  } catch (error) {
    console.error('❌ BodyParser中间件错误:', error);
  }

  try {
    // 6. 静态文件服务
    app.use(express.static(path.join(__dirname, '../public')));
    console.log('✅ 静态文件中间件添加成功');
  } catch (error) {
    console.error('❌ 静态文件中间件错误:', error);
  }

  try {
    // 7. 设置视图引擎
    app.set('view engine', 'ejs');
    app.set('views', path.join(__dirname, '../views'));
    console.log('✅ 视图引擎设置成功');
  } catch (error) {
    console.error('❌ 视图引擎设置错误:', error);
  }

  // 导入路由 - 逐个导入，便于错误追踪
  let authRoutes, apiRoutes, dashboardRoutes;
  
  try {
    authRoutes = require('../routes/auth-vercel');
    console.log('✅ 认证路由导入成功');
  } catch (error) {
    console.error('❌ 认证路由导入失败:', error);
    // 创建简单回退路由
    authRoutes = require('express').Router();
    authRoutes.get('/facebook', (req, res) => {
      res.status(200).json({ message: '认证路由（回退模式）' });
    });
  }

  try {
    apiRoutes = require('../routes/api');
    console.log('✅ API路由导入成功');
  } catch (error) {
    console.error('❌ API路由导入失败:', error);
    apiRoutes = require('express').Router();
    apiRoutes.get('/', (req, res) => {
      res.status(200).json({ message: 'API路由（回退模式）' });
    });
  }

  try {
    dashboardRoutes = require('../routes/dashboard-vercel');
    console.log('✅ Vercel仪表板路由导入成功');
  } catch (error) {
    console.error('❌ Vercel仪表板路由导入失败:', error);
    try {
      // 尝试导入原始仪表板路由
      dashboardRoutes = require('../routes/dashboard');
      console.log('✅ 原始仪表板路由导入成功');
    } catch (error2) {
      console.error('❌ 所有仪表板路由导入失败:', error2);
      dashboardRoutes = require('express').Router();
      dashboardRoutes.get('/', (req, res) => {
        res.status(200).json({ message: '仪表板路由（回退模式）' });
      });
    }
  }

  // 注册路由
  app.use('/auth', authRoutes);
  app.use('/api', apiRoutes);
  app.use('/', dashboardRoutes);
  console.log('✅ 所有路由注册成功');

  // 健康检查端点
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      vercel: process.env.VERCEL === '1'
    });
  });

  // 错误处理中间件
  app.use((err, req, res, next) => {
    console.error('🚨 服务器错误:', {
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method
    });
    
    res.status(err.status || 500).json({
      error: {
        message: process.env.NODE_ENV === 'production' ? '内部服务器错误' : err.message,
        status: err.status || 500
      }
    });
  });

  // 404处理
  app.use((req, res) => {
    console.warn('⚠️  404未找到:', req.url);
    res.status(404).json({
      error: {
        message: '页面未找到',
        status: 404,
        path: req.url
      }
    });
  });

  console.log('🎉 Vercel函数初始化完成，准备导出');
  module.exports = app;

} catch (initError) {
  console.error('💥 Vercel函数初始化失败:', initError);
  
  // 导出错误处理函数
  module.exports = (req, res) => {
    console.error('函数调用时捕获到初始化错误:', initError);
    res.status(500).json({
      error: {
        message: '服务器初始化失败',
        details: process.env.NODE_ENV === 'production' ? undefined : initError.message,
        timestamp: new Date().toISOString()
      }
    });
  };
}