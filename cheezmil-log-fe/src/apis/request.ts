import { resolveProtocol } from '@/utils';
import { RequestFailed } from './RequestFailed';
import type { InvokeParams, InvokeResult } from './httpTypes';

async function request<T>(params: {
  url: string;
  method: string;
  data?: unknown;
  headers?: Record<string, string>;
  timeout?: number;
}): Promise<InvokeResult<T>> {
  const { url, method, data, headers = {}, timeout } = params;

  const controller = new AbortController();
  const id =
    typeof timeout === 'number' && Number.isFinite(timeout) && timeout > 0
      ? setTimeout(() => controller.abort(), timeout)
      : null;

  try {
    const res = await fetch(url, {
      method,
      headers: {
        ...(data != null ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: data == null ? undefined : JSON.stringify(data),
      signal: controller.signal,
    });

    const headersObj: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      headersObj[k] = v;
    });

    const contentType = res.headers.get('content-type') || '';
    let parsed: any;
    if (contentType.includes('application/json')) {
      parsed = await res.json().catch(() => null);
    } else {
      parsed = await res.text().catch(() => '');
    }

    return {
      statusCode: res.status,
      data: parsed as T,
      headers: headersObj,
    };
  } finally {
    if (id) clearTimeout(id);
  }
}

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE || window.DEPLOY_BASE_PATH;

export const TOKEN_KEY = 'cheezmil-log-auth-token';
export const getAuthToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};
export const AUTH_FAILED_EVENT = 'auth-failed';

export interface Options extends Omit<InvokeParams, 'method' | 'url' | 'data'> {
  data?: unknown;
  params?: Record<string, any>;
  prefix?: string;
}

const removeUndefinedValues = (params: unknown) => {
  if (!params) return {};
  if (params instanceof URLSearchParams) {
    return params;
  }
  return JSON.parse(JSON.stringify(params));
};

class ApiRequest {
  defaultPrefix = (() => {
    const rawBase = String(API_BASE_URL || '').trim();
    const hasProtocol = /^https?:\/\//i.test(rawBase);
    const base = hasProtocol ? rawBase : resolveProtocol()[0] + rawBase;
    return base.replace(/\/+$/, '') + '/api/v1';
  })();

  get<T>(path: string, options?: Options) {
    return this.request<T>('GET', path, options);
  }

  post<T>(path: string, options?: Options) {
    return this.request<T>('POST', path, options);
  }

  put<T>(path: string, options?: Options) {
    return this.request<T>('PUT', path, options);
  }

  delete<T>(path: string, options?: Options) {
    return this.request<T>('DELETE', path, options);
  }

  private async request<T>(
    method: string,
    path: string,
    options: Options = {},
  ) {
    const { prefix = this.defaultPrefix, data, params } = options;
    const qs = new URLSearchParams(removeUndefinedValues(params))
      .toString()
      .replace(/^./, '?$&');
    let url = prefix + path + qs;

    try {
      // if path is a complete URL, use it directly
      url = new URL(path).toString();
    } catch (e) {
      // do nothing
    }

    const headers: Record<string, string> = {};
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await request<T>({
      url,
      method,
      data: data as any,
      headers,
      ...options,
    });

    if (res.statusCode >= 200 && res.statusCode < 300) {
      return res.data;
    }

    if (res.statusCode === 401) {
      window.dispatchEvent(new CustomEvent(AUTH_FAILED_EVENT));
    }

    throw new RequestFailed(res);
  }
}

export default new ApiRequest();
