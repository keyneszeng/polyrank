import axios from 'axios'

const POLYMARKET_DATA_API_URL = process.env.POLYMARKET_DATA_API_URL || 'https://data-api.polymarket.com'
const POLYMARKET_API_URL = process.env.POLYMARKET_API_URL || 'https://clob.polymarket.com'
const POLYMARKET_API_KEY = process.env.POLYMARKET_API_KEY

// 创建带认证的 axios 实例
const apiClient = axios.create({
  baseURL: POLYMARKET_DATA_API_URL,
  headers: POLYMARKET_API_KEY
    ? {
        'Authorization': `Bearer ${POLYMARKET_API_KEY}`,
        'X-API-Key': POLYMARKET_API_KEY,
      }
    : {},
})

export interface PolymarketOrder {
  id: string
  user: string
  market: string
  side: 'buy' | 'sell'
  outcome: 'yes' | 'no'
  amount: string
  price: string
  timestamp: number
  txHash?: string
}

export interface PolymarketMarket {
  id: string
  question: string
  description: string
  endDate: string
  imageUrl?: string
  category?: string
}

/**
 * Polymarket Positions API 响应类型（详细格式）
 */
export interface PolymarketPosition {
  proxyWallet: string
  asset: string
  conditionId: string
  size: number
  avgPrice: number
  initialValue: number
  currentValue: number
  cashPnl: number
  percentPnl: number
  totalBought: number
  realizedPnl: number
  percentRealizedPnl: number
  curPrice: number
  redeemable: boolean
  mergeable: boolean
  title: string
  slug: string
  icon?: string
  eventSlug?: string
  outcome: string
  outcomeIndex: number
  oppositeOutcome?: string
  oppositeAsset?: string
  endDate?: string
  negativeRisk: boolean
}

export interface PolymarketPositionsResponse {
  data: PolymarketPosition[]
  cursor?: string
  hasMore?: boolean
}

/**
 * Polymarket Trades API 响应类型
 */
export interface PolymarketTrade {
  proxyWallet: string
  side: 'BUY' | 'SELL'
  asset: string
  conditionId: string
  size: number
  price: number
  timestamp: number
  title: string
  slug: string
  icon?: string
  eventSlug?: string
  outcome: string
  outcomeIndex: number
  name?: string
  pseudonym?: string
  bio?: string
  profileImage?: string
  profileImageOptimized?: string
  transactionHash: string
}

export interface PolymarketTradesResponse {
  data: PolymarketTrade[]
  cursor?: string
  hasMore?: boolean
}

/**
 * Polymarket Activity API 响应类型
 * Activity 端点返回交易活动数据，可能包含多种类型的活动
 */
export interface PolymarketActivity {
  proxyWallet: string
  timestamp: number
  conditionId: string
  type: string // 活动类型，如 "TRADE", "POSITION" 等（大写）
  size: number
  usdcSize: number // USDC 金额
  transactionHash: string
  price: number
  asset: string
  side: 'BUY' | 'SELL'
  outcomeIndex: number
  title: string
  slug: string
  icon?: string
  eventSlug?: string
  outcome: string
  name?: string
  pseudonym?: string
  bio?: string
  profileImage?: string
  profileImageOptimized?: string
}

export interface PolymarketActivityResponse {
  data: PolymarketActivity[]
  cursor?: string
  hasMore?: boolean
}

/**
 * Polymarket Holders API 响应类型
 */
export interface PolymarketHolder {
  proxyWallet: string
  bio?: string
  asset: string
  pseudonym?: string
  amount: number
  displayUsernamePublic: boolean
  outcomeIndex: number
  name?: string
  profileImage?: string
  profileImageOptimized?: string
}

export interface PolymarketHoldersResponse {
  token: string
  holders: PolymarketHolder[]
}

/**
 * Polymarket Value API 响应类型
 */
export interface PolymarketUserValue {
  user: string
  value: number
}

