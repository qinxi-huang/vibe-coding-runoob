const stocks = [
  { code: '601088', name: '中国神华', sector: '能源资源', yield: 8.4, score: 91, currentPrice: 35.2, change: -0.68 },
  { code: '600938', name: '中国海油', sector: '能源资源', yield: 9.1, score: 90, currentPrice: 28.6, change: 0.72 },
  { code: '601225', name: '陕西煤业', sector: '能源资源', yield: 7.6, score: 87, currentPrice: 25.8, change: -0.18 },
  { code: '601288', name: '农业银行', sector: '银行金融', yield: 6.8, score: 85, currentPrice: 4.8, change: 0.12 },
  { code: '601328', name: '交通银行', sector: '银行金融', yield: 7, score: 81, currentPrice: 7.1, change: 0.26 }
]
Page({
  data: { stocks: [], quoteStatus: '正在更新行情...' },
  onShow() {
    const total = stocks.reduce((sum, item) => sum + item.score, 0)
    const assets = getApp().globalData.totalAssets
    this.setData({ stocks: stocks.map(item => ({ ...item, price: item.currentPrice, buyPrice: (item.currentPrice * item.yield / (item.yield + 1.5)).toFixed(2), allocation: Math.round(assets * item.score / total) })) })
    this.refreshQuotes()
  },
  refreshQuotes() {
    this.setData({ quoteStatus: '正在更新行情...' })
    let completed = 0
    let failed = 0
    stocks.forEach((item, index) => {
      wx.request({
        url: `https://push2.eastmoney.com/api/qt/stock/get?secid=1.${item.code}&fields=f43,f170`,
        success: (response) => {
          const quote = response.data && response.data.data
          if (!quote || typeof quote.f43 !== 'number') return
          const price = quote.f43 / 100
          const change = typeof quote.f170 === 'number' ? quote.f170 / 100 : item.change
          const annualDividend = item.yield * item.currentPrice / 100
          const yieldRate = annualDividend / price * 100
          item.currentPrice = price
          item.change = change
          item.yield = yieldRate
          this.setData({ [`stocks[${index}].price`]: price, [`stocks[${index}].change`]: change, [`stocks[${index}].yield`]: yieldRate.toFixed(2), [`stocks[${index}].buyPrice`]: (price * yieldRate / (yieldRate + 1.5)).toFixed(2) })
          completed += 1
          if (completed + failed === stocks.length) this.setData({ quoteStatus: failed ? '部分行情更新失败' : '行情已更新' })
        },
        fail: () => {
          failed += 1
          if (completed + failed === stocks.length) this.setData({ quoteStatus: '行情更新失败，请检查网络或合法域名配置' })
        }
      })
    })
  }
})
