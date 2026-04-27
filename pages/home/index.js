import { api } from '../../utils/api.js';

Page({
  data: {
    amount: null,
    days: 30, // 默认30天
    qrCodeUrl: ''
  },

  onAmountInput(e) {
    this.setData({ amount: e.detail.value });
  },

  onDaysInput(e) {
    this.setData({ days: e.detail.value });
  },

  // 生成二维码
  async generateQrCode() {
    const { amount, days } = this.data;
    if (!amount) {
      my.alert({ content: '请输入免押金额' });
      return;
    }
    
    const user = my.getStorageSync({ key: 'user' }).data;
    if (!user) {
        my.alert({ content: '请先登录' });
        return;
    }

    my.showLoading({ content: '正在生成二维码...' });

    // 请求真实的后端云函数来生成小程序码
    const backendUrl = `https://alipay-rental-app.vercel.app/api/generate-qrcode?amount=${amount * 100}&days=${days}&admin_id=${user.id}`;
    
    my.request({
      url: backendUrl,
      method: 'GET',
      timeout: 30000, // 将超时时间延长到 30 秒
      success: (res) => {
        if (res.data && res.data.qr_code_url) {
          this.setData({ qrCodeUrl: res.data.qr_code_url });
        } else {
          my.alert({ content: '生成二维码失败，请检查后端服务。' });
        }
      },
      fail: (err) => {
        my.alert({ content: `请求后端服务失败: ${err.errorMessage || '网络错误'}` });
      },
      complete: () => {
        my.hideLoading();
      }
    });
  },

  // 保存二维码
  saveQrCode() {
    my.saveImage({
      url: this.data.qrCodeUrl,
      success: () => {
        my.showToast({ content: '二维码已保存到相册' });
      },
      fail: (err) => {
        my.alert({ content: `保存失败: ${JSON.stringify(err)}` });
      }
    });
  },

  // 跳转到订单管理页面
  goToOrders() {
    my.navigateTo({ url: '/pages/orders/index' });
  }
});
