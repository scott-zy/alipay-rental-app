import { api } from '../../utils/api.js';

Page({
  data: {
    adminId: null,
    amount: 0, // 以分为单位
    days: 30,
  },

  onLoad(query) {
    // 从二维码参数中获取 admin_id, amount, days
    this.setData({
      adminId: query.admin_id,
      amount: parseInt(query.amount, 10),
      days: parseInt(query.days, 10) || 30,
    });
  },

  // 同意协议并签约
  async onAgreeAndSign() {
    my.showLoading({ content: '正在请求信用授权...' });

    // 准备调用芝麻信用签约所需参数
    const signParams = {
      out_agreement_no: `AG${Date.now()}`,
      category_id: 'CHARGE_PILE_CAR',
      zm_service_id: '2023121400000000000119064900',
      // ... 根据您的业务需求，可能还需要其他参数
    };

    // 发起芝麻信用签约
    my.call('zhima.credit.payafteruse.creditagreement.sign', signParams, async (res) => {
      if (res.success === true) {
        // 签约成功后，需要获取用户信息（尤其是手机号）来创建订单
        const userInfo = await this.getUserInfo();
        if (!userInfo) {
            my.hideLoading();
            my.alert({ title: '系统错误', content: '签约成功，但获取用户信息失败，无法创建订单。' });
            return;
        }

        // 创建免押订单到数据库
        const createOrderSuccess = await this.createRentalOrder(userInfo);
        if (createOrderSuccess) {
          my.hideLoading();
          my.alert({ title: '授权成功', content: '您已成功获得免押金资格，请取车。' });
        } else {
          my.hideLoading();
          my.alert({ title: '系统错误', content: '签约成功，但订单创建失败，请联系管理员。' });
        }

      } else {
        my.hideLoading();
        my.alert({ title: '授权失败', content: `无法免押，原因：${res.errorMessage || '未知错误'}` });
      }
    });
  },


  // 创建免押订单到数据库
  async createRentalOrder(userInfo) {
    const { adminId, amount, days } = this.data;

    const authorization_end_date = new Date();
    authorization_end_date.setDate(authorization_end_date.getDate() + days);

    const { error } = await api.post(`${api.url}/rest/v1/rental_orders`, {
      admin_id: adminId,
      customer_name: userInfo.nickName,
      customer_phone: userInfo.phoneNumber, // 注意：获取手机号需要用户授权
      deposit_amount: amount,
      authorization_end_date: authorization_end_date.toISOString().split('T')[0], // 格式 YYYY-MM-DD
    });

    return !error;
  },

  // 获取用户信息（花名、手机号等）
  async getUserInfo() {
    // 这里仅为演示，实际应处理好用户授权的各种情况
    return new Promise(resolve => {
      my.getAuthCode({
        scopes: ['auth_user', 'auth_phone'],
        success: (res) => {
          // 实际项目中，需要将 res.authCode 发送到后端，换取 access_token 和用户信息
          // 为演示，我们这里直接返回模拟数据
          console.log('模拟获取用户信息成功');
          resolve({
            nickName: '支付宝用户',
            phoneNumber: '138****1234'
          });
        },
        fail: (err) => {
          my.alert({ content: '获取用户信息失败，无法完成操作' });
          resolve(null);
        }
      });
    });
  }
});