export interface PolymarketValueResponse {
  data: PolymarketUserValue[]
}

/**
 * Polymarket Closed Positions API 响应类型
 */
export interface PolymarketClosedPosition {
  proxyWallet: string
  asset: string
  conditionId: string
  avgPrice: number
  totalBought: number
  realizedPnl: number
  curPrice: number
  timestamp: number
  title: string
  slug: string
  icon?: string
  eventSlug?: string
  outcome: string
  outcomeIndex: number
  oppositeOutcome?: string
  oppositeAsset?: string
  endDate?: string
}

export interface PolymarketClosedPositionsResponse {
  data: PolymarketClosedPosition[]
  cursor?: string
  hasMore?: boolean
}

/**
 * 获取持仓排行数据
 * 使用 Polymarket Data API 获取持仓排行
 */
export async function getPositionsLeaderboard(
  options: {
    sizeThreshold?: number
    limit?: number
    sortBy?: 'TOKENS' | 'VALUE'
    sortDirection?: 'ASC' | 'DESC'
    cursor?: string
  } = {}
): Promise<PolymarketPositionsResponse> {
  try {
    const {
      sizeThreshold = 1,
      limit = 100,
      sortBy = 'TOKENS',
      sortDirection = 'DESC',
      cursor,
    } = options

    const params: Record<string, string> = {
      sizeThreshold: sizeThreshold.toString(),
      limit: limit.toString(),
      sortBy,
      sortDirection,
    }

    if (cursor) {
      params.cursor = cursor
    }

    const response = await apiClient.get<PolymarketPosition[]>(
      '/positions',
      { params }
    )

    // API 直接返回数组，需要包装
    return {
      data: Array.isArray(response.data) ? response.data : [],
    }
  } catch (error) {
    console.error('Failed to fetch positions:', error)
    if (axios.isAxiosError(error)) {
      console.error('Response:', error.response?.data)
    }
    return { data: [] }
  }
}

/**
 * 获取用户的持仓数据
 */
export async function getUserPositions(userAddress: string): Promise<PolymarketPosition[]> {
  try {
    const response = await apiClient.get<PolymarketPosition[]>(
      '/positions',
      {
        params: {
          user: userAddress,
          limit: 1000,
        },
      }
    )
    return Array.isArray(response.data) ? response.data : []
  } catch (error) {
    console.error('Failed to fetch user positions:', error)
    return []
  }
}

/**
 * 从持仓数据计算用户统计信息
 */
export function calculateUserStatsFromPositions(positions: PolymarketPosition[]): {
  totalPnl: number
  realizedPnl: number
  totalValue: number
  totalVolume: number
  winRate: number
  wins: number
  losses: number
  totalTrades: number
} {
  const totalPnl = positions.reduce((sum, p) => sum + p.cashPnl, 0)
  const realizedPnl = positions.reduce((sum, p) => sum + p.realizedPnl, 0)
  const totalValue = positions.reduce((sum, p) => sum + p.currentValue, 0)
  const totalVolume = positions.reduce((sum, p) => sum + p.totalBought, 0)
  
  // 计算胜率：已实现盈亏为正的视为获胜
  const wins = positions.filter((p) => p.realizedPnl > 0).length
  const losses = positions.filter((p) => p.realizedPnl < 0).length
  const totalTrades = positions.length
  const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0

  return {
    totalPnl,
    realizedPnl,
    totalValue,
    totalVolume,
    winRate,
    wins,
    losses,
    totalTrades,
  }
}

/**
 * 获取活动数据
 * 使用 Polymarket Data API 获取交易活动
 */
