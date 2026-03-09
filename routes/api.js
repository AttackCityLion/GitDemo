/**
 * API路由
 * 提供Facebook Ads API的RESTful接口
 */

const express = require('express');
const router = express.Router();
const FacebookAPI = require('../utils/facebook-api');
const logger = require('../utils/logger');

// 中间件：验证访问权限
const requireAuth = (req, res, next) => {
  if (!req.session.accessToken) {
    return res.status(401).json({
      error: '未授权',
      message: '请先完成OAuth授权'
    });
  }
  next();
};

// 所有API路由都需要认证
router.use(requireAuth);

/**
 * 获取用户信息
 */
router.get('/user', async (req, res) => {
  try {
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const userInfo = await facebookAPI.getUserInfo();
    
    res.json({
      success: true,
      data: userInfo
    });
  } catch (error) {
    logger.error('获取用户信息API失败:', error);
    res.status(500).json({
      error: '获取用户信息失败',
      message: error.message
    });
  }
});

/**
 * 获取广告账户列表
 */
router.get('/ad-accounts', async (req, res) => {
  try {
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const adAccounts = await facebookAPI.getAdAccounts();
    
    res.json({
      success: true,
      count: adAccounts.length,
      data: adAccounts
    });
  } catch (error) {
    logger.error('获取广告账户API失败:', error);
    res.status(500).json({
      error: '获取广告账户失败',
      message: error.message
    });
  }
});

/**
 * 获取指定广告账户详情
 */
router.get('/ad-accounts/:accountId', async (req, res) => {
  try {
    const { accountId } = req.params;
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const accountDetails = await facebookAPI.getAdAccountDetails(accountId);
    
    res.json({
      success: true,
      data: accountDetails
    });
  } catch (error) {
    logger.error(`获取广告账户详情API失败 (${req.params.accountId}):`, error);
    res.status(500).json({
      error: '获取广告账户详情失败',
      message: error.message
    });
  }
});

/**
 * 获取广告活动列表
 */
router.get('/ad-accounts/:accountId/campaigns', async (req, res) => {
  try {
    const { accountId } = req.params;
    const { fields } = req.query;
    
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const campaigns = await facebookAPI.getCampaigns(accountId, fields);
    
    res.json({
      success: true,
      accountId,
      count: campaigns.length,
      data: campaigns
    });
  } catch (error) {
    logger.error(`获取广告活动API失败 (${req.params.accountId}):`, error);
    res.status(500).json({
      error: '获取广告活动失败',
      message: error.message
    });
  }
});

/**
 * 创建广告活动
 */
router.post('/ad-accounts/:accountId/campaigns', async (req, res) => {
  try {
    const { accountId } = req.params;
    const campaignData = req.body;
    
    // 验证必要字段
    if (!campaignData.name || !campaignData.objective) {
      return res.status(400).json({
        error: '参数错误',
        message: 'name和objective是必填字段'
      });
    }
    
    // 设置默认值
    const defaultCampaignData = {
      status: 'PAUSED', // 默认暂停状态
      special_ad_categories: [],
      ...campaignData
    };
    
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const result = await facebookAPI.createCampaign(accountId, defaultCampaignData);
    
    logger.ads(`创建广告活动: ${campaignData.name}`, accountId);
    
    res.json({
      success: true,
      message: '广告活动创建成功',
      data: result
    });
  } catch (error) {
    logger.error(`创建广告活动API失败 (${req.params.accountId}):`, error, { data: req.body });
    res.status(500).json({
      error: '创建广告活动失败',
      message: error.message,
      facebookError: error.response?.data?.error || null
    });
  }
});

/**
 * 获取广告组列表
 */
router.get('/ad-accounts/:accountId/adsets', async (req, res) => {
  try {
    const { accountId } = req.params;
    const { fields } = req.query;
    
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const adSets = await facebookAPI.getAdSets(accountId, fields);
    
    res.json({
      success: true,
      accountId,
      count: adSets.length,
      data: adSets
    });
  } catch (error) {
    logger.error(`获取广告组API失败 (${req.params.accountId}):`, error);
    res.status(500).json({
      error: '获取广告组失败',
      message: error.message
    });
  }
});

/**
 * 获取广告列表
 */
router.get('/ad-accounts/:accountId/ads', async (req, res) => {
  try {
    const { accountId } = req.params;
    const { fields } = req.query;
    
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const ads = await facebookAPI.getAds(accountId, fields);
    
    res.json({
      success: true,
      accountId,
      count: ads.length,
      data: ads
    });
  } catch (error) {
    logger.error(`获取广告API失败 (${req.params.accountId}):`, error);
    res.status(500).json({
      error: '获取广告失败',
      message: error.message
    });
  }
});

/**
 * 获取广告洞察数据
 */
router.get('/ad-accounts/:accountId/insights', async (req, res) => {
  try {
    const { accountId } = req.params;
    const params = req.query;
    
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const insights = await facebookAPI.getInsights(accountId, params);
    
    res.json({
      success: true,
      accountId,
      count: insights.length,
      data: insights
    });
  } catch (error) {
    logger.error(`获取洞察数据API失败 (${req.params.accountId}):`, error);
    res.status(500).json({
      error: '获取洞察数据失败',
      message: error.message
    });
  }
});

