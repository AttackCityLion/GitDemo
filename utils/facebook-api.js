/**
 * Facebook API客户端
 * 封装Facebook Graph API调用
 */

const axios = require('axios');
const config = require('../config/config');
const logger = require('./logger');

class FacebookAPI {
  constructor(accessToken) {
    this.accessToken = accessToken;
    this.baseURL = 'https://graph.facebook.com';
    this.apiVersion = config.facebook.apiVersion;
    
    // 创建axios实例
    this.client = axios.create({
      baseURL: `${this.baseURL}/${this.apiVersion}`,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    // 请求拦截器
    this.client.interceptors.request.use(
      (config) => {
        logger.facebook(`请求: ${config.method.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        logger.error('请求拦截器错误:', error);
        return Promise.reject(error);
      }
    );
    
    // 响应拦截器
    this.client.interceptors.response.use(
      (response) => {
        logger.facebook(`响应: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        if (error.response) {
          logger.error(`API错误: ${error.response.status} ${error.config.url}`, {
            data: error.response.data,
            headers: error.response.headers
          });
        } else if (error.request) {
          logger.error('网络错误: 无响应', {
            request: error.request
          });
        } else {
          logger.error('请求配置错误:', error.message);
        }
        return Promise.reject(error);
      }
    );
  }
  
  /**
   * 验证Access Token
   */
  async debugToken() {
    try {
      const response = await axios.get(config.facebook.endpoints.debugToken, {
        params: {
          input_token: this.accessToken,
          access_token: `${config.facebook.appId}|${config.facebook.appSecret}`
        }
      });
      
      return response.data.data;
    } catch (error) {
      logger.error('Token验证失败:', error);
      throw new Error(`Token验证失败: ${error.message}`);
    }
  }
  
  /**
   * 获取用户信息
   */
  async getUserInfo() {
    try {
      const response = await this.client.get('/me', {
        params: {
          access_token: this.accessToken,
          fields: 'id,name,email,picture'
        }
      });
      
      return response.data;
    } catch (error) {
      logger.error('获取用户信息失败:', error);
      throw new Error(`获取用户信息失败: ${error.message}`);
    }
  }
  
  /**
   * 获取广告账户列表
   */
  async getAdAccounts() {
    try {
      const response = await this.client.get('/me/adaccounts', {
        params: {
          access_token: this.accessToken,
          fields: 'id,name,account_id,account_status,amount_spent,balance,currency,timezone_name'
        }
      });
      
      return response.data.data;
    } catch (error) {
      logger.error('获取广告账户失败:', error);
      throw new Error(`获取广告账户失败: ${error.message}`);
    }
  }
  
  /**
   * 获取商务管理平台账户
   */
  async getBusinessAccounts() {
    try {
      const response = await this.client.get('/me/businesses', {
        params: {
          access_token: this.accessToken,
          fields: 'id,name,verification_status,primary_page'
        }
      });
      
      return response.data.data;
    } catch (error) {
      logger.error('获取商务账户失败:', error);
      throw new Error(`获取商务账户失败: ${error.message}`);
    }
  }
  
  /**
   * 获取广告账户详情
   */
  async getAdAccountDetails(accountId) {
    try {
      const response = await this.client.get(`/${accountId}`, {
        params: {
          access_token: this.accessToken,
          fields: 'id,name,account_id,account_status,amount_spent,balance,currency,timezone_name,age,adtrust_dsl,capabilities,created_time,funding_source,is_personal,min_daily_budget,min_campaign_group_spend_cap,owner,spend_cap,tos_accepted'
        }
      });
      
      return response.data;
    } catch (error) {
      logger.error(`获取广告账户详情失败 (${accountId}):`, error);
      throw new Error(`获取广告账户详情失败: ${error.message}`);
    }
  }
  
  /**
   * 获取广告活动
   */
  async getCampaigns(accountId, fields = 'id,name,objective,status,daily_budget,lifetime_budget,start_time,end_time,created_time,updated_time') {
    try {
      const response = await this.client.get(`/${accountId}/campaigns`, {
        params: {
          access_token: this.accessToken,
          fields: fields
        }
      });
      
      return response.data.data;
    } catch (error) {
      logger.error(`获取广告活动失败 (${accountId}):`, error);
      throw new Error(`获取广告活动失败: ${error.message}`);
    }
  }
  
  /**
   * 创建广告活动
   */
  async createCampaign(accountId, campaignData) {
    try {
      const response = await this.client.post(`/${accountId}/campaigns`, null, {
        params: {
          access_token: this.accessToken,
          ...campaignData
        }
      });
      
      return response.data;
    } catch (error) {
      logger.error(`创建广告活动失败 (${accountId}):`, error, { campaignData });
      throw new Error(`创建广告活动失败: ${error.message}`);
    }
  }
  
  /**
   * 获取广告组
   */
  async getAdSets(accountId, fields = 'id,name,campaign_id,daily_budget,lifetime_budget,bid_amount,billing_event,optimization_goal,targeting,start_time,end_time,status') {
    try {
      const response = await this.client.get(`/${accountId}/adsets`, {
        params: {
          access_token: this.accessToken,
          fields: fields
        }
      });
      
      return response.data.data;
    } catch (error) {
      logger.error(`获取广告组失败 (${accountId}):`, error);
      throw new Error(`获取广告组失败: ${error.message}`);
    }
  }
  
  /**
   * 获取广告
   */
  async getAds(accountId, fields = 'id,name,adset_id,creative,status,created_time,updated_time') {
    try {
      const response = await this.client.get(`/${accountId}/ads`, {
        params: {
          access_token: this.accessToken,
          fields: fields
        }
      });
      
      return response.data.data;
    } catch (error) {
      logger.error(`获取广告失败 (${accountId}):`, error);
      throw new Error(`获取广告失败: ${error.message}`);
    }
  }
  
  /**
   * 获取广告洞察数据
   */
  async getInsights(accountId, params = {}) {
    try {
      const defaultParams = {
        access_token: this.accessToken,
        level: 'account',
        fields: 'impressions,clicks,ctr,cpc,spend,actions,action_values',
        time_range: JSON.stringify({
          since: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          until: new Date().toISOString().split('T')[0]
        }),
        ...params
      };
      
      const response = await this.client.get(`/${accountId}/insights`, {
        params: defaultParams
      });
      
      return response.data.data;
    } catch (error) {
      logger.error(`获取洞察数据失败 (${accountId}):`, error);
      throw new Error(`获取洞察数据失败: ${error.message}`);
    }
  }
  
  /**
   * 通用Graph API调用
   */
  async graphCall(endpoint, method = 'GET', data = null, params = {}) {
    try {
      const config = {
        method: method.toLowerCase(),
        params: {
          access_token: this.accessToken,
          ...params
        }
      };
      
      if (data && method !== 'GET') {
        config.data = data;
      }
      
      const response = await this.client(endpoint, config);
      return response.data;
    } catch (error) {
      logger.error(`Graph API调用失败 (${endpoint}):`, error);
      throw new Error(`Graph API调用失败: ${error.message}`);
    }
  }
  
  /**
   * 批量请求
   */
  async batchRequest(requests) {
    try {
      const batch = requests.map((req, index) => ({
        method: req.method || 'GET',
        relative_url: req.endpoint,
        body: req.body ? new URLSearchParams(req.body).toString() : null,
        name: req.name || `request_${index}`
      }));
      
      const response = await this.client.post('/', null, {
        params: {
          access_token: this.accessToken,
          batch: JSON.stringify(batch)
        }
      });
      
      return response.data;
    } catch (error) {
      logger.error('批量请求失败:', error);
      throw new Error(`批量请求失败: ${error.message}`);
    }
  }
  
  /**
   * 检查Token是否有效
   */
  async validateToken() {
    try {
      const tokenInfo = await this.debugToken();
      
      return {
        isValid: tokenInfo.is_valid,
        userId: tokenInfo.user_id,
        appId: tokenInfo.app_id,
        expiresAt: tokenInfo.expires_at,
        scopes: tokenInfo.scopes || []
      };
    } catch (error) {
      logger.error('Token验证失败:', error);
      return {
        isValid: false,
        error: error.message
      };
    }
  }
}

// 导出FacebookAPI类
module.exports = FacebookAPI;