export async function getActivity(
  options: {
    limit?: number
    sortBy?: 'TIMESTAMP' | 'SIZE' | 'VALUE'
    sortDirection?: 'ASC' | 'DESC'
    user?: string
    market?: string
    conditionId?: string
    cursor?: string
  } = {}
): Promise<PolymarketActivityResponse> {
  try {
    const {
      limit = 100,
      sortBy = 'TIMESTAMP',
      sortDirection = 'DESC',
      user,
      market,
      conditionId,
      cursor,
    } = options

    const params: Record<string, string> = {
      limit: limit.toString(),
      sortBy,
      sortDirection,
    }

    if (user) params.user = user
    if (market) params.market = market
    if (conditionId) params.conditionId = conditionId
    if (cursor) params.cursor = cursor

    const response = await apiClient.get<PolymarketActivity[]>(
      '/activity',
      { params }
    )

    return {
      data: Array.isArray(response.data) ? response.data : [],
    }
  } catch (error) {
    console.error('Failed to fetch activity:', error)
    if (axios.isAxiosError(error)) {
      console.error('Response:', error.response?.data)
    }
    return { data: [] }
  }
}

/**
 * 获取用户的活动数据
 */
export async function getUserActivityData(
  userAddress: string,
  options: {
    limit?: number
    sortBy?: 'TIMESTAMP' | 'SIZE' | 'VALUE'
    sortDirection?: 'ASC' | 'DESC'
  } = {}
): Promise<PolymarketActivity[]> {
  try {
    const activityData = await getActivity({
      user: userAddress,
      limit: options.limit || 1000,
      sortBy: options.sortBy || 'TIMESTAMP',
      sortDirection: options.sortDirection || 'DESC',
    })
    return activityData.data
  } catch (error) {
    console.error('Failed to fetch user activity:', error)
    return []
  }
}

/**
 * 获取交易数据
 * 使用 Polymarket Data API 获取交易历史
 */
export async function getTrades(
  options: {
    limit?: number
    takerOnly?: boolean
    makerOnly?: boolean
    user?: string
    market?: string
    conditionId?: string
    cursor?: string
  } = {}
): Promise<PolymarketTradesResponse> {
  try {
    const {
      limit = 100,
      takerOnly = false,
      makerOnly = false,
      user,
      market,
      conditionId,
      cursor,
    } = options

    const params: Record<string, string> = {
      limit: limit.toString(),
    }

    if (takerOnly) params.takerOnly = 'true'
    if (makerOnly) params.makerOnly = 'true'
    if (user) params.user = user
    if (market) params.market = market
    if (conditionId) params.conditionId = conditionId
    if (cursor) params.cursor = cursor

    const response = await apiClient.get<PolymarketTrade[]>(
      '/trades',
      { params }
    )

    return {
      data: Array.isArray(response.data) ? response.data : [],
    }
  } catch (error) {
    console.error('Failed to fetch trades:', error)
    if (axios.isAxiosError(error)) {
      console.error('Response:', error.response?.data)
    }
    return { data: [] }
  }
}

/**
 * 获取用户的交易历史
 */
export async function getUserTrades(
  userAddress: string,
  options: {
    limit?: number
    takerOnly?: boolean
  } = {}
): Promise<PolymarketTrade[]> {
  try {
    const tradesData = await getTrades({
      user: userAddress,
      limit: options.limit || 1000,
      takerOnly: options.takerOnly !== false, // 默认只获取作为 taker 的交易
    })
    return tradesData.data
  } catch (error) {
    console.error('Failed to fetch user trades:', error)
    return []
  }
}

/**
 * 获取用户交易活动（兼容旧接口）
 * 优先使用 Activity API，如果没有则使用 Trades API
 */
