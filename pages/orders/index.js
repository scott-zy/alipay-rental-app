import { api } from '../../utils/api.js';

Page({
  data: {
    orders: [],
    searchQuery: ''
  },

  onShow() {
    this.fetchOrders();
  },

  async fetchOrders() {
    const user = my.getStorageSync({ key: 'user' }).data;
    if (!user) {
      my.redirectTo({ url: '/pages/login/index' });
      return;
    }

    let url = `${api.url}/rest/v1/rental_orders?select=*,deductions(amount)&admin_id=eq.${user.id}&order=created_at.desc`;

    if (this.data.searchQuery) {
      url += `&or=(customer_name.like.*${this.data.searchQuery}*,customer_phone.like.*${this.data.searchQuery}*)`;
    }

    const { data, error } = await api.get(url);

    if (error) {
      my.alert({ content: `获取订单失败: ${error.message}` });
      return;
    }

    const processedOrders = data.map(order => {
      const endDate = new Date(order.authorization_end_date);
      const remainingDays = Math.ceil((endDate - new Date()) / (1000 * 60 * 60 * 24));
      const total_deductions = order.deductions.reduce((acc, d) => acc + d.amount, 0);

      return {
        ...order,
        remaining_days: remainingDays > 0 ? remainingDays : 0,
        total_deductions
      };
    });

    this.setData({ orders: processedOrders });
  },

  onSearchInput(e) {
    this.setData({ searchQuery: e.detail.value });
  },

  onSearch() {
    this.fetchOrders();
  },

  onCancel(e) {
    const orderId = e.target.dataset.id;
    my.confirm({
      title: '确认撤销',
      content: '您确定要撤销此订单的押金授权吗？',
      success: async (res) => {
        if (res.confirm) {
          const { error } = await api.patch(`${api.url}/rest/v1/rental_orders?id=eq.${orderId}`, { status: 'cancelled' });

          if (error) {
            my.alert({ content: `撤销失败: ${error.message}` });
          } else {
            my.showToast({ content: '订单已撤销' });
            this.fetchOrders();
          }
        }
      }
    });
  },

  onDeduct(e) {
    const orderId = e.target.dataset.id;
    my.navigateTo({ url: `/pages/deduct/index?orderId=${orderId}` });
  }
});
