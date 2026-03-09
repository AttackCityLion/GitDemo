/**
 * Facebook应用配置测试脚本
 * 用于验证Facebook应用配置是否正确
 */

const axios = require('axios');
require('dotenv').config();

const APP_ID = process.env.FACEBOOK_APP_ID;
const APP_SECRET = process.env.FACEBOOK_APP_SECRET;
const REDIRECT_URI = process.env.FACEBOOK_REDIRECT_URI;

async function testFacebookConfig() {
  console.log('🔍 开始测试Facebook应用配置...\n');
  
  // 1. 检查环境变量
  console.log('1. 检查环境变量:');
  console.log(`   App ID: ${APP_ID ? '✅ 已配置' : '❌ 未配置'}`);
  console.log(`   App Secret: ${APP_SECRET ? '✅ 已配置' : '❌ 未配置'}`);
  console.log(`   重定向URI: ${REDIRECT_URI || '❌ 未配置'}`);
  
  if (!APP_ID || !APP_SECRET || !REDIRECT_URI) {
    console.log('\n❌ 环境变量配置不完整，请检查.env文件');
    return;
  }
  
  // 2. 测试App ID格式
  console.log('\n2. 测试App ID格式:');
  const isNumeric = /^\d+$/.test(APP_ID);
  console.log(`   App ID是否为数字: ${isNumeric ? '✅ 是' : '❌ 否'}`);
  console.log(`   App ID长度: ${APP_ID.length} 位`);
  
  // 3. 测试App Secret格式
  console.log('\n3. 测试App Secret格式:');
  const isHex = /^[a-f0-9]+$/i.test(APP_SECRET);
  console.log(`   App Secret是否为十六进制: ${isHex ? '✅ 是' : '❌ 否'}`);
  console.log(`   App Secret长度: ${APP_SECRET.length} 位`);
  
  // 4. 测试重定向URI格式
  console.log('\n4. 测试重定向URI格式:');
  const isLocalhost = REDIRECT_URI.includes('localhost');
  console.log(`   是否包含localhost: ${isLocalhost ? '✅ 是' : '❌ 否'}`);
  console.log(`   是否为HTTP: ${REDIRECT_URI.startsWith('http://') ? '✅ 是' : '❌ 否'}`);
  
  // 5. 生成OAuth授权URL
  console.log('\n5. 生成OAuth授权URL:');
  const authUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${APP_ID}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&scope=ads_management,ads_read,business_management,public_profile,email&state=test_${Date.now()}`;
  console.log(`   授权URL长度: ${authUrl.length} 字符`);
  console.log(`   \n   授权URL预览:\n   ${authUrl.substring(0, 100)}...`);
  
  // 6. 测试应用访问令牌（App Access Token）
  console.log('\n6. 测试应用访问令牌:');
  try {
    const appTokenUrl = `https://graph.facebook.com/oauth/access_token?client_id=${APP_ID}&client_secret=${APP_SECRET}&grant_type=client_credentials`;
    
    const response = await axios.get(appTokenUrl);
    
    if (response.data.access_token) {
      console.log('   ✅ 应用访问令牌获取成功');
      console.log(`   令牌类型: ${response.data.token_type || '未知'}`);
      
      // 测试令牌有效性
      const debugUrl = `https://graph.facebook.com/debug_token?input_token=${response.data.access_token}&access_token=${response.data.access_token}`;
      const debugResponse = await axios.get(debugUrl);
      
      if (debugResponse.data.data.is_valid) {
        console.log('   ✅ 应用访问令牌有效');
        console.log(`   应用ID: ${debugResponse.data.data.app_id}`);
        console.log(`   用户ID: ${debugResponse.data.data.user_id || 'N/A'}`);
        console.log(`   过期时间: ${debugResponse.data.data.expires_at ? new Date(debugResponse.data.data.expires_at * 1000).toLocaleString() : '永不过期'}`);
      } else {
        console.log('   ❌ 应用访问令牌无效');
      }
    } else {
      console.log('   ❌ 无法获取应用访问令牌');
    }
  } catch (error) {
    console.log('   ❌ 获取应用访问令牌失败:');
    if (error.response) {
      console.log(`     状态码: ${error.response.status}`);
      console.log(`     错误信息: ${JSON.stringify(error.response.data)}`);
    } else {
      console.log(`     错误: ${error.message}`);
    }
  }
  
  // 7. 配置建议
  console.log('\n7. Facebook应用配置建议:');
  console.log('   ✅ 确保以下配置已设置:');
  console.log('     1. 应用网域: 留空或填写 "localhost"');
  console.log('     2. 网站平台: 已添加，URL为 http://localhost:3000');
  console.log('     3. Facebook登录设置:');
  console.log('        - 有效的OAuth重定向URI: http://localhost:3000/auth/facebook/callback');
  console.log('        - 客户端OAuth登录: 启用');
  console.log('        - Web OAuth登录: 启用');
  console.log('        - 强制使用HTTPS: 禁用（本地开发）');
  console.log('     4. 应用审核: 确保应用在"开发模式"');
  
  // 8. 测试OAuth流程
  console.log('\n8. OAuth流程测试:');
  console.log('   要测试完整的OAuth流程，请访问:');
  console.log(`   http://localhost:3000/auth/facebook`);
  console.log('\n   或者直接使用授权URL:');
  console.log(`   ${authUrl}`);
  
  console.log('\n🎯 测试完成！');
}

// 运行测试
testFacebookConfig().catch(console.error);