export async function getUserActivity(userAddress: string): Promise<PolymarketOrder[]> {
  try {
    // 首先尝试使用 Activity API
    const activities = await getUserActivityData(userAddress, { limit: 1000 })
    
    if (activities.length > 0) {
      // 转换为旧格式以保持兼容性
      return activities
        .filter((activity) => activity.type === 'TRADE' && activity.side) // 只处理交易类型的活动
        .map((activity) => ({
          id: activity.transactionHash,
          user: activity.proxyWallet,
          market: activity.conditionId,
          side: activity.side.toLowerCase() as 'buy' | 'sell',
          outcome: activity.outcome.toLowerCase() as 'yes' | 'no',
          amount: activity.size.toString(),
          price: activity.price.toString(),
          timestamp: activity.timestamp,
          txHash: activity.transactionHash,
        }))
    }
    
    // 如果没有活动数据，回退到 Trades API
    const trades = await getUserTrades(userAddress, { limit: 1000 })
    
    return trades.map((trade) => ({
      id: trade.transactionHash,
      user: trade.proxyWallet,
      market: trade.conditionId,
      side: trade.side.toLowerCase() as 'buy' | 'sell',
      outcome: trade.outcome.toLowerCase() as 'yes' | 'no',
      amount: trade.size.toString(),
      price: trade.price.toString(),
      timestamp: trade.timestamp,
      txHash: trade.transactionHash,
    }))
  } catch (error) {
    console.error('Failed to fetch user activity:', error)
    return []
  }
}

/**
 * 从活动数据中提取用户信息
 */
export function extractUserInfoFromActivity(activities: PolymarketActivity[]): {
  username?: string
  name?: string
  pseudonym?: string
  bio?: string
  profileImage?: string
} {
  // 从活动数据中提取用户信息（通常第一条活动包含用户信息）
  const firstActivity = activities.find((a) => a.name || a.pseudonym)
  if (firstActivity) {
    return {
      username: firstActivity.pseudonym || firstActivity.name,
      name: firstActivity.name,
      pseudonym: firstActivity.pseudonym,
      bio: firstActivity.bio,
      profileImage: firstActivity.profileImageOptimized || firstActivity.profileImage,
    }
  }
  return {}
}

/**
 * 获取持仓者数据
 * 使用 Polymarket Data API 获取特定代币的持仓者列表
 */
export async function getHolders(
  options: {
    limit?: number
    minBalance?: number
    token?: string
  } = {}
): Promise<PolymarketHoldersResponse[]> {
  try {
    const { limit = 100, minBalance = 1, token } = options

    const params: Record<string, string> = {
      limit: limit.toString(),
      minBalance: minBalance.toString(),
    }

    if (token) params.token = token

    const response = await apiClient.get<PolymarketHoldersResponse[]>(
      '/holders',
      { params }
    )

    return Array.isArray(response.data) ? response.data : []
  } catch (error) {
    console.error('Failed to fetch holders:', error)
    if (axios.isAxiosError(error)) {
      console.error('Response:', error.response?.data)
    }
    return []
  }
}

/**
 * 获取用户价值数据
 * 使用 Polymarket Data API 获取用户的总价值
 */
export async function getUserValue(
  userAddress?: string
): Promise<PolymarketUserValue | null> {
  try {
    const params: Record<string, string> = {}
    if (userAddress) params.user = userAddress

    const response = await apiClient.get<PolymarketUserValue[]>(
      '/value',
      { params }
    )

    const data = Array.isArray(response.data) ? response.data : []
    if (userAddress) {
      return data.find((item) => item.user.toLowerCase() === userAddress.toLowerCase()) || null
    }
    return data.length > 0 ? data[0] : null
  } catch (error) {
    console.error('Failed to fetch user value:', error)
    return null
  }
}

/**
 * 获取所有用户价值数据
 */
export async function getAllUserValues(): Promise<PolymarketUserValue[]> {
  try {
    const response = await axios.get<PolymarketUserValue[]>(
      `${POLYMARKET_DATA_API_URL}/value`
    )
    return Array.isArray(response.data) ? response.data : []
  } catch (error) {
    console.error('Failed to fetch all user values:', error)
    return []
  }
}

/**
 * 获取已关闭的持仓
 * 使用 Polymarket Data API 获取已关闭的持仓数据（按已实现盈亏排序）
 */
