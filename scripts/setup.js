#!/usr/bin/env node
/**
 * Facebook Ads自动化服务安装脚本
 * 用于初始化和配置服务
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { execSync } = require('child_process');

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = colors.reset) {
  console.log(color + message + colors.reset);
}

function error(message) {
  log(`❌ ${message}`, colors.red);
}

function success(message) {
  log(`✅ ${message}`, colors.green);
}

function info(message) {
  log(`ℹ️  ${message}`, colors.blue);
}

function warning(message) {
  log(`⚠️  ${message}`, colors.yellow);
}

function title(message) {
  console.log('\n' + '='.repeat(60));
  log(`  ${message}`, colors.cyan);
  console.log('='.repeat(60) + '\n');
}

// 创建readline接口
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer.trim());
    });
  });
}

async function main() {
  try {
    title('Facebook Ads API自动化服务安装程序');
    
    info('这个脚本将帮助你配置和启动Facebook Ads自动化服务。');
    info('你需要一个Facebook开发者应用来使用OAuth授权。');
    
    // 步骤1: 检查Node.js版本
    title('步骤1: 检查环境');
    
    const nodeVersion = process.version;
    const requiredVersion = '16.0.0';
    
    if (parseFloat(nodeVersion.slice(1)) < parseFloat(requiredVersion)) {
      error(`Node.js版本过低: ${nodeVersion}`);
      error(`需要Node.js ${requiredVersion} 或更高版本`);
      process.exit(1);
    }
    
    success(`Node.js版本: ${nodeVersion}`);
    
    // 步骤2: 检查依赖
    title('步骤2: 安装依赖');
    
    const hasPackageJson = fs.existsSync('package.json');
    
    if (!hasPackageJson) {
      error('未找到package.json文件');
      process.exit(1);
    }
    
    info('正在安装依赖...');
    
    try {
      execSync('npm install', { stdio: 'inherit' });
      success('依赖安装完成');
    } catch (installError) {
      error('依赖安装失败');
      warning('尝试使用 --legacy-peer-deps 选项...');
      
      try {
        execSync('npm install --legacy-peer-deps', { stdio: 'inherit' });
        success('依赖安装完成（使用legacy模式）');
      } catch (legacyError) {
        error('依赖安装仍然失败，请手动检查');
        process.exit(1);
      }
    }
    
    // 步骤3: 配置环境变量
    title('步骤3: 配置环境变量');
    
    const envExamplePath = '.env.example';
    const envPath = '.env';
    
    if (!fs.existsSync(envExamplePath)) {
      error('未找到.env.example文件');
      process.exit(1);
    }
    
    if (fs.existsSync(envPath)) {
      const overwrite = await question('.env文件已存在，是否覆盖？ (y/N): ');
      if (overwrite.toLowerCase() !== 'y') {
        info('跳过环境变量配置');
      } else {
        await configureEnvFile();
      }
    } else {
      await configureEnvFile();
    }
    
    // 步骤4: 创建必要目录
    title('步骤4: 创建目录结构');
    
    const directories = [
      'logs',
      'data',
      'public',
      'views'
    ];
    
    directories.forEach(dir => {
      const dirPath = path.join(__dirname, '..', dir);
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        success(`创建目录: ${dir}`);
      } else {
        info(`目录已存在: ${dir}`);
      }
    });
    
    // 步骤5: 初始化数据库
    title('步骤5: 初始化数据库');
    
    info('正在初始化数据库...');
    
    // 检查数据库文件
    const dbPath = path.join(__dirname, '..', 'data', 'tokens.db');
    if (fs.existsSync(dbPath)) {
      const backup = await question('数据库文件已存在，是否备份并重新初始化？ (y/N): ');
      if (backup.toLowerCase() === 'y') {
        const backupPath = `${dbPath}.backup.${Date.now()}`;
        fs.copyFileSync(dbPath, backupPath);
        success(`数据库已备份到: ${backupPath}`);
        fs.unlinkSync(dbPath);
        info('旧数据库文件已删除');
      }
    }
    
    // 创建数据库表
    try {
      const { Database } = require('../utils/database');
      const db = new Database();
      await db.init();
      success('数据库初始化完成');
    } catch (dbError) {
      error('数据库初始化失败: ' + dbError.message);
      warning('将在首次启动时尝试初始化数据库');
    }
    
    // 步骤6: 创建Facebook开发者应用指南
    title('步骤6: Facebook开发者应用配置指南');
    
    info('要使用此服务，你需要创建一个Facebook开发者应用：');
    console.log('\n📋 创建步骤：');
    console.log('1. 访问 https://developers.facebook.com');
    console.log('2. 点击"我的应用" → "创建应用"');
    console.log('3. 选择"业务"作为应用类型');
    console.log('4. 填写应用名称和联系人邮箱');
    console.log('5. 在仪表板中添加"Facebook登录"产品');
    console.log('6. 配置"Facebook登录"设置：');
    console.log('   - 有效的OAuth重定向URI: http://localhost:3000/auth/facebook/callback');
    console.log('   - 启用"客户端OAuth登录"');
    console.log('   - 启用"Web OAuth登录"');
    console.log('7. 在"设置" → "基本"中获取App ID和App Secret');
    console.log('8. 将App ID和App Secret填入.env文件');
    
    const openGuide = await question('\n是否打开Facebook开发者控制台？ (y/N): ');
    if (openGuide.toLowerCase() === 'y') {
      execSync('start https://developers.facebook.com/apps', { stdio: 'inherit' });
    }
    
    // 步骤7: 测试配置
    title('步骤7: 测试配置');
    
    info('正在测试配置...');
    
    // 加载环境变量
    require('dotenv').config();
    
    const config = require('../config/config');
    
    // 验证必要配置
    const missingConfigs = [];
    
    if (!config.facebook.appId) {
      missingConfigs.push('FACEBOOK_APP_ID');
    }
    
    if (!config.facebook.appSecret) {
      missingConfigs.push('FACEBOOK_APP_SECRET');
    }
    
    if (missingConfigs.length > 0) {
      warning('以下配置未设置: ' + missingConfigs.join(', '));
      warning('请在.env文件中配置这些值，然后重新运行此脚本');
    } else {
      success('基本配置验证通过');
    }
    
    // 步骤8: 完成安装
    title('步骤8: 安装完成');
    
    console.log('\n🎉 Facebook Ads自动化服务安装完成！');
    console.log('\n📋 下一步操作：');
    console.log('1. 确保.env文件中的配置正确');
    console.log('2. 启动服务器: npm start');
    console.log('3. 访问 http://localhost:3000');
    console.log('4. 点击"登录Facebook"开始OAuth授权');
    console.log('5. 授权后即可使用广告API功能');
    
    console.log('\n🔧 可用命令：');
    console.log('  npm start      - 启动服务器');
    console.log('  npm run dev    - 开发模式启动（需要nodemon）');
    console.log('  npm test       - 运行测试');
    
    console.log('\n📚 文档和资源：');
    console.log('  - API文档: http://localhost:3000/api-docs');
    console.log('  - Facebook Ads API文档: https://developers.facebook.com/docs/marketing-apis');
    console.log('  - 项目GitHub: https://github.com/your-repo/facebook-ads-automation');
    
    console.log('\n⚠️  重要提醒：');
    console.log('  - 此服务仅用于开发和测试');
    console.log('  - 不要在生产环境中使用硬编码的凭据');
    console.log('  - 定期备份数据库文件');
    console.log('  - 遵守Facebook平台政策');
    
    success('\n安装程序完成！');
    
  } catch (error) {
    error('安装过程中发生错误: ' + error.message);
    console.error(error.stack);
    process.exit(1);
  } finally {
    rl.close();
  }
}

async function configureEnvFile() {
  info('正在配置环境变量...');
  
  // 读取示例文件
  const envExample = fs.readFileSync('.env.example', 'utf8');
  let envContent = envExample;
  
  // 询问用户配置
  console.log('\n请填写以下配置（按Enter使用默认值）：');
  
  // Facebook配置
  const appId = await question(`Facebook App ID [your_facebook_app_id]: `);
  const appSecret = await question(`Facebook App Secret [your_facebook_app_secret]: `);
  
  // 服务器配置
  const port = await question(`服务器端口 [3000]: `) || '3000';
  const sessionSecret = await question(`会话密钥（随机字符串） [your_session_secret_key_here_change_this]: `);
  
  // 替换配置
  if (appId && appId !== 'your_facebook_app_id') {
    envContent = envContent.replace(/FACEBOOK_APP_ID=.*/, `FACEBOOK_APP_ID=${appId}`);
  }
  
  if (appSecret && appSecret !== 'your_facebook_app_secret') {
    envContent = envContent.replace(/FACEBOOK_APP_SECRET=.*/, `FACEBOOK_APP_SECRET=${appSecret}`);
  }
  
  if (port !== '3000') {
    envContent = envContent.replace(/PORT=.*/, `PORT=${port}`);
  }
  
  if (sessionSecret && sessionSecret !== 'your_session_secret_key_here_change_this') {
    envContent = envContent.replace(/SESSION_SECRET=.*/, `SESSION_SECRET=${sessionSecret}`);
  }
  
  // 生成随机会话密钥（如果用户未提供）
  if (!sessionSecret || sessionSecret === 'your_session_secret_key_here_change_this') {
    const randomSecret = require('crypto').randomBytes(32).toString('hex');
    envContent = envContent.replace(/SESSION_SECRET=.*/, `SESSION_SECRET=${randomSecret}`);
    info(`已生成随机会话密钥: ${randomSecret.substring(0, 16)}...`);
  }
  
  // 写入.env文件
  fs.writeFileSync('.env', envContent);
  success('.env文件已创建');
  
  // 显示重要配置
  console.log('\n📋 已保存的配置：');
  console.log(`   服务器端口: ${port}`);
  console.log(`   Facebook App ID: ${appId || '未设置（请编辑.env文件）'}`);
  console.log(`   重定向URI: http://localhost:${port}/auth/facebook/callback`);
}

// 运行主函数
if (require.main === module) {
  main().catch(error => {
    console.error('安装失败:', error);
    process.exit(1);
  });
}

module.exports = { main };