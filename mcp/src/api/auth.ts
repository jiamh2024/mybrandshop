/**
 * 认证管理器
 * 处理用户登录和 token 管理
 */

import axios from 'axios';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  role: 'user' | 'admin';
}

export class AuthManager {
  private apiUrl: string;
  private token: string | null = null;
  private user: User | null = null;

  constructor(apiUrl: string) {
    this.apiUrl = apiUrl;
  }

  /**
   * 用户登录
   */
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    try {
      const response = await axios.post(`${this.apiUrl}/auth/login`, {
        email,
        password,
      });

      const { data } = response;
      
      if (!data.success) {
        throw new Error(data.message || '登录失败');
      }

      this.token = data.data.token;
      this.user = data.data.user;

      return {
        user: this.user!,
        token: this.token!,
      };
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || error.message || '登录失败'
      );
    }
  }

  /**
   * 用户注册
   */
  async register(
    email: string,
    password: string,
    name: string,
    phone?: string
  ): Promise<{ user: User; token: string }> {
    try {
      const response = await axios.post(`${this.apiUrl}/auth/register`, {
        email,
        password,
        name,
        phone,
      });

      const { data } = response;

      if (!data.success) {
        throw new Error(data.message || '注册失败');
      }

      this.token = data.data.token;
      this.user = data.data.user;

      return {
        user: this.user!,
        token: this.token!,
      };
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || error.message || '注册失败'
      );
    }
  }

  /**
   * 获取当前 token
   */
  getToken(): string | null {
    return this.token;
  }

  /**
   * 获取当前用户
   */
  getUser(): User | null {
    return this.user;
  }

  /**
   * 检查是否已登录
   */
  isAuthenticated(): boolean {
    return !!this.token;
  }

  /**
   * 登出
   */
  logout(): void {
    this.token = null;
    this.user = null;
  }

  /**
   * 手动设置 token（用于从外部恢复会话）
   */
  setToken(token: string): void {
    this.token = token;
  }

  /**
   * 获取认证头
   */
  getAuthHeader(): Record<string, string> {
    if (!this.token) {
      return {};
    }
    return {
      Authorization: `Bearer ${this.token}`,
    };
  }
}
