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
  generateQrCode() {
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

    // 模拟将业务参数编码到二维码中
    // 实际项目中，这里需要调用后端服务来生成真正的小程序码
    const queryParams = `admin_id=${user.id}&amount=${amount * 100}&days=${days}`;
    const mockQrData = `alipays://platformapi/startapp?appId=YOUR_APP_ID&page=pages/user-scan/index&query=${encodeURIComponent(queryParams)}`;
    
    // 为了方便前端直接显示，我们用第三方API将这个模拟的链接数据生成图片
    const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(mockQrData)}`;
    this.setData({ qrCodeUrl: qrApi });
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
