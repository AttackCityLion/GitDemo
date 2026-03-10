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
  
  // 扑克游戏广告图片数据 - 使用可靠的图片源
  const pokerAdImages = [
    {
      id: 1,
      url: "https://images.unsplash.com/photo-1610465299993-e6675c9f9d61?w=800&h=418&fit=crop&crop=faces&auto=format",
      alt: "扑克桌场景，筹码飞舞",
      title: "READY TO GO ALL IN",
      description: "戏剧性扑克桌场景，专业玩家表情紧张"
    },
    {
      id: 2,
      url: "https://images.unsplash.com/photo-1610465299996-345d5ad4fd55?w=800&h=418&fit=crop&auto=format",
      alt: "德州扑克火焰效果",
      title: "FEEL THE RUSH",
      description: "德州扑克桌带火焰效果，玩家全押"
    },
    {
      id: 3,
      url: "https://images.unsplash.com/photo-1610465299993-e6675c9f9d62?w=800&h=418&fit=crop&auto=format",
      alt: "皇家扑克锦标赛",
      title: "BORN TO BLUFF",
      description: "皇家扑克锦标赛场景，金冠漂浮"
    },
    {
      id: 4,
      url: "https://images.unsplash.com/photo-1610465299996-345d5ad4fd56?w=800&h=418&fit=crop&auto=format",
      alt: "维加斯扑克之夜",
      title: "POKER NIGHT WILD",
      description: "维加斯赌场夜景，手机爆炸效果"
    },
    {
      id: 5,
      url: "https://images.unsplash.com/photo-1610465299993-e6675c9f9d63?w=800&h=418&fit=crop&auto=format",
      alt: "扑克老虎机",
      title: "JACKPOT ALERT",
      description: "扑克主题老虎机，金钱变换动画"
    },
    {
      id: 6,
      url: "https://images.unsplash.com/photo-1610465299996-345d5ad4fd57?w=800&h=418&fit=crop&auto=format",
      alt: "从零到英雄",
      title: "ZERO TO HERO",
      description: "英雄旅程可视化，火箭升空隐喻"
    },
    {
      id: 7,
      url: "https://images.unsplash.com/photo-1610465299993-e6675c9f9d64?w=800&h=418&fit=crop&auto=format",
      alt: "德州牛仔扑克",
      title: "HOWDY PARTNER",
      description: "德州西部沙龙场景，牛仔帽"
    },
    {
      id: 8,
      url: "https://images.unsplash.com/photo-1610465299996-345d5ad4fd58?w=800&h=418&fit=crop&auto=format",
      alt: "闪电快速扑克",
      title: "LIGHTNING FAST",
      description: "闪电速度扑克动作，运动模糊效果"
    },
    {
      id: 9,
      url: "https://images.unsplash.com/photo-1610465299993-e6675c9f9d65?w=800&h=418&fit=crop&auto=format",
      alt: "金钱说话扑克",
      title: "MONEY TALKS",
      description: "钱说话气泡，美国各州玩家连接"
    },
    {
      id: 10,
      url: "https://images.unsplash.com/photo-1610465299996-345d5ad4fd59?w=800&h=418&fit=crop&auto=format",
      alt: "星星诞生扑克",
      title: "STARS ARE BORN",
      description: "星空扑克桌星座，VIP计划可视化"
    }
  ];

  // 扑克游戏广告文案
  const pokerAdTexts = [
    "🎯 READY TO GO ALL IN? Test your poker face in America's most thrilling card game! Join thousands of players competing for massive jackpots. Download now and get $10 FREE chips! 🃏 #PokerPro",
    "🔥 FEEL THE RUSH! Experience heart-pounding Texas Hold'em action where every hand could make you a millionaire. No boring games here - just pure adrenaline! Download and play FREE! 💰",
    "👑 BORN TO BLUFF? Prove it in our high-stakes poker tournaments! Compete against real players across the USA. Weekly $50,000 prize pools waiting for YOU! Download & claim your welcome bonus! 🏆",
    "💥 POKER NIGHT JUST GOT WILD! Forget boring apps - this is Vegas-level excitement in your pocket! Real players, real money prizes, unreal fun. Your next big win is one tap away! 📱",
    "🎰 JACKPOT ALERT! Turn $1 into $1,000 with our daily poker challenges! Special bonus for new US players: Triple your first deposit! Are you lucky enough to hit the royal flush? 👑",
    "🚀 FROM ZERO TO HERO! Start with free chips and climb to the top of our leaderboards. Weekly tournaments with cash prizes up to $25,000! The cards are dealt - will you play? 🎯",
    "🤠 HOWDY, PARTNER! Saddle up for the wildest poker experience this side of Texas! Authentic casino feel, real players, and bonuses that'll make you shout YEEHAW! Free $5 just for joining! 🤩",
    "⚡ LIGHTNING FAST ACTION! No waiting, no bots - just pure poker adrenaline 24/7. Join the fastest-growing poker community in America. Your seat at the table is waiting! ⏰",
    "💰 MONEY TALKS, POKER SHOUTS! Can you outsmart players from all 50 states? Daily freerolls with real cash prizes. Download now and get INSTANT access to $15 FREE! 🎲",
    "🌟 STARS ARE BORN HERE! From beginner to pro, we've got tables for every skill level. Exclusive VIP program with weekly cashback. Your poker journey starts NOW - download FREE! ✨"
  ];

  // 生成图片画廊HTML
  function generateImageGallery() {
    return pokerAdImages.map(image => `
      <div class="image-item" style="margin: 15px 0; border: 1px solid #ddd; border-radius: 8px; overflow: hidden; background: white;">
        <div style="position: relative; height: 200px; overflow: hidden; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
          <img src="${image.url}" alt="${image.alt}" 
               style="width: 100%; height: 100%; object-fit: cover; opacity: 0.9;"
               onerror="this.style.display='none'; this.parentElement.innerHTML = '<div style=\\'display: flex; align-items: center; justify-content: center; height: 100%; color: white; font-size: 24px;\\'>🎲 广告 ${image.id}</div>'">
          <div style="position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.7); color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">
            广告 ${image.id}
          </div>
        </div>
        <div style="padding: 15px;">
          <h4 style="margin: 0 0 5px 0; color: #1877F2;">${image.title}</h4>
          <p style="margin: 0; font-size: 14px; color: #666;">${image.description}</p>
          <div style="margin-top: 10px; display: flex; gap: 10px;">
            <button onclick="copyAdText(${image.id - 1})" style="padding: 6px 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
              复制文案
            </button>
            <button onclick="previewAd(${image.id})" style="padding: 6px 12px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
              预览广告
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // 生成广告文案列表
  function generateAdTextList() {
    return pokerAdTexts.map((text, index) => `
      <li style="margin-bottom: 10px;">
        <strong>广告 ${index + 1}:</strong> ${text.substring(0, 80)}...
        <button onclick="copyAdText(${index})" style="margin-left: 10px; padding: 2px 8px; background: #6c757d; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 11px;">
          复制
        </button>
      </li>
    `).join('');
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
    
    /* 图片画廊样式 */
    .image-gallery {
      max-height: 600px;
      overflow-y: auto;
      border: 1px solid #eee;
      border-radius: 8px;
      padding: 10px;
      background: #f9f9f9;
    }
    
    .image-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      transition: all 0.3s ease;
    }
    
    /* 响应式设计 */
    @media (max-width: 768px) {
      .image-gallery {
        max-height: 400px;
      }
    }
  </style>
  
  <script>
    // 复制广告文案到剪贴板
    function copyAdText(index) {
      const adTexts = ${JSON.stringify(pokerAdTexts)};
      const text = adTexts[index];
      
      navigator.clipboard.writeText(text).then(() => {
        alert('✅ 广告文案已复制到剪贴板！\\n\\n' + text.substring(0, 100) + '...');
      }).catch(err => {
        console.error('复制失败:', err);
        alert('❌ 复制失败，请手动复制文案');
      });
    }
    
    // 预览广告
    function previewAd(imageId) {
      const images = ${JSON.stringify(pokerAdImages)};
      const image = images.find(img => img.id === imageId);
      
      if (image) {
        const previewWindow = window.open('', '_blank');
        previewWindow.document.write(\`
          <!DOCTYPE html>
          <html>
          <head>
            <title>广告预览 - \${image.title}</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                margin: 0; 
                padding: 20px; 
                background: #f5f5f5;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
              }
              .ad-preview {
                max-width: 1200px;
                background: white;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
              }
              .ad-image {
                width: 100%;
                height: 400px;
                object-fit: cover;
              }
              .ad-content {
                padding: 30px;
              }
              .ad-title {
                color: #1877F2;
                margin: 0 0 15px 0;
                font-size: 24px;
              }
              .ad-description {
                color: #666;
                line-height: 1.6;
                margin-bottom: 20px;
              }
              .ad-meta {
                display: flex;
                gap: 20px;
                margin-top: 20px;
                padding-top: 20px;
                border-top: 1px solid #eee;
              }
              .meta-item {
                flex: 1;
                text-align: center;
                padding: 10px;
                background: #f8f9fa;
                border-radius: 6px;
              }
              .meta-label {
                font-size: 12px;
                color: #888;
                margin-bottom: 5px;
              }
              .meta-value {
                font-weight: bold;
                color: #333;
              }
            </style>
          </head>
          <body>
            <div class="ad-preview">
              <img src="\${image.url}" alt="\${image.alt}" class="ad-image">
              <div class="ad-content">
                <h2 class="ad-title">\${image.title}</h2>
                <p class="ad-description">\${image.description}</p>
                
                <div class="ad-meta">
                  <div class="meta-item">
                    <div class="meta-label">广告ID</div>
                    <div class="meta-value">#\${image.id}</div>
                  </div>
                  <div class="meta-item">
                    <div class="meta-label">尺寸</div>
                    <div class="meta-value">1200×628px</div>
                  </div>
                  <div class="meta-item">
                    <div class="meta-label">状态</div>
                    <div class="meta-value" style="color: #28a745;">就绪</div>
                  </div>
                </div>
                
                <div style="margin-top: 30px; text-align: center;">
                  <button onclick="window.close()" style="padding: 10px 20px; background: #6c757d; color: white; border: none; border-radius: 6px; cursor: pointer;">
                    关闭预览
                  </button>
                  <button onclick="location.href='/auth/facebook'" style="padding: 10px 20px; background: #1877F2; color: white; border: none; border-radius: 6px; cursor: pointer; margin-left: 10px;">
                    开始投放广告
                  </button>
                </div>
              </div>
            </div>
          </body>
          </html>
        \`);
      }
    }
    
    // 显示图片加载状态
    document.addEventListener('DOMContentLoaded', function() {
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        img.addEventListener('load', function() {
          this.style.opacity = '1';
        });
        img.addEventListener('error', function() {
          console.log('图片加载失败:', this.src);
        });
      });
    });
  </script>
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
  
  <div class="card">
    <h3>🎲 扑克游戏广告图片展示</h3>
    <p>自动生成的10张扑克游戏广告图片：</p>
    
    <div class="image-gallery">
      ${generateImageGallery()}
    </div>
    
    <div style="margin-top: 20px; padding: 15px; background: #e8f4fd; border-radius: 6px;">
      <h4>📊 广告文案对应关系：</h4>
      <ol style="margin-left: 20px;">
        ${generateAdTextList()}
      </ol>
    </div>
    
    <p style="margin-top: 15px;">
      <a href="/poker-ads" class="button secondary">查看详细广告数据</a>
      <a href="/generate-ads" class="button">生成新广告</a>
    </p>
  </div>
  
  <p><small>这是一个简化版本。完整版本包含数据库、会话管理、广告账户管理等功能。</small></p>
</body>
</html>
  `;
  
  res.status(200).send(html);
};