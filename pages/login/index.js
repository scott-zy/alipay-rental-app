import { api } from '../../utils/api.js';

Page({
  data: {
    phone: '',
    password: ''
  },

  onInputPhone(e) {
    this.setData({ phone: e.detail.value });
  },

  onInputPassword(e) {
    this.setData({ password: e.detail.value });
  },

  async onLogin() {
    const { phone, password } = this.data;
    if (!phone || !password) {
      my.alert({ content: '请输入手机号码和密码' });
      return;
    }

    // 按手机号和密码查询管理员
    const url = `${api.url}/rest/v1/admins?select=*&phone_number=eq.${phone}&password=eq.${password}`;
    const { data: admin, error } = await api.get(url);

    if (error) {
      my.alert({ content: `登录失败: ${error.message}` });
      return;
    }

    if (admin && admin.length > 0) {
      my.alert({ content: '登录成功！' });
      my.setStorageSync({ key: 'user', data: admin[0] });
      my.redirectTo({ url: '/pages/home/index' });
    } else {
      my.alert({ content: '手机号或密码错误' });
    }
  },
});
