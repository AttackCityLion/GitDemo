# Vercel 部署指南

## 部署步骤：

### 1. 上传到GitHub
将项目上传到：https://github.com/AttackCityLion/GitDemo

### 2. 在Vercel部署
1. 访问 https://vercel.com
2. 点击"New Project"
3. 导入GitHub仓库
4. 选择项目文件夹

### 3. 配置环境变量
在Vercel项目设置中，添加以下环境变量：

```env
# 服务器配置
PORT=3000
NODE_ENV=production
SESSION_SECRET=your_session_secret_here

# Facebook 开发者应用配置
FACEBOOK_APP_ID=1260752432220254
FACEBOOK_APP_SECRET=d205b3761ea38b265b02c41b1e0cd0f5
FACEBOOK_REDIRECT_URI=https://your-vercel-app.vercel.app/auth/facebook/callback

# Facebook API 权限范围
FACEBOOK_SCOPES=ads_management,ads_read,business_management,public_profile,email

# 安全配置
JWT_SECRET=your_jwt_secret_here
TOKEN_EXPIRY=86400

# 日志配置
LOG_LEVEL=info

# 其他配置
DEFAULT_TIMEZONE=Asia/Shanghai
DEFAULT_CURRENCY=USD
```

### 4. 部署后配置Facebook应用
部署完成后，更新Facebook应用配置：

1. **应用网域**：`vercel.app`
2. **网站URL**：`https://your-vercel-app.vercel.app`
3. **重定向URI**：`https://your-vercel-app.vercel.app/auth/facebook/callback`
4. **隐私政策等URL**：使用Vercel提供的URL

## 注意事项：

1. **数据库**：Vercel无状态，需要使用外部数据库或内存存储
2. **文件存储**：使用Vercel的无服务器函数
3. **会话存储**：使用内存存储或外部服务
4. **环境变量**：所有敏感信息通过环境变量配置

## 故障排除：

1. **构建失败**：检查Node.js版本和依赖
2. **运行时错误**：查看Vercel日志
3. **Facebook OAuth错误**：验证重定向URI配置
4. **环境变量**：确保所有必需变量已设置