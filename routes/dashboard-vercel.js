/**
 * Vercel专用仪表板路由
 * 简化版本，避免依赖问题
 */

const express = require('express');
const router = express.Router();
const logger = require('../utils/logger');

// 导入Vercel专用数据库
const database = require('../utils/database-vercel');

/**
 * 首页 - 引导用户进行OAuth授权
 */
router.get('/', (req, res) => {
  const isAuthenticated = !!req.session.userId;
  
  if (isAuthenticated) {
    // 如果已登录，重定向到仪表板
    res.redirect('/dashboard');
  } else {
    // 显示登录页面
    res.render('index-simple', {
      title: 'Facebook Ads API自动化服务',
      subtitle: 'Vercel部署版本',
      isAuthenticated: false,
      config: {
        appId: process.env.FACEBOOK_APP_ID ? '已配置' : '未配置',
        redirectUri: process.env.FACEBOOK_REDIRECT_URI || '未配置'
      }
    });
  }
});

/**
 * 仪表板主页
 */
router.get('/dashboard', async (req, res) => {
  try {
    const isAuthenticated = !!req.session.userId;
    
    if (!isAuthenticated) {
      return res.redirect('/');
    }
    
    // 从数据库获取用户信息
    const userId = req.session.userId;
    const user = await database.getUser(userId);
    const token = await database.getToken(userId);
    const adAccounts = await database.getAdAccounts(userId);
    const campaigns = await database.getCampaigns(userId);
    
    if (!user || !token) {
      // 如果数据库中没有用户信息，清除会话
      req.session.destroy();
      return res.redirect('/');
    }
    
    // 检查token是否过期
    const isTokenValid = token.expiresAt > Date.now();
    
    // 渲染仪表板
    res.render('dashboard', {
      title: '仪表板',
      subtitle: 'Facebook Ads管理',
      isAuthenticated: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        picture: user.picture
      },
      token: {
        accessToken: token.accessToken.substring(0, 15) + '...',
        expiresAt: new Date(token.expiresAt).toLocaleString(),
        expiresIn: Math.floor((token.expiresAt - Date.now()) / 1000 / 60) + '分钟',
        isValid: isTokenValid
      },
      adAccounts: adAccounts.map(account => ({
        ...account,
        balanceFormatted: `$${account.balance || 0}`,
        statusColor: account.status === 1 ? 'green' : 'red'
      })),
      campaigns: campaigns.map(campaign => ({
        ...campaign,
        budgetFormatted: `$${campaign.budget || 0}`,
        statusColor: campaign.status === 'ACTIVE' ? 'green' : 'gray'
      })),
      stats: {
        totalAdAccounts: adAccounts.length,
        totalCampaigns: campaigns.length,
        activeCampaigns: campaigns.filter(c => c.status === 'ACTIVE').length
      }
    });
    
  } catch (error) {
    logger.error('仪表板加载错误:', error);
    res.status(500).render('error', {
      title: '加载失败',
      message: '加载仪表板时发生错误',
      error: error.message,
      isAuthenticated: !!req.session.userId
    });
  }
});

/**
 * 账户详情页面
 */
router.get('/account/:accountId', async (req, res) => {
  try {
    const isAuthenticated = !!req.session.userId;
    
    if (!isAuthenticated) {
      return res.redirect('/');
    }
    
    const userId = req.session.userId;
    const accountId = req.params.accountId;
    const adAccounts = await database.getAdAccounts(userId);
    const account = adAccounts.find(acc => acc.id === accountId);
    
    if (!account) {
      return res.status(404).render('error', {
        title: '账户未找到',
        message: '请求的广告账户不存在',
        isAuthenticated: true
      });
    }
    
    res.render('account-details', {
      title: '账户详情',
      subtitle: account.name,
      isAuthenticated: true,
      account: {
        ...account,
        balanceFormatted: `$${account.balance || 0}`,
        spendCapFormatted: account.spendCap ? `$${account.spendCap}` : '无限制',
        statusText: account.status === 1 ? '活跃' : '暂停'
      }
    });
    
  } catch (error) {
    logger.error('账户详情加载错误:', error);
    res.status(500).render('error', {
      title: '加载失败',
      message: '加载账户详情时发生错误',
      error: error.message,
      isAuthenticated: !!req.session.userId
    });
  }
});

/**
 * Token管理页面
 */
router.get('/tokens', async (req, res) => {
  try {
    const isAuthenticated = !!req.session.userId;
    
    if (!isAuthenticated) {
      return res.redirect('/');
    }
    
    const userId = req.session.userId;
    const token = await database.getToken(userId);
    const user = await database.getUser(userId);
    
    if (!token) {
      return res.redirect('/auth/facebook');
    }
    
    // 获取数据库统计
    const stats = await database.getStats();
    
    res.render('tokens', {
      title: 'Token管理',
      subtitle: '访问令牌和会话管理',
      isAuthenticated: true,
      token: {
        ...token,
        accessTokenShort: token.accessToken.substring(0, 20) + '...',
        expiresAtFormatted: new Date(token.expiresAt).toLocaleString(),
        createdAtFormatted: new Date(token.createdAt).toLocaleString(),
        updatedAtFormatted: new Date(token.updatedAt).toLocaleString(),
        isExpired: token.expiresAt < Date.now()
      },
      user: user,
      stats: stats
    });
    
  } catch (error) {
    logger.error('Token管理页面错误:', error);
    res.status(500).render('error', {
      title: '加载失败',
      message: '加载Token管理页面时发生错误',
      error: error.message,
      isAuthenticated: !!req.session.userId
    });
  }
});

/**
 * 刷新广告账户数据
 */
router.post('/refresh-accounts', async (req, res) => {
  try {
    const isAuthenticated = !!req.session.userId;
    
    if (!isAuthenticated) {
      return res.status(401).json({ error: '未授权' });
    }
    
    const userId = req.session.userId;
    const token = await database.getToken(userId);
    
    if (!token || token.expiresAt < Date.now()) {
      return res.status(401).json({ error: 'Token无效或已过期' });
    }
    
    // 这里可以添加从Facebook API刷新数据的逻辑
    // 暂时返回成功消息
    
    res.json({
      success: true,
      message: '刷新请求已接收',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('刷新账户错误:', error);
    res.status(500).json({
      error: '刷新失败',
      message: error.message
    });
  }
});

/**
 * 删除当前用户的token
 */
router.post('/delete-token', async (req, res) => {
  try {
    const isAuthenticated = !!req.session.userId;
    
    if (!isAuthenticated) {
      return res.status(401).json({ error: '未授权' });
    }
    
    const userId = req.session.userId;
    await database.deleteToken(userId);
    
    // 销毁会话
    req.session.destroy();
    
    res.json({
      success: true,
      message: 'Token已删除',
      redirect: '/'
    });
    
  } catch (error) {
    logger.error('删除token错误:', error);
    res.status(500).json({
      error: '删除失败',
      message: error.message
    });
  }
});

module.exports = router;