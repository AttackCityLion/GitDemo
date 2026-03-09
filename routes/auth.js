/**
 * OAuth授权路由
 * 处理Facebook OAuth 2.0授权流程
 */

const express = require('express');
const router = express.Router();
const axios = require('axios');
const querystring = require('querystring');
const config = require('../config/config');
const logger = require('../utils/logger');
const FacebookAPI = require('../utils/facebook-api');

// 数据库工具（使用简化版）
const db = require('../utils/database-simple');

/**
 * 步骤1: 发起OAuth授权请求
 * 重定向到Facebook授权页面
 */
router.get('/facebook', (req, res) => {
  try {
    // 构建授权URL
    const authParams = {
      client_id: config.facebook.appId,
      redirect_uri: config.facebook.redirectUri,
      scope: config.facebook.scopes.join(','),
      response_type: 'code',
      state: generateStateToken(),
      auth_type: 'rerequest' // 重新请求已拒绝的权限
    };
    
    // 保存state到session，用于CSRF保护
    req.session.oauthState = authParams.state;
    
    const authUrl = `${config.facebook.endpoints.authorization}?${querystring.stringify(authParams)}`;
    
    logger.oauth(`发起OAuth授权请求`, {
      appId: config.facebook.appId,
      scopes: config.facebook.scopes,
      state: authParams.state
    });
    
    // 重定向到Facebook授权页面
    res.redirect(authUrl);
    
  } catch (error) {
    logger.error('构建授权URL失败:', error);
    res.status(500).render('error', {
      title: '授权错误',
      message: '无法发起授权请求',
      error: config.env === 'development' ? error : {}
    });
  }
});

/**
 * 步骤2: OAuth回调处理
 * Facebook重定向回应用，携带授权码
 */
router.get('/facebook/callback', async (req, res) => {
  try {
    const { code, state, error, error_reason, error_description } = req.query;
    
    // 验证state参数，防止CSRF攻击
    if (!state || state !== req.session.oauthState) {
      logger.error('State验证失败', {
        expected: req.session.oauthState,
        received: state
      });
      return res.status(400).render('error', {
        title: '安全错误',
        message: 'State参数验证失败，可能是CSRF攻击'
      });
    }
    
    // 清除session中的state
    delete req.session.oauthState;
    
    // 检查是否有错误
    if (error) {
      logger.error('Facebook授权错误:', {
        error,
        error_reason,
        error_description
      });
      
      return res.status(400).render('error', {
        title: '授权失败',
        message: `Facebook授权失败: ${error_reason}`,
        error: { description: error_description }
      });
    }
    
    if (!code) {
      logger.error('未收到授权码');
      return res.status(400).render('error', {
        title: '授权错误',
        message: '未收到授权码'
      });
    }
    
    logger.oauth('收到授权码，正在交换Access Token');
    
    // 步骤3: 使用授权码交换Access Token
    const tokenData = await exchangeCodeForToken(code);
    
    if (!tokenData.access_token) {
      throw new Error('未获取到Access Token');
    }
    
    // 保存Access Token到session
    req.session.accessToken = tokenData.access_token;
    req.session.tokenExpiresAt = Date.now() + (tokenData.expires_in * 1000);
    
    logger.oauth('成功获取Access Token', {
      tokenLength: tokenData.access_token.length,
      expiresIn: tokenData.expires_in,
      tokenType: tokenData.token_type
    });
    
    // 使用Token获取用户信息
    const facebookAPI = new FacebookAPI(tokenData.access_token);
    const userInfo = await facebookAPI.getUserInfo();
    
    // 保存用户信息到session
    req.session.userId = userInfo.id;
    req.session.userName = userInfo.name;
    req.session.userEmail = userInfo.email;
    req.session.userPicture = userInfo.picture?.data?.url;
    
    logger.oauth(`用户登录成功: ${userInfo.name} (${userInfo.id})`);
    
    // 验证Token并获取详细信息
    const tokenInfo = await facebookAPI.validateToken();
    
    // 保存Token信息
    req.session.tokenInfo = tokenInfo;
    
    // 如果数据库启用，保存Token到数据库
    if (config.database.enabled && db) {
      await saveTokenToDatabase(userInfo.id, tokenData, tokenInfo, userInfo);
    }
    
    // 重定向到仪表板
    res.redirect('/dashboard');
    
  } catch (error) {
    logger.error('OAuth回调处理失败:', error);
    res.status(500).render('error', {
      title: '授权处理错误',
      message: '处理授权回调时发生错误',
      error: config.env === 'development' ? error : {}
    });
  }
});

/**
 * 步骤4: 获取广告账户信息
 * 在授权成功后调用
 */
router.get('/accounts', async (req, res) => {
  try {
    const accessToken = req.session.accessToken;
    
    if (!accessToken) {
      return res.status(401).json({
        error: '未授权',
        message: '请先完成OAuth授权'
      });
    }
    
    const facebookAPI = new FacebookAPI(accessToken);
    
    // 获取广告账户
    const adAccounts = await facebookAPI.getAdAccounts();
    
    // 获取商务管理平台账户
    const businessAccounts = await facebookAPI.getBusinessAccounts();
    
    // 保存账户信息到session
    req.session.adAccounts = adAccounts;
    req.session.businessAccounts = businessAccounts;
    
    logger.oauth(`获取到 ${adAccounts.length} 个广告账户`, req.session.userId);
    
    res.json({
      success: true,
      user: {
        id: req.session.userId,
        name: req.session.userName
      },
      adAccounts: adAccounts,
      businessAccounts: businessAccounts
    });
    
  } catch (error) {
    logger.error('获取账户信息失败:', error);
    res.status(500).json({
      error: '获取账户信息失败',
      message: error.message
    });
  }
});

