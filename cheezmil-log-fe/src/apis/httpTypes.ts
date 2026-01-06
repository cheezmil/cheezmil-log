export interface InvokeParams {
  url: string;
  method: string;
  data?: unknown;
  headers?: Record<string, string>;
  timeout?: number;
}

export interface InvokeResult<T = unknown> {
  statusCode: number;
  data: T;
  headers: Record<string, string>;
}

