/**
 * 简单的Vercel测试函数
 * 用于验证部署是否成功
 */

module.exports = (req, res) => {
  res.status(200).json({
    message: 'Vercel函数运行正常',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    vercel: process.env.VERCEL === '1'
  });
};