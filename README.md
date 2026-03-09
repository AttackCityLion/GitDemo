# Facebook Ads API自动化服务

一个完整的本地服务器解决方案，用于搭建Facebook Ads API自动化服务，支持OAuth 2.0授权、Access Token管理和广告API操作。

## 🎯 功能特性

- **🔐 OAuth 2.0授权**: 安全的Facebook OAuth授权流程，获取长期有效的Access Token
- **📊 广告管理API**: 完整的Facebook Ads API封装，支持所有主要广告操作
- **💾 Token管理**: 安全的Token存储、验证和自动刷新机制
- **🌐 Web管理界面**: 直观的Web界面，方便管理和监控
- **📡 RESTful API**: 完整的RESTful API接口，支持程序化访问
- **📝 详细日志**: 完整的操作日志和性能监控
- **🔒 安全可靠**: 会话管理、CSRF保护、输入验证

## 🚀 快速开始

### 1. 环境要求

- Node.js 16.0.0 或更高版本
- npm 或 yarn
- Facebook开发者账户

### 2. 安装

```bash
# 克隆项目
git clone <repository-url>
cd facebook-ads-automation

# 运行安装脚本
npm run setup
# 或
node scripts/setup.js
```

安装脚本将引导你完成：
- 依赖安装
- 环境变量配置
- 目录结构创建
- 数据库初始化

### 3. 配置Facebook开发者应用