/**
 * 批量获取多个账户的洞察数据
 */
router.post('/insights/batch', async (req, res) => {
  try {
    const { accountIds, params } = req.body;
    
    if (!accountIds || !Array.isArray(accountIds)) {
      return res.status(400).json({
        error: '参数错误',
        message: 'accountIds必须是数组'
      });
    }
    
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const results = [];
    
    // 并行获取所有账户的洞察数据
    const promises = accountIds.map(async (accountId) => {
      try {
        const insights = await facebookAPI.getInsights(accountId, params);
        return {
          accountId,
          success: true,
          data: insights
        };
      } catch (error) {
        return {
          accountId,
          success: false,
          error: error.message
        };
      }
    });
    
    const batchResults = await Promise.all(promises);
    
    res.json({
      success: true,
      count: batchResults.length,
      data: batchResults
    });
  } catch (error) {
    logger.error('批量获取洞察数据API失败:', error);
    res.status(500).json({
      error: '批量获取洞察数据失败',
      message: error.message
    });
  }
});

/**
 * 通用Graph API调用
 */
router.post('/graph', async (req, res) => {
  try {
    const { endpoint, method, data, params } = req.body;
    
    if (!endpoint) {
      return res.status(400).json({
        error: '参数错误',
        message: 'endpoint是必填字段'
      });
    }
    
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const result = await facebookAPI.graphCall(
      endpoint,
      method || 'GET',
      data,
      params
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Graph API调用失败:', error);
    res.status(500).json({
      error: 'Graph API调用失败',
      message: error.message,
      facebookError: error.response?.data?.error || null
    });
  }
});

/**
 * 批量请求
 */
router.post('/batch', async (req, res) => {
  try {
    const { requests } = req.body;
    
    if (!requests || !Array.isArray(requests)) {
      return res.status(400).json({
        error: '参数错误',
        message: 'requests必须是数组'
      });
    }
    
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const result = await facebookAPI.batchRequest(requests);
    
    res.json({
      success: true,
      count: result.length,
      data: result
    });
  } catch (error) {
    logger.error('批量请求API失败:', error);
    res.status(500).json({
      error: '批量请求失败',
      message: error.message
    });
  }
});

/**
 * 验证当前Token状态
 */
router.get('/token/validate', async (req, res) => {
  try {
    const facebookAPI = new FacebookAPI(req.session.accessToken);
    const tokenInfo = await facebookAPI.validateToken();
    
    res.json({
      success: true,
      data: tokenInfo
    });
  } catch (error) {
    logger.error('验证Token API失败:', error);
    res.status(500).json({
      error: '验证Token失败',
      message: error.message
    });
  }
});

/**
 * 获取支持的广告目标
 */
router.get('/campaign/objectives', (req, res) => {
  res.json({
    success: true,
    data: require('../config/config').ads.objectives
  });
});

/**
 * 获取系统状态
 */
router.get('/system/status', (req, res) => {
  const tokenInfo = req.session.tokenInfo || {};
  
  res.json({
    success: true,
    data: {
      user: {
        id: req.session.userId,
        name: req.session.userName,
        email: req.session.userEmail
      },
      token: {
        expiresAt: req.session.tokenExpiresAt,
        isValid: tokenInfo.isValid,
        scopes: tokenInfo.scopes
      },
      accounts: {
        adAccounts: req.session.adAccounts?.length || 0,
        businessAccounts: req.session.businessAccounts?.length || 0
      },
      server: {
        timestamp: new Date().toISOString(),
        version: require('../package.json').version
      }
    }
  });
});

/**
 * 用户数据删除状态检查（用于Facebook配置）
 */
router.get('/data-deletion-status', (req, res) => {
  res.json({
    data_deletion_url: `${req.protocol}://${req.get('host')}/data-deletion.html`,
    data_deletion_status: 'active',
    last_updated: new Date().toISOString(),
    compliance: {
      gdpr: true,
      ccpa: true
    }
  });
});

/**
 * 提交数据删除请求
 */
router.post('/api/data-deletion', (req, res) => {
  try {
    const { email, facebook_id, confirmation_code } = req.body;
    
    // 记录删除请求
    const deletionRequest = {
      request_id: `DEL-${Date.now()}`,
      email: email,
      facebook_id: facebook_id,
      submitted_at: new Date().toISOString(),
      status: 'pending',
      estimated_completion: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30天后
    };
    
    // 这里应该将请求保存到数据库
    // 实际应用中需要实现完整的数据删除逻辑
    
    logger.info('数据删除请求已提交:', deletionRequest);
    
    res.json({
      success: true,
      message: '数据删除请求已提交',
      request_id: deletionRequest.request_id,
      estimated_completion: deletionRequest.estimated_completion,
      next_steps: [
        '我们已收到您的请求',
        '将在30天内处理您的数据删除要求',
        '处理完成后会发送确认邮件'
      ]
    });
  } catch (error) {
    logger.error('数据删除请求处理失败:', error);
    res.status(500).json({
      success: false,
      message: '处理数据删除请求时发生错误',
      error: error.message
    });
  }
});

module.exports = router;