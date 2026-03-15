/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
    unoptimized: true
  },
  env: {
    API_URL: process.env.API_URL || 'http://localhost:5000/api'
  },
  // 禁用静态生成，所有页面都在请求时渲染
  output: 'standalone'
}

module.exports = nextConfig