1. 访问 [Facebook开发者平台](https://developers.facebook.com)
2. 创建新应用，选择"业务"类型
3. 添加"Facebook登录"产品
4. 配置OAuth重定向URI: `http://localhost:3000/auth/facebook/callback`
5. 获取App ID和App Secret
6. 将凭据填入`.env`文件

### 4. 启动服务

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

服务将在 http://localhost:3000 启动

## 📁 项目结构

```
facebook-ads-automation/
├── src/
│   └── server.js          # 主服务器文件
├── routes/
│   ├── auth.js           # OAuth授权路由
│   ├── api.js            # API路由
│   └── dashboard.js      # 仪表板路由
├── config/
│   └── config.js         # 配置文件
├── utils/
│   ├── facebook-api.js   # Facebook API客户端
│   ├── database.js       # 数据库工具
│   └── logger.js         # 日志工具
├── views/                # 视图模板
├── scripts/              # 工具脚本
├── public/               # 静态文件
├── data/                 # 数据库文件
├── logs/                 # 日志文件
├── .env.example          # 环境变量示例
├── package.json          # 项目配置
└── README.md             # 说明文档
```

## 🔧 配置说明

### 环境变量 (.env)

```env
# 服务器配置
PORT=3000
NODE_ENV=development
SESSION_SECRET=your_session_secret

# Facebook配置
FACEBOOK_APP_ID=your_app_id
FACEBOOK_APP_SECRET=your_app_secret
FACEBOOK_REDIRECT_URI=http://localhost:3000/auth/facebook/callback
FACEBOOK_SCOPES=ads_management,ads_read,business_management,public_profile,email

# 数据库配置
DB_TYPE=sqlite
DB_PATH=./data/tokens.db

# 安全配置
JWT_SECRET=your_jwt_secret
TOKEN_EXPIRY=86400
```

### Facebook权限范围

建议的权限范围：
- `ads_management`: 广告管理
- `ads_read`: 广告读取
- `business_management`: 商务管理平台
- `public_profile`: 公开资料
- `email`: 邮箱地址

## 📡 API文档

服务启动后，访问 http://localhost:3000/api-docs 查看完整的API文档。

### 主要API端点

#### 认证相关
- `GET /auth/facebook` - 开始OAuth授权
- `GET /auth/facebook/callback` - OAuth回调处理
- `GET /auth/status` - 检查授权状态
- `GET /auth/logout` - 登出

#### 用户信息
- `GET /api/user` - 获取当前用户信息
- `GET /api/token/validate` - 验证Token状态

#### 广告账户
- `GET /api/ad-accounts` - 获取广告账户列表
- `GET /api/ad-accounts/:accountId` - 获取广告账户详情

#### 广告活动
- `GET /api/ad-accounts/:accountId/campaigns` - 获取广告活动列表
- `POST /api/ad-accounts/:accountId/campaigns` - 创建广告活动

#### 广告组和广告
- `GET /api/ad-accounts/:accountId/adsets` - 获取广告组列表
- `GET /api/ad-accounts/:accountId/ads` - 获取广告列表

#### 洞察数据
- `GET /api/ad-accounts/:accountId/insights` - 获取广告洞察数据
- `POST /api/insights/batch` - 批量获取洞察数据

#### 通用API
- `POST /api/graph` - 通用Graph API调用
- `POST /api/batch` - 批量请求

## 🖥️ Web界面

### 首页
- 服务介绍和快速开始指南
- OAuth授权按钮
- 配置状态显示

### 仪表板
- 用户信息显示
- Token状态监控
- 广告账户列表
- 快速操作入口

### Token管理
- Token详情查看
- 过期时间显示
- 权限范围查看
- 重新授权功能

### 广告账户详情
- 账户基本信息
- 广告活动列表
- 广告组和广告列表
- 性能数据图表

### API文档
- 完整的API端点列表
- 请求示例
- 响应格式说明

## 🔐 安全特性

### 1. OAuth安全
- CSRF保护（state参数验证）
- 安全的Token存储
- 权限范围最小化原则

### 2. 会话安全
- 安全的会话管理
- HTTP-only cookies
- 会话过期机制

### 3. 输入验证
- 所有输入参数验证
- SQL注入防护
- XSS攻击防护

### 4. 日志审计
- 完整的操作日志
- 错误日志记录
- 性能监控日志

## 🛠️ 开发指南

### 添加新功能

1. **添加新的API端点**:
   - 在`routes/api.js`中添加新路由
   - 在`utils/facebook-api.js`中添加对应的API方法
   - 更新API文档

2. **添加新的页面**:
   - 在`routes/dashboard.js`中添加新路由
   - 在`views/`目录中创建对应的模板文件
   - 更新导航菜单

3. **扩展数据库**:
   - 在`utils/database.js`中添加新的表和方法
   - 更新数据库初始化脚本

### 测试

```bash
# 运行测试
npm test

# 开发模式测试
npm run dev
```

## ⚠️ 注意事项

### 1. Facebook平台限制
- API调用频率限制
- Token有效期限制（通常60天）
- 广告审核政策
- 账户安全政策

### 2. 开发环境
- 仅用于开发和测试
- 不要使用生产环境凭据
- 定期备份数据库

### 3. 生产部署
- 使用HTTPS
- 配置正确的域名和重定向URI
- 设置适当的安全头
- 启用日志轮转
- 定期更新依赖

## 🔄 维护和更新

### 定期任务
1. 检查Token过期时间
2. 备份数据库
3. 清理日志文件
4. 更新依赖包

### 故障排除

#### 常见问题

1. **OAuth授权失败**
   - 检查App ID和App Secret
   - 验证重定向URI配置
   - 检查权限范围设置

2. **API调用失败**
   - 检查Token是否有效
   - 验证权限范围
   - 检查网络连接

3. **数据库错误**
   - 检查数据库文件权限
   - 验证数据库连接
   - 备份并重建数据库

#### 日志查看
```bash
# 查看应用日志
tail -f logs/app.log

# 查看错误日志
tail -f logs/error.log
```

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 📚 相关资源

- [Facebook Marketing API文档](https://developers.facebook.com/docs/marketing-apis)
- [Facebook开发者平台](https://developers.facebook.com)
- [OAuth 2.0规范](https://oauth.net/2/)
- [Node.js官方文档](https://nodejs.org/docs/)

## 🆘 支持

如有问题，请：
1. 查看日志文件
2. 检查环境变量配置
3. 验证Facebook应用设置
4. 提交Issue

---

**重要提示**: 此服务仅用于开发和测试目的。在生产环境中使用时，请确保遵守所有相关法律法规和平台政策。