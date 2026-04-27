// utils/api.js
// 封装 Supabase REST API 调用

const SUPABASE_URL = 'https://oiptkmxdjmscrnyoobwu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9pcHRrbXhkam1zY3JueW9vYnd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5OTY4OTYsImV4cCI6MjA5MjU3Mjg5Nn0.KJhX1kA26MqOyEwASmJ5eaxSIEcwxoCkonSEaX3TlBk';

const defaultHeaders = {
  'apikey': SUPABASE_ANON_KEY,
  'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json'
};

/**
 * 封装 my.request 用于调用 Supabase API
 * @param {object} options - my.request 的配置项
 * @returns {Promise<{data: any, error: any}>}
 */
function request(options) {
  return new Promise((resolve) => {
    my.request({
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
      success: (res) => {
        // Supabase 的 REST API 在成功时返回数据，但可能是一个空数组
        resolve({ data: res.data, error: null });
      },
      fail: (err) => {
        // Supabase 的错误信息通常在返回的 data 中
        const errorMessage = err.data ? err.data.message : '网络请求失败';
        resolve({ data: null, error: { message: errorMessage, details: err } });
      }
    });
  });
}

// 导出封装好的方法
export const api = {
  get: (url) => request({ method: 'GET', url }),
  post: (url, data) => request({ method: 'POST', url, data }),
  patch: (url, data) => request({ method: 'PATCH', url, data }),
  delete: (url) => request({ method: 'DELETE', url }),
  url: SUPABASE_URL
};
