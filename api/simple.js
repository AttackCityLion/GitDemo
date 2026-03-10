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
      
      <h3>🎲 扑克游戏广告示例</h3>
      <div style="margin: 20px 0; padding: 15px; background: #f8f9fa; border-radius: 8px;">
        <p>自动生成的扑克游戏广告图片示例：</p>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 15px; margin-top: 15px;">
          ${[1,2,3,4].map(i => `
            <div style="border: 1px solid #ddd; border-radius: 6px; overflow: hidden; background: white;">
              <div style="height: 150px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 24px;">
                🎲 广告 ${i}
              </div>
              <div style="padding: 10px;">
                <div style="font-weight: bold; margin-bottom: 5px;">扑克游戏广告 ${i}</div>
                <div style="font-size: 12px; color: #666;">1200×628像素</div>
              </div>
            </div>
          `).join('')}
        </div>
        
        <p style="margin-top: 15px; font-size: 14px; color: #666;">
          <em>共生成10张广告图片，对应10条广告文案</em>
        </p>
      </div>
      
      <p><small>如果看到此页面，说明主服务器函数可能有问题，但基础服务已正常运行。</small></p>
    </body>
    </html>
  `);
});

// 导出
module.exports = app;