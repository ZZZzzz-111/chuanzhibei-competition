export const AI_CONFIG = {
  API_KEY: import.meta.env.VITE_AI_API_KEY || '',
  API_BASE_URL: import.meta.env.VITE_AI_API_BASE_URL || 'https://api.deepseek.com/v1',
  MODEL: import.meta.env.VITE_AI_MODEL || 'deepseek-chat',
  MAX_TOKENS: parseInt(import.meta.env.VITE_AI_MAX_TOKENS) || 1000,
  TEMPERATURE: parseFloat(import.meta.env.VITE_AI_TEMPERATURE) || 0.7,
  TIMEOUT: 30000,
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000
}

export const AI_ENDPOINTS = {
  CHAT: '/chat/completions',
  COMPLETIONS: '/completions'
}

export const AI_ERROR_CODES = {
  INVALID_API_KEY: 'invalid_api_key',
  RATE_LIMIT: 'rate_limit_exceeded',
  SERVER_ERROR: 'server_error',
  TIMEOUT: 'timeout',
  NETWORK_ERROR: 'network_error',
  INVALID_REQUEST: 'invalid_request'
}

export const AI_ERROR_MESSAGES = {
  [AI_ERROR_CODES.INVALID_API_KEY]: 'API密钥无效，请检查配置',
  [AI_ERROR_CODES.RATE_LIMIT]: '请求过于频繁，请稍后再试',
  [AI_ERROR_CODES.SERVER_ERROR]: 'AI服务暂时不可用，请稍后再试',
  [AI_ERROR_CODES.TIMEOUT]: '请求超时，请检查网络连接',
  [AI_ERROR_CODES.NETWORK_ERROR]: '网络连接失败，请检查网络设置',
  [AI_ERROR_CODES.INVALID_REQUEST]: '请求格式错误，请重试'
}
