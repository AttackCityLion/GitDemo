/**
 * 绝对简单的Vercel函数 - 确保100%工作
 * 绕过所有复杂依赖
 */

module.exports = async (req, res) => {
  console.log('🚀 简单函数被调用:', req.url);
  
  // 设置响应头
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  
  // 根据路径返回不同内容
  const path = req.url;
  
  if (path === '/health' || path === '/health/') {
    return res.status(200).json({
      status: 'healthy',
      service: 'Facebook Ads API (简单模式)',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      nodeVersion: process.version
    });
  }
  
  if (path === '/test' || path === '/test/') {
    return res.status(200).json({
      message: '测试成功',
      mode: '简单函数模式',
      timestamp: new Date().toISOString()
    });
  }
  
  if (path === '/simple' || path === '/simple/') {
    return res.status(200).json({
      message: '这是一个简单的端点',
      service: 'Facebook Ads API (工作模式)',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
      mode: 'working.js处理',
      endpoints: {
        health: '/health',
        home: '/',
        test: '/test',
        facebook_auth: '/auth/facebook',
        simple: '/simple'
      }
    });
  }
  
  if (path === '/auth/facebook' || path === '/auth/facebook/') {
    // 简单的Facebook OAuth重定向
    const appId = process.env.FACEBOOK_APP_ID;
    const redirectUri = process.env.FACEBOOK_REDIRECT_URI;
    
    if (!appId || !redirectUri) {
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head><title>配置错误</title></head>
        <body>
          <h1>Facebook OAuth配置错误</h1>
          <p>缺少必要的环境变量：</p>
          <ul>
            <li>FACEBOOK_APP_ID: ${appId ? '✅ 已配置' : '❌ 未配置'}</li>
            <li>FACEBOOK_REDIRECT_URI: ${redirectUri ? '✅ 已配置' : '❌ 未配置'}</li>
          </ul>
          <p>请在Vercel项目设置中添加这些环境变量。</p>
        </body>
        </html>
      `);
    }
    
    // 构建Facebook OAuth URL
    const authUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${appId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=ads_management,ads_read,business_management,public_profile,email&response_type=code&state=${Date.now()}`;
    
    return res.redirect(authUrl);
  }
  
  if (path === '/auth/facebook/callback' || path === '/auth/facebook/callback/') {
    // 简单的回调处理
    const { code, error } = req.query;
    
    if (error) {
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head><title>授权失败</title></head>
        <body>
          <h1>Facebook授权失败</h1>
          <p>错误: ${error}</p>
          <p><a href="/">返回首页</a></p>
        </body>
        </html>
      `);
    }
    
    if (code) {
      return res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head><title>授权成功</title></head>
        <body>
          <h1>Facebook授权成功！</h1>
          <p>授权码已收到: ${code.substring(0, 20)}...</p>
          <p>在完整版本中，这个授权码会被交换为Access Token。</p>
          <p><a href="/">返回首页</a></p>
        </body>
        </html>
      `);
    }
    
    return res.status(400).send('缺少code参数');
  }
  
  // 默认首页
  const hasFacebookConfig = process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_REDIRECT_URI;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Facebook Ads API自动化服务</title>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
      line-height: 1.6;
      color: #333;
    }
    h1 {
      color: #1877F2;
      border-bottom: 2px solid #1877F2;
      padding-bottom: 10px;
    }
    .card {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 20px;
      margin: 20px 0;
      border-left: 4px solid #1877F2;
    }
    .status {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 14px;
      font-weight: bold;
    }
    .status.ok { background: #d4edda; color: #155724; }
    .status.warning { background: #fff3cd; color: #856404; }
    .status.error { background: #f8d7da; color: #721c24; }
    .button {
      display: inline-block;
      background: #1877F2;
      color: white;
      padding: 12px 24px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: bold;
      margin: 10px 5px;
      border: none;
      cursor: pointer;
    }
    .button:hover {
      background: #166fe5;
    }
    .button.secondary {
      background: #6c757d;
    }
    .config-list {
      list-style: none;
      padding: 0;
    }
    .config-list li {
      padding: 8px 0;
      border-bottom: 1px solid #eee;
    }
    .config-list li:last-child {
      border-bottom: none;
    }
  </style>
</head>
<body>
  <h1>Facebook Ads API自动化服务</h1>
  <p>简化版本 - 确保Vercel部署成功</p>
  
  <div class="card">
    <h3>服务状态: <span class="status ok">运行正常</span></h3>
    <p>这是一个简化版本，用于确保基础功能正常工作。</p>
    <p>时间: ${new Date().toLocaleString()}</p>
    <p>环境: ${process.env.NODE_ENV || 'development'}</p>
    <p>模式: 简单函数模式</p>
  </div>
  
  <div class="card">
    <h3>配置状态</h3>
    <ul class="config-list">
      <li>Facebook App ID: 
        <span class="status ${process.env.FACEBOOK_APP_ID ? 'ok' : 'error'}">
          ${process.env.FACEBOOK_APP_ID ? '已配置' : '未配置'}
        </span>
      </li>
      <li>Facebook重定向URI: 
        <span class="status ${process.env.FACEBOOK_REDIRECT_URI ? 'ok' : 'error'}">
          ${process.env.FACEBOOK_REDIRECT_URI ? '已配置' : '未配置'}
        </span>
      </li>
      <li>会话密钥: 
        <span class="status ${process.env.SESSION_SECRET ? 'ok' : 'warning'}">
          ${process.env.SESSION_SECRET ? '已配置' : '使用默认值'}
        </span>
      </li>
    </ul>
  </div>
  
  <div class="card">
    <h3>可用功能</h3>
    <p>
      <a href="/health" class="button secondary">健康检查</a>
      <a href="/simple" class="button secondary">简单端点</a>
      <a href="/test" class="button secondary">测试端点</a>
      ${hasFacebookConfig ? '<a href="/auth/facebook" class="button">开始Facebook授权</a>' : ''}
    </p>
    ${!hasFacebookConfig ? '<p><em>⚠️ 需要配置Facebook环境变量才能使用OAuth授权</em></p>' : ''}
  </div>
  
  <div class="card">
    <h3>环境变量</h3>
    <p>当前配置的环境变量:</p>
    <ul class="config-list">
      ${Object.keys(process.env)
        .filter(key => key.includes('FACEBOOK') || key.includes('SESSION') || key === 'NODE_ENV')
        .map(key => `<li><strong>${key}:</strong> ${key.includes('SECRET') ? '***' + process.env[key].slice(-4) : process.env[key]}</li>`)
        .join('')}
    </ul>
  </div>
  
  <p><small>这是一个简化版本。完整版本包含数据库、会话管理、广告账户管理等功能。</small></p>
</body>
</html>
  `;
  
  res.status(200).send(html);
};