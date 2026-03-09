/**
 * 服务器测试脚本
 * 验证基本功能是否正常工作
 */

const http = require('http');
const config = require('../config/config');

const testPort = config.port || 3000;
const baseUrl = `http://localhost:${testPort}`;

const tests = [
  {
    name: '健康检查端点',
    path: '/health',
    method: 'GET',
    expectedStatus: 200
  },
  {
    name: '首页访问',
    path: '/',
    method: 'GET',
    expectedStatus: 200
  },
  {
    name: 'OAuth授权入口',
    path: '/auth/facebook',
    method: 'GET',
    expectedStatus: 302, // 重定向到Facebook
    redirectCheck: true
  },
  {
    name: 'API文档页面',
    path: '/api-docs',
    method: 'GET',
    expectedStatus: 200
  }
];

function runTest(test) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: testPort,
      path: test.path,
      method: test.method,
      headers: {
        'User-Agent': 'Facebook Ads Automation Test'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        const passed = res.statusCode === test.expectedStatus;
        
        if (test.redirectCheck && res.statusCode === 302) {
          const location = res.headers.location;
          const isFacebookRedirect = location && location.includes('facebook.com');
          resolve({
            name: test.name,
            passed: isFacebookRedirect,
            statusCode: res.statusCode,
            redirectLocation: location,
            message: isFacebookRedirect 
              ? '✅ 正确重定向到Facebook' 
              : `❌ 重定向位置不正确: ${location}`
          });
        } else {
          resolve({
            name: test.name,
            passed: passed,
            statusCode: res.statusCode,
            message: passed 
              ? `✅ 状态码 ${res.statusCode} 符合预期` 
              : `❌ 状态码 ${res.statusCode}，预期 ${test.expectedStatus}`
          });
        }
      });
    });

    req.on('error', (error) => {
      resolve({
        name: test.name,
        passed: false,
        error: error.message,
        message: `❌ 请求失败: ${error.message}`
      });
    });

    req.setTimeout(5000, () => {
      req.destroy();
      resolve({
        name: test.name,
        passed: false,
        message: '❌ 请求超时'
      });
    });

    req.end();
  });
}

async function runAllTests() {
  console.log('🚀 开始Facebook Ads自动化服务测试');
  console.log('='.repeat(50));
  console.log(`测试服务器: ${baseUrl}`);
  console.log(`测试时间: ${new Date().toLocaleString()}`);
  console.log('='.repeat(50) + '\n');

  let passedCount = 0;
  let failedCount = 0;

  for (const test of tests) {
    console.log(`测试: ${test.name}`);
    console.log(`  请求: ${test.method} ${baseUrl}${test.path}`);
    
    const result = await runTest(test);
    
    if (result.passed) {
      passedCount++;
      console.log(`  结果: ${result.message}`);
    } else {
      failedCount++;
      console.log(`  结果: ${result.message}`);
      if (result.error) {
        console.log(`  错误: ${result.error}`);
      }
    }
    
    console.log();
  }

  // 显示测试摘要
  console.log('='.repeat(50));
  console.log('📊 测试摘要:');
  console.log(`  总测试数: ${tests.length}`);
  console.log(`  通过: ${passedCount}`);
  console.log(`  失败: ${failedCount}`);
  
  if (failedCount === 0) {
    console.log('\n🎉 所有测试通过！服务基本功能正常。');
    console.log('\n💡 下一步:');
    console.log('1. 确保Facebook开发者应用已正确配置');
    console.log('2. 访问 http://localhost:3000/auth/facebook 开始OAuth授权');
    console.log('3. 授权后即可使用广告API功能');
  } else {
    console.log('\n⚠️  部分测试失败，请检查:');
    console.log('1. 服务器是否正在运行？');
    console.log('2. 端口是否被占用？');
    console.log('3. 环境变量配置是否正确？');
  }
  
  console.log('='.repeat(50));
  
  return failedCount === 0;
}

// 如果直接运行此文件，执行测试
if (require.main === module) {
  runAllTests().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(error => {
    console.error('测试运行失败:', error);
    process.exit(1);
  });
}

module.exports = { runAllTests, tests };