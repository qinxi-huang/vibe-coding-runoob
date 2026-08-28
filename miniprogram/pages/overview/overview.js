Page({
  data: { totalAssets: 1000000, stableRatio: 60, riskRatio: 40, stableAmount: 600000, riskAmount: 400000 },
  onShow() {
    const data = getApp().globalData
    const stableRatio = data.stableRatio
    this.setData({ totalAssets: data.totalAssets, stableRatio, riskRatio: 100 - stableRatio, stableAmount: Math.round(data.totalAssets * stableRatio / 100), riskAmount: Math.round(data.totalAssets * (100 - stableRatio) / 100) })
  }
})
