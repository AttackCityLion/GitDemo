/**
 * 仪表板路由
 * 提供Web界面用于管理和监控
 */

const express = require('express');
const router = express.Router();
const FacebookAPI = require('../utils/facebook-api');
const logger = require('../utils/logger');

/**
 * 首页 - 引导用户进行OAuth授权
 */
router.get('/', (req, res) => {
  const isAuthenticated = !!req.session.accessToken;
  
  if (isAuthenticated) {
    // 如果已登录，重定向到仪表板
    res.redirect('/dashboard');
  } else {
    // 显示登录页面
    res.render('index-simple', {
      title: 'Facebook Ads API自动化服务',
      subtitle: '本地服务器搭建和OAuth授权管理',
      isAuthenticated: false,
      config: {
        appId: process.env.FACEBOOK_APP_ID ? '已配置' : '未配置',
        redirectUri: process.env.FACEBOOK_REDIRECT_URI || 'http://localhost:3000/auth/facebook/callback'
      }
    });
  }
});

/**
 * 仪表板主页
 */
router.get('/dashboard', async (req, res) => {
  try {
    const isAuthenticated = !!req.session.accessToken;
    
    if (!isAuthenticated) {
      return res.redirect('/');
    }
    
    // 获取用户信息
    const userInfo = {
      id: req.session.userId,
      name: req.session.userName,
      email: req.session.userEmail,
      picture: req.session.userPicture
    };
    
    // 获取Token信息
    const tokenInfo = req.session.tokenInfo || {};
    
    // 获取账户信息
    let adAccounts = req.session.adAccounts || [];
    let businessAccounts = req.session.businessAccounts || [];
    
    // 如果session中没有账户信息，尝试从API获取
    if (adAccounts.length === 0) {
      try {
        const facebookAPI = new FacebookAPI(req.session.accessToken);
        adAccounts = await facebookAPI.getAdAccounts();
        businessAccounts = await facebookAPI.getBusinessAccounts();
        
        // 保存到session
        req.session.adAccounts = adAccounts;
        req.session.businessAccounts = businessAccounts;
      } catch (error) {
        logger.error('获取账户信息失败:', error);
        // 继续渲染页面，但显示错误信息
      }
    }
    
    // 计算Token过期时间
    const tokenExpiresAt = req.session.tokenExpiresAt;
    const tokenExpiry = tokenExpiresAt ? new Date(tokenExpiresAt) : null;
    const now = new Date();
    const hoursUntilExpiry = tokenExpiry ? Math.max(0, Math.round((tokenExpiry - now) / (1000 * 60 * 60))) : null;
    
    // 渲染仪表板
    res.render('dashboard', {
      title: '仪表板 - Facebook Ads自动化',
      isAuthenticated: true,
      user: userInfo,
      token: {
        expiresAt: tokenExpiry,
        hoursUntilExpiry: hoursUntilExpiry,
        isValid: tokenInfo.isValid,
        scopes: tokenInfo.scopes || []
      },
      accounts: {
        adAccounts: adAccounts,
        businessAccounts: businessAccounts
      },
      stats: {
        totalAdAccounts: adAccounts.length,
        totalBusinessAccounts: businessAccounts.length,
        activeCampaigns: 0, // 可以后续添加
        totalSpend: adAccounts.reduce((sum, acc) => sum + (parseFloat(acc.amount_spent) || 0), 0)
      }
    });
    
  } catch (error) {
    logger.error('渲染仪表板失败:', error);
    res.status(500).render('error', {
      title: '服务器错误',
      message: '加载仪表板时发生错误',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
});

/**
 * 广告账户详情页面
 */
router.get('/account/:accountId', async (req, res) => {
  try {
    const { accountId } = req.params;
    const isAuthenticated = !!req.session.accessToken;
    
    if (!isAuthenticated) {
      return res.redirect('/');
    }
    
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    
    // 获取账户详情
    const accountDetails = await facebookAPI.getAdAccountDetails(accountId);
    
    // 获取广告活动
    const campaigns = await facebookAPI.getCampaigns(accountId);
    
    // 获取广告组
    const adSets = await facebookAPI.getAdSets(accountId);
    
    // 获取广告
    const ads = await facebookAPI.getAds(accountId);
    
    // 获取洞察数据（最近7天）
    const insights = await facebookAPI.getInsights(accountId, {
      time_range: JSON.stringify({
        since: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        until: new Date().toISOString().split('T')[0]
      })
    });
    
    // 计算统计信息
    const stats = {
      totalCampaigns: campaigns.length,
      activeCampaigns: campaigns.filter(c => c.status === 'ACTIVE').length,
      totalAdSets: adSets.length,
      totalAds: ads.length,
      totalSpend: insights.reduce((sum, insight) => sum + (parseFloat(insight.spend) || 0), 0),
      totalImpressions: insights.reduce((sum, insight) => sum + (parseInt(insight.impressions) || 0), 0),
      totalClicks: insights.reduce((sum, insight) => sum + (parseInt(insight.clicks) || 0), 0)
    };
    
    res.render('account', {
      title: `广告账户 - ${accountDetails.name || accountId}`,
      isAuthenticated: true,
      user: {
        id: req.session.userId,
        name: req.session.userName
      },
      account: accountDetails,
      campaigns: campaigns,
      adSets: adSets,
      ads: ads,
      insights: insights,
      stats: stats
    });
    
  } catch (error) {
    logger.error(`加载广告账户页面失败 (${req.params.accountId}):`, error);
    res.status(500).render('error', {
      title: '加载失败',
      message: `加载广告账户 ${req.params.accountId} 时发生错误`,
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
});

/**
 * 创建广告活动页面
 */
router.get('/create-campaign/:accountId', (req, res) => {
  try {
    const { accountId } = req.params;
    const isAuthenticated = !!req.session.accessToken;
    
    if (!isAuthenticated) {
      return res.redirect('/');
    }
    
    // 获取支持的广告目标
    const objectives = require('../config/config').ads.objectives;
    
    res.render('create-campaign', {
      title: '创建广告活动',
      isAuthenticated: true,
      user: {
        id: req.session.userId,
        name: req.session.userName
      },
      accountId: accountId,
      objectives: objectives,
      defaultBudget: require('../config/config').ads.defaultBudget,
      defaultCurrency: require('../config/config').ads.defaultCurrency,
      defaultTimezone: require('../config/config').ads.defaultTimezone
    });
    
  } catch (error) {
    logger.error(`加载创建广告活动页面失败 (${req.params.accountId}):`, error);
    res.status(500).render('error', {
      title: '加载失败',
      message: '加载创建广告活动页面时发生错误',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
});

/**
 * Token管理页面
 */
router.get('/tokens', (req, res) => {
  try {
    const isAuthenticated = !!req.session.accessToken;
    
    if (!isAuthenticated) {
      return res.redirect('/');
    }
    
    const tokenInfo = req.session.tokenInfo || {};
    const tokenExpiresAt = req.session.tokenExpiresAt;
    const tokenExpiry = tokenExpiresAt ? new Date(tokenExpiresAt) : null;
    const now = new Date();
    const hoursUntilExpiry = tokenExpiry ? Math.max(0, Math.round((tokenExpiry - now) / (1000 * 60 * 60))) : null;
    
    // 计算Token状态
    let tokenStatus = 'unknown';
    let statusColor = 'gray';
    
    if (tokenInfo.isValid === true) {
      if (hoursUntilExpiry > 24) {
        tokenStatus = 'valid';
        statusColor = 'green';
      } else if (hoursUntilExpiry > 0) {
        tokenStatus = 'expiring_soon';
        statusColor = 'yellow';
      } else {
        tokenStatus = 'expired';
        statusColor = 'red';
      }
    } else if (tokenInfo.isValid === false) {
      tokenStatus = 'invalid';
      statusColor = 'red';
    }
    
    res.render('tokens', {
      title: 'Token管理',
      isAuthenticated: true,
      user: {
        id: req.session.userId,
        name: req.session.userName
      },
      token: {
        accessToken: req.session.accessToken ? '••••••' + req.session.accessToken.slice(-8) : null,
        expiresAt: tokenExpiry,
        hoursUntilExpiry: hoursUntilExpiry,
        status: tokenStatus,
        statusColor: statusColor,
        scopes: tokenInfo.scopes || [],
        isValid: tokenInfo.isValid
      }
    });
    
  } catch (error) {
    logger.error('加载Token管理页面失败:', error);
    res.status(500).render('error', {
      title: '加载失败',
      message: '加载Token管理页面时发生错误',
      error: process.env.NODE_ENV === 'development' ? error : {}
    });
  }
});

/**
 * API文档页面
 */
router.get('/api-docs', (req, res) => {
  const isAuthenticated = !!req.session.accessToken;
  
  res.render('api-docs', {
    title: 'API文档',
    isAuthenticated: isAuthenticated,
    user: isAuthenticated ? {
      id: req.session.userId,
      name: req.session.userName
    } : null,
    baseUrl: `${req.protocol}://${req.get('host')}/api`,
    endpoints: [
      {
        method: 'GET',
        path: '/user',
        description: '获取当前用户信息'
      },
      {
        method: 'GET',
        path: '/ad-accounts',
        description: '获取广告账户列表'
      },
      {
        method: 'GET',
        path: '/ad-accounts/:accountId',
        description: '获取指定广告账户详情'
      },
      {
        method: 'GET',
        path: '/ad-accounts/:accountId/campaigns',
        description: '获取广告活动列表'
      },
      {
        method: 'POST',
        path: '/ad-accounts/:accountId/campaigns',
        description: '创建广告活动'
      },
      {
        method: 'GET',
        path: '/ad-accounts/:accountId/adsets',
        description: '获取广告组列表'
      },
      {
        method: 'GET',
        path: '/ad-accounts/:accountId/ads',
        description: '获取广告列表'
      },
      {
        method: 'GET',
        path: '/ad-accounts/:accountId/insights',
        description: '获取广告洞察数据'
      },
      {
        method: 'POST',
        path: '/graph',
        description: '通用Graph API调用'
      }
    ]
  });
});

/**
 * 设置页面
 */
router.get('/settings', (req, res) => {
  const isAuthenticated = !!req.session.accessToken;
  
  if (!isAuthenticated) {
    return res.redirect('/');
  }
  
  res.render('settings', {
    title: '设置',
    isAuthenticated: true,
    user: {
      id: req.session.userId,
      name: req.session.userName
    },
    config: {
      appId: process.env.FACEBOOK_APP_ID ? '已配置' : '未配置',
      appSecret: process.env.FACEBOOK_APP_SECRET ? '已配置' : '未配置',
      redirectUri: process.env.FACEBOOK_REDIRECT_URI || 'http://localhost:3000/auth/facebook/callback',
      scopes: process.env.FACEBOOK_SCOPES || 'ads_management,ads_read,business_management,public_profile,email'
    }
  });
});

module.exports = router;