/**
 * 登出路由
 */
router.get('/logout', (req, res) => {
  const userId = req.session.userId;
  
  // 清除session
  req.session.destroy((err) => {
    if (err) {
      logger.error('登出时清除session失败:', err);
    }
    
    logger.oauth(`用户登出`, userId);
    
    res.redirect('/');
  });
});

/**
 * 检查授权状态
 */
router.get('/status', (req, res) => {
  const isAuthenticated = !!req.session.accessToken;
  const tokenInfo = req.session.tokenInfo || {};
  
  res.json({
    authenticated: isAuthenticated,
    user: isAuthenticated ? {
      id: req.session.userId,
      name: req.session.userName,
      email: req.session.userEmail
    } : null,
    token: isAuthenticated ? {
      expiresAt: req.session.tokenExpiresAt,
      isValid: tokenInfo.isValid,
      scopes: tokenInfo.scopes
    } : null,
    accounts: isAuthenticated ? {
      adAccounts: req.session.adAccounts?.length || 0,
      businessAccounts: req.session.businessAccounts?.length || 0
    } : null
  });
});

/**
 * 刷新Access Token（如果需要）
 */
router.post('/refresh', async (req, res) => {
  try {
    const accessToken = req.session.accessToken;
    
    if (!accessToken) {
      return res.status(401).json({
        error: '未授权',
        message: '没有可刷新的Token'
      });
    }
    
    const facebookAPI = new FacebookAPI(accessToken);
    const tokenInfo = await facebookAPI.validateToken();
    
    if (tokenInfo.isValid) {
      // Token仍然有效
      res.json({
        success: true,
        message: 'Token仍然有效',
        expiresAt: tokenInfo.expiresAt
      });
    } else {
      // Token已过期，需要重新授权
      res.json({
        success: false,
        message: 'Token已过期，需要重新授权',
        redirectUrl: '/auth/facebook'
      });
    }
    
  } catch (error) {
    logger.error('刷新Token失败:', error);
    res.status(500).json({
      error: '刷新Token失败',
      message: error.message
    });
  }
});

/**
 * 辅助函数：使用授权码交换Access Token
 */
async function exchangeCodeForToken(code) {
  try {
    const tokenParams = {
      client_id: config.facebook.appId,
      client_secret: config.facebook.appSecret,
      redirect_uri: config.facebook.redirectUri,
      code: code
    };
    
    const response = await axios.get(config.facebook.endpoints.accessToken, {
      params: tokenParams
    });
    
    return response.data;
  } catch (error) {
    logger.error('交换Access Token失败:', error.response?.data || error.message);
    throw new Error(`获取Access Token失败: ${error.response?.data?.error?.message || error.message}`);
  }
}

/**
 * 辅助函数：生成随机的state token
 */
function generateStateToken() {
  return require('crypto').randomBytes(16).toString('hex');
}

/**
 * 辅助函数：保存Token到数据库
 */
async function saveTokenToDatabase(userId, tokenData, tokenInfo, userInfo) {
  try {
    const tokenRecord = {
      user_id: userId,
      access_token: tokenData.access_token,
      token_type: tokenData.token_type || 'bearer',
      expires_in: tokenData.expires_in,
      expires_at: tokenInfo.expiresAt ? new Date(tokenInfo.expiresAt * 1000).toISOString() : null,
      scopes: JSON.stringify(tokenInfo.scopes || []),
      user_info: JSON.stringify({
        name: userInfo.name,
        email: userInfo.email,
        picture: userInfo.picture?.data?.url
      }),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    // 检查是否已存在该用户的token
    const existingToken = await db.get('SELECT id FROM facebook_tokens WHERE user_id = ?', [userId]);
    
    if (existingToken) {
      // 更新现有token
      await db.run(
        'UPDATE facebook_tokens SET access_token = ?, token_type = ?, expires_in = ?, expires_at = ?, scopes = ?, user_info = ?, updated_at = ? WHERE user_id = ?',
        [
          tokenRecord.access_token,
          tokenRecord.token_type,
          tokenRecord.expires_in,
          tokenRecord.expires_at,
          tokenRecord.scopes,
          tokenRecord.user_info,
          tokenRecord.updated_at,
          userId
        ]
      );
      logger.database(`更新用户Token: ${userId}`, 'update');
    } else {
      // 插入新token
      await db.run(
        'INSERT INTO facebook_tokens (user_id, access_token, token_type, expires_in, expires_at, scopes, user_info, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          tokenRecord.user_id,
          tokenRecord.access_token,
          tokenRecord.token_type,
          tokenRecord.expires_in,
          tokenRecord.expires_at,
          tokenRecord.scopes,
          tokenRecord.user_info,
          tokenRecord.created_at,
          tokenRecord.updated_at
        ]
      );
      logger.database(`保存新用户Token: ${userId}`, 'insert');
    }
    
    return true;
  } catch (error) {
    logger.error('保存Token到数据库失败:', error);
    return false;
  }
}

module.exports = router;