export async function getClosedPositions(
  options: {
    limit?: number
    sortBy?: 'REALIZEDPNL' | 'TIMESTAMP' | 'TOTALBOUGHT'
    sortDirection?: 'ASC' | 'DESC'
    user?: string
    cursor?: string
  } = {}
): Promise<PolymarketClosedPositionsResponse> {
  try {
    const {
      limit = 10,
      sortBy = 'REALIZEDPNL',
      sortDirection = 'DESC',
      user,
      cursor,
    } = options

    const params: Record<string, string> = {
      limit: limit.toString(),
      sortBy,
      sortDirection,
    }

    if (user) params.user = user
    if (cursor) params.cursor = cursor

    const response = await apiClient.get<PolymarketClosedPosition[]>(
      '/closed-positions',
      { params }
    )

    return {
      data: Array.isArray(response.data) ? response.data : [],
    }
  } catch (error) {
    console.error('Failed to fetch closed positions:', error)
    if (axios.isAxiosError(error)) {
      console.error('Response:', error.response?.data)
    }
    return { data: [] }
  }
}

/**
 * 获取用户的已关闭持仓
 */
export async function getUserClosedPositions(
  userAddress: string,
  options: {
    limit?: number
    sortBy?: 'REALIZEDPNL' | 'TIMESTAMP' | 'TOTALBOUGHT'
    sortDirection?: 'ASC' | 'DESC'
  } = {}
): Promise<PolymarketClosedPosition[]> {
  try {
    const closedPositionsData = await getClosedPositions({
      user: userAddress,
      limit: options.limit || 1000,
      sortBy: options.sortBy || 'REALIZEDPNL',
      sortDirection: options.sortDirection || 'DESC',
    })
    return closedPositionsData.data
  } catch (error) {
    console.error('Failed to fetch user closed positions:', error)
    return []
  }
}

/**
 * 从交易数据更新用户信息
 */
export function extractUserInfoFromTrades(trades: PolymarketTrade[]): {
  username?: string
  name?: string
  pseudonym?: string
  bio?: string
  profileImage?: string
} {
  // 从交易数据中提取用户信息（通常第一条交易包含用户信息）
  const firstTrade = trades.find((t) => t.name || t.pseudonym)
  if (firstTrade) {
    return {
      username: firstTrade.pseudonym || firstTrade.name,
      name: firstTrade.name,
      pseudonym: firstTrade.pseudonym,
      bio: firstTrade.bio,
      profileImage: firstTrade.profileImageOptimized || firstTrade.profileImage,
    }
  }
  return {}
}

/**
 * 获取市场信息
 */
export async function getMarketInfo(marketId: string): Promise<PolymarketMarket | null> {
  try {
    const response = await axios.get(`${POLYMARKET_API_URL}/markets/${marketId}`)
    return response.data
  } catch (error) {
    console.error('Failed to fetch market info:', error)
    return null
  }
}

/**
 * 计算用户 PnL
 * 这是一个简化的实现，实际需要根据订单和结果计算
 */
export function calculatePnL(orders: PolymarketOrder[]): number {
  // 这里需要根据实际的订单结果计算 PnL
  // 简化实现：假设每个订单的 PnL 为 amount * (price - 0.5) * 2
  return orders.reduce((total, order) => {
    const amount = parseFloat(order.amount)
    const price = parseFloat(order.price)
    const pnl = order.side === 'buy' 
      ? amount * (price - 0.5) * 2 
      : amount * (0.5 - price) * 2
    return total + pnl
  }, 0)
}

/**
 * 计算胜率
 */
export function calculateWinRate(orders: PolymarketOrder[]): {
  winRate: number
  wins: number
  losses: number
  total: number
} {
  // 这里需要根据实际的订单结果计算
  // 简化实现：假设 50% 的订单获胜
  const total = orders.length
  const wins = Math.floor(total * 0.5)
  const losses = total - wins
  const winRate = total > 0 ? (wins / total) * 100 : 0

  return { winRate, wins, losses, total }
}

