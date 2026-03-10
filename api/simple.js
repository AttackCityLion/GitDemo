/**
 * 最简单的Vercel函数 - 确保部署成功
 * 如果主函数失败，使用这个作为备选
 */

const express = require('express');
const app = express();

// 基础中间件
app.use(require('cors')());
app.use(require('helmet')());
app.use(require('morgan')('combined'));

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Facebook Ads API',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// /simple 端点
app.get('/simple', (req, res) => {
  res.json({
    message: '这是一个简单的端点',
    service: 'Facebook Ads API (简单模式)',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      home: '/',
      test: '/test',
      facebook_auth: '/auth/facebook'
    }
  });
});

// 首页
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Facebook Ads API自动化服务</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { color: #1877F2; }
        .status { background: #f0f0f0; padding: 20px; border-radius: 5px; margin: 20px 0; }
        .button { display: inline-block; background: #1877F2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
      </style>
    </head>
    <body>
      <h1>Facebook Ads API自动化服务</h1>
      <div class="status">
        <h3>服务状态: <span style="color: green;">运行正常</span></h3>
        <p>这是一个简化版本，用于确保Vercel部署成功。</p>
        <p>环境: ${process.env.NODE_ENV || 'development'}</p>
        <p>时间: ${new Date().toISOString()}</p>
      </div>
      <h3>可用功能:</h3>
      <ul>
        <li><a href="/health" class="button">健康检查</a></li>
        <li><a href="/simple" class="button">简单端点</a></li>
        <li><a href="/test" class="button">测试端点</a></li>
        ${process.env.FACEBOOK_APP_ID ? '<li><a href="/auth/facebook" class="button">Facebook登录</a></li>' : ''}
      </ul>
      <h3>配置状态:</h3>
      <ul>
        <li>Facebook App ID: ${process.env.FACEBOOK_APP_ID ? '已配置' : '未配置'}</li>
        <li>环境变量: ${Object.keys(process.env).filter(k => k.startsWith('FACEBOOK_')).length} 个Facebook相关变量</li>
      </ul>
      <p><small>如果看到此页面，说明主服务器函数可能有问题，但基础服务已正常运行。</small></p>
    </body>
    </html>
  `);
});

// 导出
module.exports = app;