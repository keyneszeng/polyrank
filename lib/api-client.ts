/**
 * 前端 API 客户端
 * 用于调用后端 API 服务
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(error.error || `HTTP error! status: ${response.status}`)
  }

  return response.json()
}

// API 方法
export const api = {
  // 交易者相关
  getTraders: (params?: { timeframe?: string; metric?: string; limit?: number }) =>
    apiRequest<{ traders: any[] }>('/api/traders?' + new URLSearchParams(params as any).toString()),

  getTrader: (address: string, options?: { includeRecentTrades?: boolean; includeClosedPositions?: boolean; includeValue?: boolean }) => {
    const params = new URLSearchParams()
    if (options?.includeRecentTrades) params.append('includeRecentTrades', 'true')
    if (options?.includeClosedPositions) params.append('includeClosedPositions', 'true')
    if (options?.includeValue) params.append('includeValue', 'true')
    return apiRequest<{ trader: any }>(`/api/traders/${encodeURIComponent(address)}?${params.toString()}`)
  },

  // 搜索
  search: (query: string) =>
    apiRequest<{ results: any[] }>(`/api/search?q=${encodeURIComponent(query)}`),

  // 订阅相关
  getSubscriptions: () =>
    apiRequest<{ subscriptions: any[] }>('/api/subscriptions'),

  createSubscription: (data: { traderAddress: string; notifyEmail: boolean; notifyPush: boolean; notifyWeb: boolean }) =>
    apiRequest<{ subscription: any }>('/api/subscriptions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  checkSubscription: (traderAddress: string) =>
    apiRequest<{ subscribed: boolean }>(`/api/subscriptions/check?trader=${encodeURIComponent(traderAddress)}`),

  deleteSubscription: (id: string) =>
    apiRequest<{ success: boolean }>(`/api/subscriptions/${id}`, {
      method: 'DELETE',
    }),

  // 导出
  exportCSV: (timeframe: string, metric: string) =>
    fetch(`${API_BASE_URL}/api/export/csv?timeframe=${timeframe}&metric=${metric}`)
      .then((res) => res.blob()),

  exportPDF: (timeframe: string, metric: string) =>
    fetch(`${API_BASE_URL}/api/export/pdf?timeframe=${timeframe}&metric=${metric}`)
      .then((res) => res.blob()),
}

