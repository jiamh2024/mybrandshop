#!/usr/bin/env node
/**
 * 品牌电商 MCP 服务器
 * 为 AI 助手提供电商 API 调用能力
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { ApiClient } from './api/client.js';
import { AuthManager } from './api/auth.js';
import { defineTools, Tool } from './tools/index.js';

const API_URL = process.env.API_URL || 'http://localhost:5000/api';

// 认证管理器
const authManager = new AuthManager(API_URL);

// API 客户端
const apiClient = new ApiClient(API_URL, () => authManager.getToken());

// 定义所有工具
const tools = defineTools(apiClient, authManager);

// 创建 MCP 服务器
const server = new Server(
  {
    name: 'brand-ecommerce-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// 处理工具列表请求
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// 处理工具调用请求
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    const tool = tools.find((t: Tool) => t.name === name);
    if (!tool) {
      throw new Error(`未知工具：${name}`);
    }

    // 调用工具
    const result = await tool.execute(args || {});
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  } catch (error: any) {
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            { error: error.message, tool: name },
            null,
            2
          ),
        },
      ],
      isError: true,
    };
  }
});

// 处理资源列表请求
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'ecommerce://products',
        name: '产品列表',
        description: '所有可用产品的列表',
        mimeType: 'application/json',
      },
      {
        uri: 'ecommerce://categories',
        name: '产品分类',
        description: '产品分类列表',
        mimeType: 'application/json',
      },
      {
        uri: 'ecommerce://brands',
        name: '品牌列表',
        description: '可用品牌列表',
        mimeType: 'application/json',
      },
      {
        uri: 'ecommerce://user/profile',
        name: '用户信息',
        description: '当前登录用户的信息',
        mimeType: 'application/json',
      },
      {
        uri: 'ecommerce://user/orders',
        name: '用户订单',
        description: '当前登录用户的订单列表',
        mimeType: 'application/json',
      },
    ],
  };
});

// 处理资源读取请求
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  try {
    switch (uri) {
      case 'ecommerce://products': {
        const response = await apiClient.get('/products');
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }
      case 'ecommerce://categories': {
        const response = await apiClient.get('/products/categories');
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }
      case 'ecommerce://brands': {
        const response = await apiClient.get('/products/brands');
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }
      case 'ecommerce://user/profile': {
        const token = authManager.getToken();
        if (!token) {
          throw new Error('请先登录');
        }
        const response = await apiClient.get('/auth/profile');
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }
      case 'ecommerce://user/orders': {
        const token = authManager.getToken();
        if (!token) {
          throw new Error('请先登录');
        }
        const response = await apiClient.get('/orders');
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }
      default:
        throw new Error(`未知资源：${uri}`);
    }
  } catch (error: any) {
    throw new Error(`读取资源失败：${error.message}`);
  }
});

// 启动服务器
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('品牌电商 MCP 服务器已启动');
  console.error(`API 地址：${API_URL}`);
}

main().catch((error) => {
  console.error('服务器启动失败:', error);
  process.exit(1);
});
