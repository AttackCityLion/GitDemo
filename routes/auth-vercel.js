/**
 * Vercel环境专用认证路由
 * 适配无服务器环境
 */

const express = require('express');
const router = express.Router();
const axios = require('axios');
const logger = require('../utils/logger');

// 导入Vercel专用配置和数据库
const config = require('../config/config-vercel');
const database = require('../utils/database-vercel');

/**
 * 发起Facebook OAuth授权
 */
router.get('/facebook', (req, res) => {
  try {
    // 验证配置
    if (!config.facebook.appId || !config.facebook.redirectUri) {
      return res.status(500).render('error', {
        title: '配置错误',
        message: 'Facebook应用配置不完整',
        isAuthenticated: false
      });
    }

    // 构建授权URL
    const authUrl = new URL(config.facebook.endpoints.authorization);
    authUrl.searchParams.append('client_id', config.facebook.appId);
    authUrl.searchParams.append('redirect_uri', config.facebook.redirectUri);
    authUrl.searchParams.append('scope', config.facebook.scopes.join(','));
    authUrl.searchParams.append('response_type', 'code');
    authUrl.searchParams.append('state', Date.now().toString()); // 简单的时间戳作为state

    logger.info(`发起OAuth授权: ${authUrl.toString()}`);
    
    // 重定向到Facebook授权页面
    res.redirect(authUrl.toString());
  } catch (error) {
    logger.error('OAuth授权错误:', error);
    res.status(500).render('error', {
      title: '授权错误',
      message: '发起Facebook授权时发生错误',
      error: error.message,
      isAuthenticated: false
    });
  }
});

/**
 * Facebook OAuth回调处理
 */
router.get('/facebook/callback', async (req, res) => {
  try {
    const { code, error, error_reason, error_description } = req.query;

    // 检查错误
    if (error) {
      logger.error(`Facebook OAuth错误: ${error} - ${error_reason} - ${error_description}`);
      return res.status(400).render('error', {
        title: '授权失败',
        message: `Facebook授权失败: ${error_reason}`,
        error: error_description,
        isAuthenticated: false
      });
    }

    if (!code) {
      logger.error('OAuth回调缺少code参数');
      return res.status(400).render('error', {
        title: '授权失败',
        message: '授权码缺失',
        isAuthenticated: false
      });
    }

    logger.info(`收到OAuth回调，code: ${code.substring(0, 10)}...`);

    // 1. 交换access token
    const tokenResponse = await axios.get(config.facebook.endpoints.accessToken, {
      params: {
        client_id: config.facebook.appId,
        client_secret: config.facebook.appSecret,
        redirect_uri: config.facebook.redirectUri,
        code: code
      }
    });

    const tokenData = tokenResponse.data;
    
    if (!tokenData.access_token) {
      throw new Error('无法获取access token');
    }

    logger.info(`成功获取access token: ${tokenData.access_token.substring(0, 10)}...`);

    // 2. 获取用户信息
    const userResponse = await axios.get(config.facebook.endpoints.me, {
      params: {
        access_token: tokenData.access_token,
        fields: 'id,name,email,picture'
      }
    });

    const userInfo = userResponse.data;
    tokenData.userInfo = userInfo;

    // 3. 获取广告账户
    try {
      const adAccountsResponse = await axios.get(config.facebook.endpoints.adAccounts, {
        params: {
          access_token: tokenData.access_token,
          fields: 'id,name,account_status,currency,timezone_name,balance,spend_cap'
        }
      });

      tokenData.adAccounts = adAccountsResponse.data.data || [];
      logger.info(`获取到 ${tokenData.adAccounts.length} 个广告账户`);
    } catch (adAccountError) {
      logger.warn('获取广告账户失败:', adAccountError.message);
      tokenData.adAccounts = [];
    }

    // 4. 保存到数据库
    const savedToken = await database.saveToken(userInfo.id, tokenData);
    await database.saveUser(userInfo);
    if (tokenData.adAccounts.length > 0) {
      await database.saveAdAccounts(userInfo.id, tokenData.adAccounts);
    }

    // 5. 设置会话
    req.session.userId = userInfo.id;
    req.session.accessToken = tokenData.access_token;
    req.session.userInfo = userInfo;

    logger.info(`用户授权成功: ${userInfo.name} (${userInfo.id})`);

    // 6. 重定向到仪表板
    res.redirect('/dashboard');
  } catch (error) {
    logger.error('OAuth回调处理错误:', error);
    res.status(500).render('error', {
      title: '授权处理失败',
      message: '处理Facebook授权回调时发生错误',
      error: error.message,
      isAuthenticated: false
    });
  }
});

/**
 * 登出
 */
router.get('/logout', (req, res) => {
  const userId = req.session.userId;
  
  if (userId) {
    // 从数据库删除token
    database.deleteToken(userId).catch(err => {
      logger.error('删除token失败:', err);
    });
    
    logger.info(`用户登出: ${userId}`);
  }

  // 销毁会话
  req.session.destroy((err) => {
    if (err) {
      logger.error('销毁会话失败:', err);
    }
    
    // 重定向到首页
    res.redirect('/');
  });
});

/**
 * 获取当前用户信息
 */
router.get('/me', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        error: '未授权',
        message: '请先登录'
      });
    }

    const user = await database.getUser(req.session.userId);
    const token = await database.getToken(req.session.userId);
    const adAccounts = await database.getAdAccounts(req.session.userId);

    if (!user || !token) {
      return res.status(404).json({
        error: '用户不存在',
        message: '用户信息未找到'
      });
    }

    res.json({
      user,
      token: {
        accessToken: token.accessToken.substring(0, 10) + '...',
        expiresAt: token.expiresAt,
        expiresIn: token.expiresIn
      },
      adAccounts: adAccounts.length,
      hasValidToken: token.expiresAt > Date.now()
    });
  } catch (error) {
    logger.error('获取用户信息错误:', error);
    res.status(500).json({
      error: '服务器错误',
      message: error.message
    });
  }
});

module.exports = router;