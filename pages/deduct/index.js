import { api } from '../../utils/api.js';

Page({
  data: {
    orderId: null,
    order: {},
    totalDeductions: 0,
    typeOptions: ['车辆租金', '违章罚款', '车损停运', '其他费用'],
    typeIndex: 0,
    amount: null
  },

  onLoad(query) {
    this.setData({ orderId: query.orderId });
    this.fetchOrderDetails();
  },

  async fetchOrderDetails() {
    const url = `${api.url}/rest/v1/rental_orders?select=*,deductions(amount)&id=eq.${this.data.orderId}`;
    const { data, error } = await api.get(url);

    if (error || !data || data.length === 0) {
      my.alert({ content: `获取订单详情失败: ${error ? error.message : '订单不存在'}` });
      return;
    }

    const order = data[0];
    const totalDeductions = order.deductions.reduce((acc, d) => acc + d.amount, 0);
    this.setData({ order, totalDeductions });
  },

  onTypeChange(e) {
    this.setData({ typeIndex: e.detail.value });
  },

  onAmountInput(e) {
    this.setData({ amount: e.detail.value });
  },

  async onApplyDeduction() {
    const { orderId, typeOptions, typeIndex, amount, order, totalDeductions } = this.data;
    const deductionType = typeOptions[typeIndex];
    const deductionAmount = parseFloat(amount) * 100; // 转换为分

    if (!deductionAmount || deductionAmount <= 0) {
      my.alert({ content: '请输入有效的扣款金额' });
      return;
    }

    const remainingAmount = order.deposit_amount - totalDeductions;
    if (deductionAmount > remainingAmount) {
      my.alert({ content: '扣款金额不能超过剩余押金额度' });
      return;
    }

    const { error } = await api.post(`${api.url}/rest/v1/deductions`, {
      order_id: orderId,
      type: deductionType,
      amount: deductionAmount
    });

    if (error) {
      my.alert({ content: `扣款失败: ${error.message}` });
    } else {
      my.showToast({ content: '扣款成功' });
      // 返回上一页并刷新
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      if (prevPage) {
        prevPage.fetchOrders();
      }
      my.navigateBack();
    }
  }
});
