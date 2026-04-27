
import { createClient } from '@supabase/supabase-js';

// Supabase 项目 URL
const supabaseUrl = 'https://oiptkmxdjmscrnyoobwu.supabase.co';

// Supabase 项目 anon key
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9pcHRrbXhkam1zY3JueW9vYnd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5OTY4OTYsImV4cCI6MjA5MjU3Mjg5Nn0.KJhX1kA26MqOyEwASmJ5eaxSIEcwxoCkonSEaX3TlBk';

// 创建并导出 Supabase 客户端实例
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    // 支付宝小程序的本地存储 API
    storage: {
      setItem: (key, value) => my.setStorageSync({ key, data: value }),
      getItem: (key) => {
        const value = my.getStorageSync({ key });
        return value.data;
      },
      removeItem: (key) => my.removeStorageSync({ key }),
    },
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
