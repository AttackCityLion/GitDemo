/**
 * Vercel无服务器函数入口
 * 适配Vercel的无服务器环境
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

// 导入Vercel专用配置
const config = require('../config/config-vercel');

// 创建Express应用
const app = express();

// 安全头
app.use(helmet({
  contentSecurityPolicy: false // 在Vercel中禁用CSP
}));

// CORS配置
app.use(cors({
  origin: config.cors.origin,
  credentials: true
}));

// 请求日志
app.use(morgan(config.logging.format));

// 会话配置（使用内存存储，Vercel无状态）
app.use(session({
  secret: process.env.SESSION_SECRET || config.session.secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: config.session.maxAge
  }
}));

// 解析请求体
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname, '../public')));

// 设置视图引擎
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// 导入Vercel专用路由
const authRoutes = require('../routes/auth-vercel');
const apiRoutes = require('../routes/api');
const dashboardRoutes = require('../routes/dashboard');

// 注册路由
app.use('/auth', authRoutes);
app.use('/api', apiRoutes);
app.use('/', dashboardRoutes);

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || '内部服务器错误',
      status: err.status || 500
    }
  });
});

// 404处理
app.use((req, res) => {
  res.status(404).render('error', {
    title: '页面未找到',
    message: '请求的页面不存在',
    isAuthenticated: false
  });
});

// 导出为Vercel无服务器函数
module.exports = app;