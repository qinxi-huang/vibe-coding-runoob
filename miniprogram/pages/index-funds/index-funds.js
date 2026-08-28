const funds = [
  { code: '510300', name: '沪深300ETF', type: 'A股核心宽基', stability: 92, buyRule: '每月固定日', buyHint: '回撤10%可加倍', sellRule: '分批止盈', sellHint: '盈利20%卖1/3' },
  { code: '510500', name: '中证500ETF', type: '中盘成长宽基', stability: 84, buyRule: '每月固定日', buyHint: '回撤15%可加倍', sellRule: '分批止盈', sellHint: '盈利25%卖1/3' },
  { code: '510050', name: '上证50ETF', type: '大盘蓝筹宽基', stability: 90, buyRule: '每月固定日', buyHint: '回撤10%可加倍', sellRule: '分批止盈', sellHint: '盈利20%卖1/3' }
]
Page({
  data: { funds: [] },
  onShow() {
    const total = funds.reduce((sum, item) => sum + item.stability, 0)
    const assets = getApp().globalData.totalAssets
    this.setData({ funds: funds.map(item => { const allocation = Math.round(assets * item.stability / total / 100); return { ...item, allocation, installment: Math.max(100, Math.round(allocation / 12 / 100) * 100) } }) })
  }
})
