Page({
  data: { totalAssets: 1000000, stableRatio: 60, riskRatio: 40, riskAmount: 400000 },
  onShow() { const d = getApp().globalData; this.setData({ totalAssets: d.totalAssets, stableRatio: d.stableRatio, riskRatio: 100 - d.stableRatio, riskAmount: Math.round(d.totalAssets * (100 - d.stableRatio) / 100) }) },
  onAssetsInput(e) { const totalAssets = Number(e.detail.value) || 0; this.setData({ totalAssets, riskAmount: Math.round(totalAssets * this.data.riskRatio / 100) }); getApp().globalData.totalAssets = totalAssets },
  onRatioChange(e) { const stableRatio = Number(e.detail.value); this.setData({ stableRatio, riskRatio: 100 - stableRatio, riskAmount: Math.round(this.data.totalAssets * (100 - stableRatio) / 100) }); getApp().globalData.stableRatio = stableRatio },
  reset() { this.setData({ stableRatio: 60, riskRatio: 40, riskAmount: Math.round(this.data.totalAssets * .4) }); getApp().globalData.stableRatio = 60 }
})
