const stocks = [
  { code: '600036', name: '招商银行', market: '沪深', price: 36.4, change: 1.24, yield: 5.49, expectedYield: 5.82, dividend: 2, history: [{ year: 2021, value: 1.253 }, { year: 2022, value: 1.522 }, { year: 2023, value: 1.738 }, { year: 2024, value: 1.972 }, { year: 2025, value: 2 }] },
  { code: '601088', name: '中国神华', market: '沪深', price: 35.2, change: -0.68, yield: 8.41, expectedYield: 8.75, dividend: 2.96, history: [{ year: 2021, value: 2.54 }, { year: 2022, value: 2.55 }, { year: 2023, value: 2.26 }, { year: 2024, value: 2.26 }, { year: 2025, value: 2.96 }] },
  { code: '000333', name: '美的集团', market: '沪深', price: 68.2, change: 0.86, yield: 4.25, expectedYield: 4.58, dividend: 2.9, history: [{ year: 2021, value: 1.6 }, { year: 2022, value: 1.7 }, { year: 2023, value: 2.2 }, { year: 2024, value: 2.72 }, { year: 2025, value: 2.9 }] },
  { code: '0700', name: '腾讯控股', market: '港股', price: 512.5, change: 2.18, yield: 1.12, expectedYield: 1.28, dividend: 5.74, history: [{ year: 2021, value: 1.6 }, { year: 2022, value: 1.6 }, { year: 2023, value: 2.4 }, { year: 2024, value: 4.2 }, { year: 2025, value: 5.74 }] }
]
Page({
  data: { markets: ['全部市场', '沪深', '港股'], market: '全部市场', results: [], selected: stocks[0], buyPrice: 30, calculatedYield: 6.67 },
  onLoad() { this.data.selected.history.reverse(); this.filter() },
  onShow() { this.refreshQuote() },
  filter() { this.setData({ results: stocks.filter(item => (this.data.market === '全部市场' || item.market === this.data.market) && (!this.data.query || (item.code + item.name).includes(this.data.query))) }) },
  search(e) { this.setData({ query: e.detail.value }); this.filter() },
  chooseMarket(e) { this.setData({ market: e.currentTarget.dataset.market }); this.filter() },
  chooseStock(e) { const item = stocks.find(stock => stock.code === e.currentTarget.dataset.code); if (item) this.setData({ selected: { ...item, history: [...item.history].sort((a, b) => b.year - a.year) }, buyPrice: item.price, calculatedYield: (item.dividend / item.price * 100).toFixed(2) }) },
  changePrice(e) { const buyPrice = Number(e.detail.value) || 0; this.setData({ buyPrice, calculatedYield: buyPrice ? (this.data.selected.dividend / buyPrice * 100).toFixed(2) : '0.00' }) },
  refreshQuote() {
    const selected = this.data.selected
    const secid = selected.market === '港股' ? `116.${selected.code.padStart(5, '0')}` : `1.${selected.code}`
    wx.request({
      url: `https://push2.eastmoney.com/api/qt/stock/get?secid=${secid}&fields=f43,f170`,
      success: (response) => {
        const quote = response.data && response.data.data
        if (quote && typeof quote.f43 === 'number') this.setData({ selected: { ...this.data.selected, price: quote.f43 / 100, change: typeof quote.f170 === 'number' ? quote.f170 / 100 : this.data.selected.change } })
      }
    })
  }
})
