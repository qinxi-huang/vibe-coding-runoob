<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark">↗</span>
        <div>
          <strong>股息指南</strong>
          <span>Dividend Compass</span>
        </div>
      </div>
      <div class="topbar-meta">
        <span class="live-dot"></span>
        <span>行情每 60 秒自动刷新</span>
        <nav class="page-nav" aria-label="主导航">
          <button :class="{ active: activePage === 'overview' }" @click="activePage = 'overview'">资产总览</button>
          <button :class="{ active: activePage === 'allocation' }" @click="activePage = 'allocation'">资产分配</button>
          <button :class="{ active: activePage === 'index' }" @click="activePage = 'index'">大盘指数</button>
          <button :class="{ active: activePage === 'calculator' }" @click="activePage = 'calculator'">股息计算</button>
          <button :class="{ active: activePage === 'dividend' }" @click="activePage = 'dividend'">股息推荐</button>
        </nav>
        <button class="icon-button" aria-label="设置">⚙</button>
      </div>
    </header>

    <main v-if="activePage === 'dividend'" class="content">
      <section class="hero">
        <div>
          <p class="eyebrow">SMART DIVIDEND PICKS</p>
          <h1>找到适合你的<br /><em>现金流组合</em></h1>
          <p class="hero-copy">输入你的投资偏好，基于股息率、分红稳定性和估值，为你筛选优质标的。</p>
        </div>
        <div class="hero-orbit" aria-hidden="true">
          <span class="orbit-ring ring-one"></span>
          <span class="orbit-ring ring-two"></span>
          <span class="orbit-center">¥<b>8.6%</b><small>组合预期股息率</small></span>
        </div>
      </section>

      <section class="workspace">
        <aside class="controls card">
          <div class="section-heading">
            <div>
              <p class="eyebrow">YOUR PREFERENCES</p>
              <h2>设置筛选条件</h2>
            </div>
            <span class="step-badge">1 / 2</span>
          </div>

          <label class="field-label">可投入金额</label>
          <div class="amount-input">
            <span>¥</span>
            <input v-model.number="amount" type="number" min="1000" step="1000" aria-label="可投入金额" />
          </div>
          <div class="quick-amounts">
            <button v-for="value in [50000, 100000, 300000]" :key="value" :class="{ active: amount === value }" @click="amount = value">
              {{ value / 10000 }}万
            </button>
          </div>

          <label class="field-label">最低股息率（仅显示超过 6%） <output>{{ effectiveMinYield.toFixed(1) }}%</output></label>
          <input v-model.number="minYield" class="range" type="range" min="6" max="8" step="0.5" />
          <div class="range-labels"><span>6%</span><span>8%</span></div>

          <label class="field-label">风险偏好</label>
          <div class="risk-options">
            <button v-for="option in riskOptions" :key="option.value" :class="{ selected: risk === option.value }" @click="risk = option.value">
              <span>{{ option.icon }}</span>
              <span>{{ option.label }}<small>{{ option.description }}</small></span>
              <b v-if="risk === option.value">✓</b>
            </button>
          </div>

          <label class="field-label">关注行业</label>
          <div class="sector-list">
            <button v-for="sector in sectors" :key="sector" :class="{ selected: selectedSector === sector }" @click="selectedSector = sector">
              {{ sector }}
            </button>
          </div>
          <button class="recommend-button" @click="hasSearched = true">生成我的推荐 <span>→</span></button>
          <div class="portfolio-panel">
            <div class="portfolio-title"><span>我的组合</span><b>{{ portfolio.length }}</b></div>
            <input v-model="portfolioName" class="portfolio-name" aria-label="组合名称" placeholder="给组合命名，例如：稳健收息组合" />
            <button class="portfolio-open" :disabled="!portfolio.length" @click="portfolioOpen = true">
              {{ portfolio.length ? '打开组合并重新分配' : '先从推荐中加入股票' }} <span>→</span>
            </button>
          </div>
        </aside>

        <section class="results">
          <div class="results-heading">
            <div>
              <p class="eyebrow">RECOMMENDATIONS <span class="result-count">{{ filteredStocks.length }} 个标的</span></p>
              <h2>{{ hasSearched ? '为你精选的高股息标的' : '股息率超过 6% 的标的' }}</h2>
            </div>
            <div class="results-actions"><button class="refresh-button" :disabled="isRefreshing" @click="refreshDividendQuotes">{{ isRefreshing ? '刷新中…' : '↻ 刷新行情' }}</button><button class="sort-button" @click="sortByYield = !sortByYield">{{ sortByYield ? '按股息率排序' : '按综合评分排序' }} <span>↕</span></button></div>
          </div>

          <div class="summary-row">
            <div class="mini-stat card"><span class="stat-icon green">↗</span><div><small>平均股息率</small><strong>{{ averageYield.toFixed(1) }}%</strong></div></div>
            <div class="mini-stat card"><span class="stat-icon purple">★</span><div><small>建议分配总额</small><strong>¥{{ amount.toLocaleString('zh-CN') }}</strong></div></div>
            <div class="mini-stat card"><span class="stat-icon orange">¥</span><div><small>预计年收入</small><strong>¥{{ estimatedIncome.toLocaleString('zh-CN') }}</strong></div></div>
          </div>
          <div class="formula-card card">
            <div class="formula-title"><span class="formula-symbol">ƒx</span><div><p class="eyebrow">DIVIDEND YIELD FORMULA</p><h3>股息率怎么算？</h3></div></div>
            <div class="formula-expression">股息率 = <strong>每股年度现金分红</strong> ÷ <strong>当前股价</strong> × 100%</div>
            <p><b>{{ marketDataStatus }}</b>　例如：每股年度分红 2.00 元，当前股价 25.00 元，股息率 = 2 ÷ 25 × 100% = <b>8.0%</b>。</p>
            <small>页面中的股息率为年度现金分红与参考股价的估算值；除权除息、分红变化和税费都会影响实际收益。</small>
          </div>

          <div class="stock-list">
            <article v-for="(stock, index) in sortedStocks" :key="stock.code" class="stock-card card">
              <div class="rank">{{ String(index + 1).padStart(2, '0') }}</div>
              <div class="stock-logo" :class="stock.logoClass">{{ stock.logo }}</div>
              <div class="stock-name"><strong>{{ stock.name }}</strong><span>{{ stock.code }} · {{ stock.sector }}</span></div>
              <div class="stock-metric"><small>股息率</small><strong class="yield">{{ stock.yield.toFixed(1) }}%</strong><span class="daily-change" :class="{ down: stock.change < 0 }">{{ stock.change >= 0 ? '↑' : '↓' }} {{ Math.abs(stock.change).toFixed(2) }}%</span></div>
              <div class="stock-metric hide-mobile"><small>连续分红</small><strong>{{ stock.years }} 年</strong></div>
              <div class="score"><small>综合评分</small><strong>{{ stock.score }}<span>/100</span></strong><i><b :style="{ width: stock.score + '%' }"></b></i></div>
              <div class="buy-price"><small>攒股买价</small><strong>¥{{ stock.buyPrice.toFixed(2) }}</strong><span>当前 ¥{{ stock.currentPrice.toFixed(2) }}</span></div>
              <div class="allocation"><small>建议投入</small><strong>¥{{ stock.allocation.toLocaleString('zh-CN') }}</strong><span>{{ stock.weight.toFixed(1) }}%</span></div>
              <button class="add-button" :class="{ added: portfolio.includes(stock.code) }" @click="togglePortfolio(stock.code)">
                {{ portfolio.includes(stock.code) ? '已加入' : '+ 加入组合' }}
              </button>
            </article>
            <div v-if="!sortedStocks.length" class="empty-state card">没有符合条件的标的，试试降低最低股息率或切换行业。</div>
          </div>

          <div class="tip"><span>✦</span><p><strong>攒股买价说明：</strong>参考当前价按“股息率提高 1.5 个百分点”倒推，适合挂单或分批买入，不是实时行情。</p></div>
        </section>
      </section>
    </main>
    <main v-else-if="activePage === 'calculator'" class="content calculator-page">
      <section class="page-title">
        <p class="eyebrow">DIVIDEND CALCULATOR</p>
        <h1>股息率计算器</h1>
        <p>搜索沪深港股票，查看参考行情与分红记录，输入你的买入价测算实际股息率。</p>
      </section>
      <section class="calculator-search card">
        <label class="search-label">搜索股票市场中的代码或名称</label>
        <div class="search-box"><span>⌕</span><input v-model="stockQuery" aria-label="搜索股票市场中的代码或名称" placeholder="例如：600036、招商银行、腾讯、美的集团" /><button v-if="stockQuery" aria-label="清除搜索" @click="stockQuery = ''">×</button></div>
        <div class="market-pills"><span v-for="market in ['全部市场', '沪深', '港股']" :key="market" :class="{ selected: selectedMarket === market }" @click="selectMarket(market)">{{ market }}</span></div>
        <div class="search-results">
          <button v-for="stock in searchedStocks" :key="stock.code" :class="{ selected: selectedStock.code === stock.code }" @click="selectCalculatorStock(stock)">{{ stock.name }} <small>{{ stock.code }} · {{ stock.market }}</small></button>
          <p v-if="!searchedStocks.length" class="no-results">没有匹配股票，请尝试其他代码或名称。</p>
        </div>
      </section>
      <section class="quote-card card">
        <div class="quote-main"><div class="stock-logo" :class="selectedStock.logoClass">{{ selectedStock.logo }}</div><div><h2>{{ selectedStock.name }}</h2><span>{{ selectedStock.code }} · {{ selectedStock.market }} · {{ selectedStock.sector }}</span></div></div>
        <div class="quote-price"><small>当前价格</small><strong>¥{{ selectedStock.price.toFixed(2) }}</strong><b :class="{ down: selectedStock.change < 0 }">{{ selectedStock.change >= 0 ? '↑' : '↓' }} {{ Math.abs(selectedStock.change).toFixed(2) }}%</b></div>
        <div class="trend-line"><span v-for="(point, i) in selectedStock.trend" :key="i" :style="{ height: `${point}%` }"></span></div>
        <div class="quote-actions"><small class="quote-note">{{ marketDataStatus }}<br />{{ lastUpdated ? `更新于 ${lastUpdated}` : '' }}</small><button class="refresh-button" :disabled="isRefreshing" @click="refreshQuote">{{ isRefreshing ? '刷新中…' : '↻ 刷新行情' }}</button></div>
      </section>
      <section class="yield-grid">
        <div class="yield-panel card"><p class="eyebrow">YIELD SNAPSHOT</p><h3>股息率概览</h3><div class="yield-values"><div><small>当前股息率</small><strong>{{ selectedStock.yield.toFixed(2) }}%</strong></div><div><small>预期股息率</small><strong>{{ selectedStock.expectedYield.toFixed(2) }}%</strong></div></div><p class="formula-mini">年度每股分红 ÷ 股价 × 100%</p></div>
        <div class="yield-panel card"><p class="eyebrow">YOUR BUY PRICE</p><h3>按买入价计算</h3><div class="buy-input"><span>¥</span><input v-model.number="buyPrice" type="number" min="0.01" step="0.01" aria-label="买入价格" /></div><div class="calculated-yield"><span>买入价对应股息率</span><strong>{{ calculatedYield.toFixed(2) }}%</strong></div><small class="input-note">使用近一年每股分红 {{ selectedStock.dividend.toFixed(2) }} 元计算</small></div>
      </section>
      <section class="dividend-history card"><div class="history-heading"><div><p class="eyebrow">DIVIDEND HISTORY</p><h2>分红历史</h2></div><span>单位：元</span></div><div class="history-list"><div v-for="item in dividendHistoryDesc" :key="item.year"><span>{{ item.year }}</span><b><i :style="{ width: `${item.value / maxDividend * 100}%` }"></i></b><strong>{{ item.value.toFixed(2) }}</strong></div></div></section>
          <p class="data-disclaimer">股息推荐中的价格、涨跌幅和股息率会通过公开行情接口刷新；分红历史为示例数据，实际投资前请以交易所公告和券商行情为准。</p>
    </main>
    <main v-else-if="activePage === 'index'" class="content index-page">
        <div class="results-heading">
          <div>
            <p class="eyebrow">STEADY INDEX PICKS</p>
            <h2>稳健大盘指数</h2>
          </div>
          <span class="index-caption">盈利分散 · 波动相对更低</span>
        </div>
        <p class="index-intro">通过一篮子优质公司分享市场增长，适合希望降低个股风险、长期定投的投资者。以下按 12 个月分摊年度预算，采用“固定日期买入、上涨分批止盈”的纪律策略。</p>
        <div class="index-grid">
          <article v-for="index in indexRecommendations" :key="index.code" class="index-card card">
            <div class="index-card-top">
              <span class="index-logo" :class="index.logoClass">{{ index.logo }}</span>
              <div><strong>{{ index.name }}</strong><small>{{ index.code }} · {{ index.type }}</small></div>
              <span class="stability-badge">稳定 {{ index.stability }} 分</span>
            </div>
            <div class="index-metrics">
              <div><small>近年盈利表现</small><strong>{{ index.profit }}</strong></div>
              <div><small>参考方式</small><strong>{{ index.method }}</strong></div>
              <div><small>建议分配</small><strong>¥{{ index.allocation.toLocaleString('zh-CN') }}</strong></div>
            </div>
            <div class="plan-grid">
              <div><small>每次定投</small><strong>¥{{ index.installment.toLocaleString('zh-CN') }}</strong><span>每月一次</span></div>
              <div><small>什么时候买</small><strong>{{ index.buyRule }}</strong><span>{{ index.buyHint }}</span></div>
              <div><small>什么时候卖</small><strong>{{ index.sellRule }}</strong><span>{{ index.sellHint }}</span></div>
            </div>
            <div class="index-progress"><span>长期配置建议</span><b><i :style="{ width: index.weight + '%' }"></i></b><em>{{ index.weight.toFixed(0) }}%</em></div>
          </article>
        </div>
    </main>
    <main v-else class="content">
      <section class="page-title">
        <p class="eyebrow">PERSONAL WEALTH PLAN</p>
        <h1>{{ activePage === 'overview' ? '看清你的资产全貌' : '建立适合你的资产配置' }}</h1>
        <p>{{ activePage === 'overview' ? '集中查看总资产、风险结构和可投资资金。' : '将资产分为稳健投资与风险投资，先确定比例，再执行投资计划。' }}</p>
      </section>
      <section class="wealth-layout">
        <div class="card wealth-main">
          <div class="wealth-heading"><div><p class="eyebrow">TOTAL ASSETS</p><h2>我的总资产</h2></div><span class="wealth-icon">¥</span></div>
          <div class="asset-input"><span>¥</span><input v-model.number="totalAssets" type="number" min="0" step="10000" aria-label="总资产" /></div>
          <div class="asset-shortcuts"><button v-for="value in [500000, 1000000, 3000000]" :key="value" :class="{ active: totalAssets === value }" @click="totalAssets = value">¥{{ value / 10000 }}万</button></div>
          <div class="allocation-bars">
            <div class="allocation-line"><span><i class="dot stable"></i>稳健投资</span><strong>¥{{ stableAmount.toLocaleString('zh-CN') }}</strong><b><i :style="{ width: stableRatio + '%' }"></i></b><em>{{ stableRatio }}%</em></div>
            <div class="allocation-line"><span><i class="dot risk"></i>风险投资</span><strong>¥{{ riskAmount.toLocaleString('zh-CN') }}</strong><b><i :style="{ width: riskRatio + '%' }"></i></b><em>{{ riskRatio }}%</em></div>
          </div>
          <div class="allocation-total"><span>已分配资产</span><strong>¥{{ allocatedAmount.toLocaleString('zh-CN') }}</strong><span :class="{ warning: unallocatedAmount > 0 }">{{ unallocatedAmount > 0 ? `剩余 ¥${unallocatedAmount.toLocaleString('zh-CN')} 待安排` : '资产已全部分配' }}</span></div>
        </div>
        <div class="card allocation-form">
          <div class="wealth-heading"><div><p class="eyebrow">RISK BALANCE</p><h2>配置比例</h2></div><span class="step-badge">实时计算</span></div>
          <label class="field-label">稳健投资 <output>{{ stableRatio }}%</output></label>
          <input v-model.number="stableRatio" class="range" type="range" min="0" max="100" step="5" />
          <p class="form-hint">现金、货币基金、债券和大盘指数，优先保证资产稳定性。</p>
          <label class="field-label">风险投资 <output>{{ riskRatio }}%</output></label>
          <input v-model.number="riskRatio" class="range risk-range" type="range" min="0" max="100" step="5" />
          <p class="form-hint">高股息个股、行业基金和成长资产，追求更高长期收益。</p>
          <button class="rebalance-button" @click="applyBalancedRatio">恢复平衡配置 <span>↻</span></button>
        </div>
      </section>
      <section class="asset-guides">
        <article class="card guide-card"><span class="guide-number">01</span><div><h3>稳健投资</h3><p>建议作为家庭应急金和长期底仓，目标是降低组合波动，避免在不合适的时间被迫卖出。</p><strong>适合：大盘指数 · 固收 · 现金</strong></div></article>
        <article class="card guide-card"><span class="guide-number risk-number">02</span><div><h3>风险投资</h3><p>用长期不用的资金投资高股息股票和成长资产，设置止损或止盈规则，避免过度集中。</p><strong>适合：高股息股 · 行业基金 · 成长资产</strong></div></article>
      </section>
    </main>
    <footer>股息指南仅供信息参考，不构成任何投资建议。投资有风险，入市需谨慎。</footer>
    <div v-if="portfolioOpen" class="modal-backdrop" @click.self="portfolioOpen = false">
      <section class="portfolio-modal card" role="dialog" aria-modal="true" aria-label="投资组合详情">
        <div class="modal-heading">
          <div><p class="eyebrow">PORTFOLIO DETAIL</p><h2>{{ portfolioName || '我的收息组合' }}</h2><span>{{ portfolioRecommendations.length }} 只股票 · 按综合评分重新分配</span></div>
          <button class="modal-close" aria-label="关闭组合详情" @click="portfolioOpen = false">×</button>
        </div>
        <div class="portfolio-summary"><div><small>组合投入</small><strong>¥{{ amount.toLocaleString('zh-CN') }}</strong></div><div><small>组合股息率</small><strong>{{ portfolioYield.toFixed(1) }}%</strong></div><div><small>预计年收入</small><strong>¥{{ portfolioIncome.toLocaleString('zh-CN') }}</strong></div></div>
        <div class="portfolio-items">
          <div v-for="stock in portfolioRecommendations" :key="stock.code" class="portfolio-item">
            <span class="stock-logo" :class="stock.logoClass">{{ stock.logo }}</span><div><strong>{{ stock.name }}</strong><small>{{ stock.code }} · 评分 {{ stock.score }}/100</small></div><div class="portfolio-item-number"><b>¥{{ stock.allocation.toLocaleString('zh-CN') }}</b><small>{{ stock.weight.toFixed(1) }}%</small></div>
            <button class="remove-button" @click="togglePortfolio(stock.code)">移除</button>
          </div>
        </div>
        <p class="modal-note">组合金额按照综合评分占比重新计算；建议分批买入，以上仅为模拟参考。</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'

type Risk = '稳健' | '平衡' | '进取'
type Stock = { code: string; name: string; sector: string; yield: number; years: number; score: number; currentPrice: number; change: number; logo: string; logoClass: string }
type CalculatorStock = { code: string; name: string; market: string; sector: string; price: number; change: number; yield: number; expectedYield: number; dividend: number; trend: number[]; history: { year: number; value: number }[]; logo: string; logoClass: string }
type RecommendedStock = Stock & { allocation: number; weight: number; buyPrice: number }
type IndexFund = { code: string; name: string; type: string; stability: number; profit: string; method: string; buyRule: string; buyHint: string; sellRule: string; sellHint: string; logo: string; logoClass: string }

const amount = ref(100000)
const activePage = ref<'overview' | 'allocation' | 'index' | 'calculator' | 'dividend'>('overview')
const totalAssets = ref(1000000)
const stableRatio = ref(60)
const minYield = ref(6)
const risk = ref<Risk>('平衡')
const selectedSector = ref('全部行业')
const sortByYield = ref(false)
const hasSearched = ref(false)
const portfolio = ref<string[]>([])
const portfolioName = ref('我的高股息组合')
const portfolioOpen = ref(false)
const indexFunds: IndexFund[] = [
  { code: '510300', name: '沪深300ETF', type: 'A股核心宽基', stability: 92, profit: '盈利基础扎实', method: '分批定投', buyRule: '每月固定日', buyHint: '回撤 10% 可加倍', sellRule: '分批止盈', sellHint: '盈利 20% 卖 1/3', logo: '300', logoClass: 'index-blue' },
  { code: '510500', name: '中证500ETF', type: '中盘成长宽基', stability: 84, profit: '行业分散度高', method: '回撤加仓', buyRule: '每月固定日', buyHint: '回撤 15% 可加倍', sellRule: '分批止盈', sellHint: '盈利 25% 卖 1/3', logo: '500', logoClass: 'index-purple' },
  { code: '510050', name: '上证50ETF', type: '大盘蓝筹宽基', stability: 90, profit: '龙头盈利稳定', method: '长期定投', buyRule: '每月固定日', buyHint: '回撤 10% 可加倍', sellRule: '分批止盈', sellHint: '盈利 20% 卖 1/3', logo: '50', logoClass: 'index-green' },
]
const calculatorStocks: CalculatorStock[] = [
  { code: '600036', name: '招商银行', market: '沪深', sector: '银行金融', price: 36.4, change: 1.24, yield: 5.49, expectedYield: 5.82, dividend: 2, trend: [42, 55, 48, 68, 62, 77, 70, 86], history: [{ year: 2021, value: 1.253 }, { year: 2022, value: 1.522 }, { year: 2023, value: 1.738 }, { year: 2024, value: 1.972 }, { year: 2025, value: 2 }], logo: '招', logoClass: 'red' },
  { code: '601088', name: '中国神华', market: '沪深', sector: '能源资源', price: 35.2, change: -0.68, yield: 8.41, expectedYield: 8.75, dividend: 2.96, trend: [80, 72, 78, 60, 64, 53, 58, 45], history: [{ year: 2021, value: 2.54 }, { year: 2022, value: 2.55 }, { year: 2023, value: 2.26 }, { year: 2024, value: 2.26 }, { year: 2025, value: 2.96 }], logo: '神', logoClass: 'blue' },
  { code: '600028', name: '中国石化', market: '沪深', sector: '能源资源', price: 6.4, change: 0.32, yield: 6.72, expectedYield: 6.95, dividend: 0.43, trend: [48, 52, 46, 60, 58, 64, 62, 70], history: [{ year: 2021, value: 0.31 }, { year: 2022, value: 0.345 }, { year: 2023, value: 0.345 }, { year: 2024, value: 0.36 }, { year: 2025, value: 0.43 }], logo: '石', logoClass: 'orange' },
  { code: '000333', name: '美的集团', market: '沪深', sector: '消费家电', price: 68.2, change: 0.86, yield: 4.25, expectedYield: 4.58, dividend: 2.9, trend: [45, 52, 49, 58, 63, 60, 72, 78], history: [{ year: 2021, value: 1.6 }, { year: 2022, value: 1.7 }, { year: 2023, value: 2.2 }, { year: 2024, value: 2.72 }, { year: 2025, value: 2.9 }], logo: '美', logoClass: 'red' },
  { code: '0700', name: '腾讯控股', market: '港股', sector: '互联网', price: 512.5, change: 2.18, yield: 1.12, expectedYield: 1.28, dividend: 5.74, trend: [35, 47, 43, 58, 52, 70, 65, 82], history: [{ year: 2021, value: 1.6 }, { year: 2022, value: 1.6 }, { year: 2023, value: 2.4 }, { year: 2024, value: 4.2 }, { year: 2025, value: 5.74 }], logo: '腾', logoClass: 'blue' },
  { code: '0941', name: '中国移动', market: '港股', sector: '电信通信', price: 72.8, change: -0.45, yield: 6.35, expectedYield: 6.58, dividend: 4.62, trend: [72, 68, 64, 59, 61, 55, 50, 48], history: [{ year: 2021, value: 3.868 }, { year: 2022, value: 4.414 }, { year: 2023, value: 4.83 }, { year: 2024, value: 4.632 }, { year: 2025, value: 4.62 }], logo: '移', logoClass: 'purple' },
]
const stockQuery = ref('')
const selectedMarket = ref('全部市场')
const selectedStock = ref(calculatorStocks[0])
const buyPrice = ref(30)
const marketDataStatus = ref('正在连接行情…')
const lastUpdated = ref('')
const isRefreshing = ref(false)
let refreshTimer: ReturnType<typeof setInterval> | undefined
const sectors = ['全部行业', '银行金融', '公用事业', '能源资源', '消费零售', '电信通信']
const riskOptions: { value: Risk; label: string; description: string; icon: string }[] = [
  { value: '稳健', label: '稳健型', description: '优先稳定分红', icon: '◒' },
  { value: '平衡', label: '平衡型', description: '收益与稳定兼顾', icon: '◑' },
  { value: '进取', label: '进取型', description: '追求更高现金流', icon: '◕' },
]
const stocks = reactive<Stock[]>([
  { code: '600036', name: '招商银行', sector: '银行金融', yield: 5.8, years: 12, score: 93, currentPrice: 36.4, change: 1.24, logo: '招', logoClass: 'red' },
  { code: '601088', name: '中国神华', sector: '能源资源', yield: 8.4, years: 10, score: 91, currentPrice: 35.2, change: -0.68, logo: '神', logoClass: 'blue' },
  { code: '600900', name: '长江电力', sector: '公用事业', yield: 3.9, years: 18, score: 89, currentPrice: 28.8, change: 0.45, logo: '电', logoClass: 'green' },
  { code: '601398', name: '工商银行', sector: '银行金融', yield: 6.2, years: 14, score: 88, currentPrice: 7.3, change: -0.22, logo: '工', logoClass: 'red' },
  { code: '600028', name: '中国石化', sector: '能源资源', yield: 6.7, years: 15, score: 84, currentPrice: 6.4, change: 0.32, logo: '石', logoClass: 'orange' },
  { code: '600941', name: '中国移动', sector: '电信通信', yield: 5.1, years: 8, score: 82, currentPrice: 104.5, change: -0.45, logo: '移', logoClass: 'purple' },
  { code: '600938', name: '中国海油', sector: '能源资源', yield: 9.1, years: 7, score: 90, currentPrice: 28.6, change: 0.72, logo: '海', logoClass: 'blue' },
  { code: '601225', name: '陕西煤业', sector: '能源资源', yield: 7.6, years: 9, score: 87, currentPrice: 25.8, change: -0.18, logo: '煤', logoClass: 'orange' },
  { code: '601939', name: '建设银行', sector: '银行金融', yield: 6.5, years: 15, score: 86, currentPrice: 8.2, change: 0.16, logo: '建', logoClass: 'red' },
  { code: '601288', name: '农业银行', sector: '银行金融', yield: 6.8, years: 13, score: 85, currentPrice: 4.8, change: 0.12, logo: '农', logoClass: 'red' },
  { code: '601728', name: '中国电信', sector: '电信通信', yield: 6.4, years: 6, score: 80, currentPrice: 6.1, change: -0.35, logo: '信', logoClass: 'purple' },
  { code: '601328', name: '交通银行', sector: '银行金融', yield: 7.0, years: 12, score: 81, currentPrice: 7.1, change: 0.26, logo: '交', logoClass: 'green' },
])

const effectiveMinYield = computed(() => Math.max(6, minYield.value))
const filteredStocks = computed(() => stocks.filter((stock) => stock.yield > effectiveMinYield.value && (selectedSector.value === '全部行业' || stock.sector === selectedSector.value)))
const recommendedStocks = computed<RecommendedStock[]>(() => {
  const totalScore = filteredStocks.value.reduce((sum, stock) => sum + stock.score, 0)
  return filteredStocks.value.map((stock) => {
    const weight = totalScore ? (stock.score / totalScore) * 100 : 0
    const buyPrice = stock.currentPrice * stock.yield / (stock.yield + 1.5)
    return { ...stock, weight, allocation: Math.round(amount.value * weight / 100), buyPrice }
  })
})
const sortedStocks = computed(() => [...recommendedStocks.value].sort((a, b) => sortByYield.value ? b.yield - a.yield : b.score - a.score))
const portfolioStocks = computed(() => stocks.filter((stock) => portfolio.value.includes(stock.code)))
const portfolioRecommendations = computed<RecommendedStock[]>(() => {
  const totalScore = portfolioStocks.value.reduce((sum, stock) => sum + stock.score, 0)
  return portfolioStocks.value.map((stock) => {
    const weight = totalScore ? (stock.score / totalScore) * 100 : 0
    const buyPrice = stock.currentPrice * stock.yield / (stock.yield + 1.5)
    return { ...stock, weight, allocation: Math.round(amount.value * weight / 100), buyPrice }
  })
})
const portfolioYield = computed(() => portfolioRecommendations.value.length ? portfolioRecommendations.value.reduce((sum, stock) => sum + stock.yield * stock.weight / 100, 0) : 0)
const portfolioIncome = computed(() => Math.round(portfolioRecommendations.value.reduce((sum, stock) => sum + stock.allocation * stock.yield / 100, 0)))
const riskRatio = computed({
  get: () => 100 - stableRatio.value,
  set: (value: number) => { stableRatio.value = Math.max(0, Math.min(100, 100 - value)) },
})
const stableAmount = computed(() => Math.round(totalAssets.value * stableRatio.value / 100))
const riskAmount = computed(() => Math.round(totalAssets.value * riskRatio.value / 100))
const allocatedAmount = computed(() => stableAmount.value + riskAmount.value)
const unallocatedAmount = computed(() => Math.max(0, totalAssets.value - allocatedAmount.value))
function applyBalancedRatio() {
  stableRatio.value = 60
}
const indexRecommendations = computed(() => {
  const totalStability = indexFunds.reduce((sum, index) => sum + index.stability, 0)
  return indexFunds.map((index) => {
    const weight = index.stability / totalStability * 100
    const allocation = Math.round(amount.value * weight / 100)
    return { ...index, weight, allocation, installment: Math.max(100, Math.round(allocation / 12 / 100) * 100) }
  })
})
const searchedStocks = computed(() => calculatorStocks.filter((stock) => (selectedMarket.value === '全部市场' || stock.market === selectedMarket.value) && (!stockQuery.value || `${stock.code}${stock.name}`.toLowerCase().includes(stockQuery.value.trim().toLowerCase()))))
const calculatedYield = computed(() => buyPrice.value > 0 ? selectedStock.value.dividend / buyPrice.value * 100 : 0)
const maxDividend = computed(() => Math.max(...selectedStock.value.history.map((item) => item.value)))
const dividendHistoryDesc = computed(() => [...selectedStock.value.history].sort((a, b) => b.year - a.year))
function selectCalculatorStock(stock: CalculatorStock) {
  selectedStock.value = stock
  buyPrice.value = stock.price
  void refreshQuote()
}
function selectMarket(market: string) {
  selectedMarket.value = market
  stockQuery.value = ''
  const firstMatch = calculatorStocks.find((stock) => market === '全部市场' || stock.market === market)
  if (firstMatch) {
    selectedStock.value = firstMatch
    buyPrice.value = firstMatch.price
    void refreshQuote()
  }
}
async function refreshQuote() {
  if (isRefreshing.value) return
  isRefreshing.value = true
  marketDataStatus.value = '正在更新实时行情…'
  const marketCode = selectedStock.value.market === '港股' ? `116.${selectedStock.value.code.padStart(5, '0')}` : `1.${selectedStock.value.code}`
  try {
    const response = await fetch(`https://push2.eastmoney.com/api/qt/stock/get?secid=${marketCode}&fields=f57,f58,f43,f169,f170,f86`)
    if (!response.ok) throw new Error(`行情接口返回 ${response.status}`)
    const payload = await response.json()
    const quote = payload?.data
    if (!quote || typeof quote.f43 !== 'number') throw new Error('行情接口未返回有效价格')
    const price = quote.f43 / 100
    const change = typeof quote.f170 === 'number' ? quote.f170 / 100 : selectedStock.value.change
    selectedStock.value = { ...selectedStock.value, price, change, trend: [...selectedStock.value.trend.slice(1), Math.max(20, Math.min(95, 50 + change * 12))] }
    buyPrice.value = price
    lastUpdated.value = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    marketDataStatus.value = '实时行情已更新'
  } catch (error) {
    marketDataStatus.value = error instanceof Error ? `行情更新失败：${error.message}` : '行情更新失败，请稍后重试'
  } finally {
    isRefreshing.value = false
  }
}
async function refreshDividendQuotes() {
  if (isRefreshing.value) return
  isRefreshing.value = true
  marketDataStatus.value = '正在更新股息推荐行情…'
  try {
    await Promise.all(stocks.map(async (stock) => {
      const response = await fetch(`https://push2.eastmoney.com/api/qt/stock/get?secid=1.${stock.code}&fields=f43,f170`)
      if (!response.ok) throw new Error(`行情接口返回 ${response.status}`)
      const payload = await response.json()
      const quote = payload?.data
      if (quote && typeof quote.f43 === 'number') {
        const annualDividend = stock.currentPrice * stock.yield / 100
        stock.currentPrice = quote.f43 / 100
        stock.yield = annualDividend / stock.currentPrice * 100
        stock.change = typeof quote.f170 === 'number' ? quote.f170 / 100 : stock.change
      }
    }))
    lastUpdated.value = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    marketDataStatus.value = '股息推荐行情已更新'
  } catch (error) {
    marketDataStatus.value = error instanceof Error ? `行情更新失败：${error.message}` : '行情更新失败，请稍后重试'
  } finally {
    isRefreshing.value = false
  }
}
onMounted(() => {
  refreshTimer = setInterval(() => {
    if (activePage.value === 'calculator') void refreshQuote()
    if (activePage.value === 'dividend') void refreshDividendQuotes()
  }, 60000)
  if (activePage.value === 'calculator') void refreshQuote()
  if (activePage.value === 'dividend') void refreshDividendQuotes()
})
watch(activePage, (page) => {
  if (page === 'calculator') void refreshQuote()
  if (page === 'dividend') void refreshDividendQuotes()
})
onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})
const averageYield = computed(() => filteredStocks.value.length ? filteredStocks.value.reduce((sum, stock) => sum + stock.yield, 0) / filteredStocks.value.length : 0)
const averageYears = computed(() => filteredStocks.value.length ? Math.round(filteredStocks.value.reduce((sum, stock) => sum + stock.years, 0) / filteredStocks.value.length) : 0)
const estimatedIncome = computed(() => Math.round(recommendedStocks.value.reduce((sum, stock) => sum + stock.allocation * stock.yield / 100, 0)))
function togglePortfolio(code: string) {
  portfolio.value = portfolio.value.includes(code) ? portfolio.value.filter((item) => item !== code) : [...portfolio.value, code]
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;600;700;800&display=swap');
:global(*) { box-sizing: border-box; }
:global(body) { margin: 0; background: #f6f8f7; color: #17221f; font-family: 'DM Sans', 'Noto Sans SC', sans-serif; }
button, input { font: inherit; }
button { cursor: pointer; }
.app-shell { min-height: 100vh; }
.topbar { height: 72px; padding: 0 max(28px, calc((100% - 1180px) / 2)); display: flex; align-items: center; justify-content: space-between; background: #fff; border-bottom: 1px solid #e8eeeb; }
.brand, .topbar-meta, .brand div { display: flex; align-items: center; }
.brand { gap: 11px; }.brand-mark { width: 31px; height: 31px; display: grid; place-items: center; border-radius: 9px; color: white; background: #0f8a63; font-size: 20px; font-weight: 700; }
.brand strong { display: block; font-size: 17px; letter-spacing: -.3px; }.brand span:last-child { display: block; color: #8a9892; font-size: 9px; letter-spacing: 1.5px; text-transform: uppercase; }
.topbar-meta { gap: 10px; color: #83918b; font-size: 12px; }.live-dot { width: 7px; height: 7px; border-radius: 50%; background: #39b77e; box-shadow: 0 0 0 4px #e1f5ea; }.icon-button { margin-left: 18px; border: 0; background: transparent; color: #6c7a74; font-size: 17px; }
.content { max-width: 1180px; margin: auto; padding: 62px 28px 40px; }.hero { min-height: 180px; display: flex; justify-content: space-between; align-items: center; }.eyebrow { margin: 0 0 10px; color: #128962; font-size: 10px; font-weight: 700; letter-spacing: 1.8px; }.hero h1 { margin: 0; font-size: clamp(35px, 5vw, 53px); line-height: 1.12; letter-spacing: -2.5px; }.hero h1 em { color: #118862; font-style: normal; }.hero-copy { max-width: 440px; margin: 17px 0 0; color: #71807a; font-size: 14px; line-height: 1.8; }
.hero-orbit { width: 195px; height: 150px; position: relative; margin-right: 70px; }.orbit-ring { position: absolute; border: 1px solid #d0e9dd; border-radius: 50%; transform: rotate(-25deg); }.ring-one { width: 195px; height: 78px; top: 36px; left: 0; }.ring-two { width: 140px; height: 140px; top: 4px; left: 26px; border-color: #e3f1ea; transform: rotate(42deg); }.orbit-center { position: absolute; top: 40px; left: 60px; width: 78px; height: 70px; display: grid; place-items: center; align-content: center; border-radius: 50%; color: #0e8b61; background: #e8f7f0; font-size: 16px; }.orbit-center b { font-size: 17px; }.orbit-center small { color: #718c80; font-size: 8px; white-space: nowrap; }
.workspace { display: grid; grid-template-columns: 295px 1fr; gap: 42px; margin-top: 36px; }.card { background: #fff; border: 1px solid #e6eeea; border-radius: 12px; box-shadow: 0 5px 18px #17372a08; }.controls { padding: 24px 22px; }.section-heading, .results-heading { display: flex; align-items: flex-start; justify-content: space-between; }.section-heading h2, .results-heading h2 { margin: 0; font-size: 21px; letter-spacing: -.6px; }.step-badge { padding: 5px 8px; border-radius: 5px; background: #e8f5ef; color: #178760; font-size: 10px; }
.field-label { display: flex; justify-content: space-between; margin: 27px 0 9px; color: #46564f; font-size: 12px; font-weight: 600; }.field-label output { color: #108861; font-weight: 700; }.amount-input { display: flex; align-items: center; padding: 10px 13px; border: 1px solid #dce6e1; border-radius: 7px; color: #98a69f; }.amount-input input { width: 100%; border: 0; outline: 0; color: #1c2b25; font-size: 18px; font-weight: 700; }.quick-amounts { display: flex; gap: 6px; margin-top: 8px; }.quick-amounts button, .sector-list button { padding: 5px 10px; border: 1px solid #e0e8e4; border-radius: 5px; color: #718078; background: #fff; font-size: 11px; }.quick-amounts button.active, .sector-list button.selected { border-color: #a6dbc3; color: #087c56; background: #ebf8f1; }.range { width: 100%; accent-color: #0d9869; }.range-labels { display: flex; justify-content: space-between; color: #a1ada7; font-size: 10px; }.risk-options { display: grid; gap: 7px; }.risk-options button { display: flex; align-items: center; gap: 10px; padding: 10px; border: 1px solid #e3ebe7; border-radius: 7px; color: #596a62; background: #fff; text-align: left; font-size: 12px; }.risk-options button > span:first-child { color: #1a9c70; font-size: 17px; }.risk-options button small { display: block; margin-top: 2px; color: #a0aaa5; font-size: 10px; }.risk-options button b { margin-left: auto; color: #0c9567; }.risk-options button.selected { border-color: #8ed1b3; background: #f1fbf6; }.sector-list { display: flex; flex-wrap: wrap; gap: 6px; }.recommend-button { width: 100%; margin-top: 26px; padding: 12px; border: 0; border-radius: 7px; color: white; background: #108c63; font-size: 13px; font-weight: 700; box-shadow: 0 4px 10px #108c6330; }.recommend-button span { float: right; font-size: 17px; line-height: 13px; }
.results-heading .eyebrow { display: flex; gap: 10px; align-items: center; }.result-count { padding: 3px 7px; border-radius: 4px; color: #72827a; background: #eaf0ed; font-size: 9px; letter-spacing: 0; }.results-actions { display: flex; gap: 8px; align-items: center; }.sort-button { padding: 7px 10px; border: 1px solid #dce6e1; border-radius: 5px; color: #687870; background: #fff; font-size: 11px; }.sort-button span { margin-left: 5px; color: #0f9769; font-size: 15px; }
.summary-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 20px 0 18px; }.mini-stat { display: flex; align-items: center; gap: 10px; padding: 13px 15px; }.stat-icon { width: 30px; height: 30px; display: grid; place-items: center; border-radius: 7px; font-weight: 700; }.stat-icon.green { color: #129b6b; background: #e7f8ef; }.stat-icon.purple { color: #8062d2; background: #f0ebfc; }.stat-icon.orange { color: #d88c39; background: #fff2df; }.mini-stat small, .stock-metric small, .score small { display: block; color: #8b9892; font-size: 10px; }.mini-stat strong { display: block; margin-top: 3px; font-size: 17px; }
.formula-card { margin-bottom: 18px; padding: 17px 19px; background: linear-gradient(105deg, #f2fbf6, #fff); }.formula-title { display: flex; align-items: center; gap: 10px; }.formula-title .eyebrow { margin-bottom: 4px; }.formula-title h3 { margin: 0; font-size: 15px; }.formula-symbol { width: 31px; height: 31px; display: grid; place-items: center; border-radius: 7px; color: #118961; background: #dff3e8; font-size: 12px; font-weight: 700; }.formula-expression { margin: 14px 0 9px; padding: 10px 12px; border-left: 3px solid #43ae7e; border-radius: 4px; color: #38594b; background: #e8f7ef; font-size: 14px; }.formula-expression strong { color: #087b55; }.formula-card p { margin: 0; color: #66776e; font-size: 11px; line-height: 1.7; }.formula-card p b { color: #118961; }.formula-card > small { display: block; margin-top: 8px; color: #9aa7a0; font-size: 9px; line-height: 1.5; }
.stock-list { display: grid; gap: 9px; }.stock-card { min-height: 72px; display: grid; grid-template-columns: 25px 34px 1fr 72px 78px 86px 108px 100px 80px; gap: 12px; align-items: center; padding: 12px 14px; }.rank { color: #aab5af; font-size: 11px; }.stock-logo { width: 32px; height: 32px; display: grid; place-items: center; border-radius: 8px; color: #fff; font-weight: 700; }.stock-logo.red { background: #df665b; }.stock-logo.blue { background: #4688bb; }.stock-logo.green { background: #4fa87b; }.stock-logo.orange { background: #e39a44; }.stock-logo.purple { background: #8369bf; }.stock-name strong { display: block; font-size: 13px; }.stock-name span { display: block; margin-top: 4px; color: #8a9891; font-size: 10px; }.stock-metric strong { display: block; margin-top: 4px; font-size: 13px; }.stock-metric .yield { color: #10976a; }.daily-change { display: block; margin-top: 3px; color: #138d64; font-size: 9px; }.daily-change.down { color: #c96c5c; }.score strong { display: block; margin-top: 3px; font-size: 13px; }.score strong span { color: #a0aaa5; font-size: 9px; font-weight: 400; }.score i { display: block; height: 3px; margin-top: 5px; border-radius: 2px; background: #e3eee8; }.score i b { display: block; height: 100%; border-radius: inherit; background: #49bd8b; }.buy-price small, .buy-price span, .allocation small, .allocation span { display: block; color: #8b9892; font-size: 10px; }.buy-price strong { display: block; margin-top: 4px; color: #b56c22; font-size: 13px; }.buy-price span { margin-top: 2px; }.allocation strong { display: block; margin-top: 4px; color: #126f51; font-size: 13px; }.allocation span { margin-top: 2px; color: #1a9c70; }.add-button { padding: 6px 7px; border: 1px solid #b9e1cf; border-radius: 5px; color: #10865f; background: #f1fbf6; font-size: 10px; }.add-button.added { color: #fff; background: #0d9668; }.empty-state { padding: 30px; color: #77867e; text-align: center; font-size: 13px; }.tip { display: flex; gap: 9px; align-items: center; margin-top: 18px; color: #829089; font-size: 11px; }.tip span { color: #e3a646; font-size: 18px; }.tip p { margin: 0; }.tip strong { color: #56675f; }footer { padding: 24px; color: #a1aca7; text-align: center; font-size: 10px; }
.portfolio-panel { margin-top: 22px; padding-top: 18px; border-top: 1px solid #e6eeea; }.portfolio-title { display: flex; justify-content: space-between; color: #43544c; font-size: 12px; font-weight: 700; }.portfolio-title b { min-width: 20px; padding: 2px 5px; border-radius: 10px; color: #118960; background: #e8f7ef; text-align: center; font-size: 10px; }.portfolio-name { width: 100%; margin-top: 10px; padding: 9px 10px; border: 1px solid #dce6e1; border-radius: 6px; outline: 0; color: #31423a; font-size: 11px; }.portfolio-name:focus { border-color: #78caa5; }.portfolio-open { width: 100%; margin-top: 8px; padding: 9px; border: 1px solid #b9e1cf; border-radius: 6px; color: #11865f; background: #f1fbf6; font-size: 11px; }.portfolio-open:disabled { cursor: not-allowed; opacity: .55; }.portfolio-open span { float: right; font-size: 15px; line-height: 11px; }.modal-backdrop { position: fixed; inset: 0; z-index: 10; display: grid; place-items: center; padding: 20px; background: #102c2188; }.portfolio-modal { width: min(560px, 100%); max-height: 90vh; overflow: auto; padding: 25px; }.modal-heading { display: flex; justify-content: space-between; }.modal-heading h2 { margin: 0 0 5px; font-size: 24px; }.modal-heading > div > span { color: #87958e; font-size: 11px; }.modal-close { width: 28px; height: 28px; border: 0; border-radius: 50%; color: #718078; background: #edf3ef; font-size: 22px; line-height: 20px; }.portfolio-summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 22px 0 15px; padding: 14px; border-radius: 8px; background: #f1f8f4; }.portfolio-summary small, .portfolio-summary strong { display: block; }.portfolio-summary small { color: #809189; font-size: 10px; }.portfolio-summary strong { margin-top: 4px; color: #117d59; font-size: 17px; }.portfolio-items { display: grid; gap: 8px; }.portfolio-item { display: grid; grid-template-columns: 32px 1fr auto auto; gap: 10px; align-items: center; padding: 10px; border: 1px solid #e6eeea; border-radius: 8px; }.portfolio-item .stock-logo { width: 30px; height: 30px; font-size: 12px; }.portfolio-item strong, .portfolio-item small { display: block; }.portfolio-item strong { font-size: 12px; }.portfolio-item small { margin-top: 3px; color: #8a9892; font-size: 10px; }.portfolio-item-number { text-align: right; }.portfolio-item-number b { color: #126f51; font-size: 12px; }.remove-button { padding: 5px 7px; border: 1px solid #f0d1cb; border-radius: 5px; color: #bf6759; background: #fff8f7; font-size: 10px; }.modal-note { margin: 16px 0 0; color: #98a49e; font-size: 10px; line-height: 1.6; }
.page-nav { display: flex; gap: 4px; margin-left: 10px; }.page-nav button { padding: 7px 9px; border: 0; border-radius: 5px; color: #76857d; background: transparent; font-size: 11px; }.page-nav button.active { color: #087c56; background: #eaf7f0; font-weight: 700; }.page-title { margin-bottom: 32px; }.page-title h1 { margin: 0; font-size: clamp(32px, 5vw, 48px); letter-spacing: -2px; }.page-title > p:last-child { margin-top: 14px; color: #7b8982; font-size: 14px; }.wealth-layout { display: grid; grid-template-columns: 1.15fr .85fr; gap: 18px; }.wealth-main, .allocation-form { padding: 25px; }.wealth-heading { display: flex; justify-content: space-between; align-items: flex-start; }.wealth-heading h2 { margin: 0; font-size: 20px; }.wealth-icon { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 8px; color: #128962; background: #e8f7ef; font-weight: 700; }.asset-input { display: flex; align-items: center; gap: 8px; margin-top: 28px; padding-bottom: 12px; border-bottom: 2px solid #cdebdc; color: #129067; font-size: 18px; }.asset-input input { width: 100%; border: 0; outline: 0; color: #17221f; font-size: 32px; font-weight: 700; }.asset-shortcuts { display: flex; gap: 8px; margin-top: 10px; }.asset-shortcuts button { padding: 5px 9px; border: 1px solid #dce8e2; border-radius: 5px; color: #76857d; background: #fff; font-size: 10px; }.asset-shortcuts button.active { border-color: #9ad7ba; color: #087c56; background: #edf9f3; }.allocation-bars { display: grid; gap: 20px; margin-top: 34px; }.allocation-line { display: grid; grid-template-columns: 1fr auto 42px; gap: 10px; align-items: center; color: #5f7067; font-size: 12px; }.allocation-line > b { grid-column: 1 / span 2; height: 7px; border-radius: 4px; background: #e8efeb; }.allocation-line > b i { display: block; height: 100%; border-radius: inherit; background: #54b989; }.allocation-line:last-child > b i { background: #e6a85c; }.allocation-line em { grid-column: 3; grid-row: 2; color: #63756b; font-size: 11px; font-style: normal; }.dot { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 50%; }.dot.stable { background: #53b889; }.dot.risk { background: #e6a85c; }.allocation-total { display: flex; align-items: center; gap: 10px; margin-top: 27px; padding-top: 15px; border-top: 1px solid #e9efec; color: #829089; font-size: 11px; }.allocation-total strong { color: #315248; font-size: 15px; }.allocation-total span:last-child { margin-left: auto; color: #76a08d; font-size: 10px; }.allocation-total .warning { color: #c7863b; }.form-hint { margin: 8px 0 22px; color: #91a099; font-size: 10px; line-height: 1.6; }.risk-range { accent-color: #e6a85c; }.rebalance-button { width: 100%; margin-top: 8px; padding: 10px; border: 1px solid #cbe5d8; border-radius: 6px; color: #15845f; background: #f3fbf7; font-size: 11px; }.rebalance-button span { float: right; font-size: 16px; }.asset-guides { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 18px; }.guide-card { display: flex; gap: 16px; padding: 22px; }.guide-number { color: #58ae86; font-size: 24px; font-weight: 700; }.risk-number { color: #dfa359; }.guide-card h3 { margin: 0; font-size: 16px; }.guide-card p { margin: 9px 0; color: #7e8c85; font-size: 11px; line-height: 1.7; }.guide-card strong { color: #578472; font-size: 10px; }
.index-section { margin-top: 52px; }.index-caption { margin-top: 3px; padding: 6px 9px; border-radius: 5px; color: #6d8c7d; background: #eaf5ef; font-size: 10px; }.index-intro { margin: 10px 0 18px; color: #7b8982; font-size: 12px; }.index-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }.index-card { padding: 17px; }.index-card-top { display: flex; align-items: center; gap: 10px; }.index-card-top strong, .index-card-top small { display: block; }.index-card-top strong { font-size: 13px; }.index-card-top small { margin-top: 4px; color: #8b9892; font-size: 10px; }.index-logo { width: 38px; height: 38px; display: grid; place-items: center; border-radius: 9px; color: white; font-size: 10px; font-weight: 700; }.index-blue { background: #4b83c4; }.index-purple { background: #8068bb; }.index-green { background: #48a278; }.stability-badge { margin-left: auto; padding: 4px 6px; border-radius: 4px; color: #13855f; background: #eff9f3; font-size: 9px; white-space: nowrap; }.index-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 19px; }.index-metrics small { display: block; color: #8c9992; font-size: 10px; }.index-metrics strong { display: block; margin-top: 5px; color: #315248; font-size: 12px; }.index-metrics div:last-child { grid-column: span 2; padding-top: 10px; border-top: 1px solid #edf1ef; }.index-metrics div:last-child strong { color: #137d59; font-size: 16px; }.index-progress { display: flex; align-items: center; gap: 8px; margin-top: 15px; color: #8c9992; font-size: 9px; }.index-progress b { flex: 1; height: 4px; border-radius: 3px; background: #e5eee9; }.index-progress i { display: block; height: 100%; border-radius: inherit; background: #58b98b; }.index-progress em { color: #178963; font-style: normal; font-weight: 700; }
.calculator-search { margin-bottom: 14px; }.search-label { display: block; margin-bottom: 9px; color: #506158; font-size: 12px; font-weight: 600; }.search-box { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border: 1px solid #dce6e1; border-radius: 7px; color: #8d9b94; }.search-box input { flex: 1; border: 0; outline: 0; color: #263a31; font-size: 13px; }.search-box button { border: 0; color: #829089; background: transparent; font-size: 18px; }.market-pills { display: flex; gap: 7px; margin-top: 12px; }.market-pills span { padding: 5px 12px; border-radius: 5px; color: #718078; background: #f0f5f2; font-size: 11px; cursor: pointer; }.market-pills span.selected { color: white; background: #108c63; }.search-results { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 11px; }.search-results button { padding: 7px 10px; border: 1px solid #e0e9e4; border-radius: 6px; color: #53665c; background: #fff; font-size: 11px; }.search-results button.selected { border-color: #8bcfb0; color: #0d8058; background: #effaf4; }.search-results small { margin-left: 5px; color: #9aa6a0; }.no-results { margin: 4px 0; color: #a17d58; font-size: 11px; }.quote-card { display: flex; align-items: center; gap: 18px; padding: 19px; }.quote-main { display: flex; align-items: center; gap: 11px; min-width: 235px; }.quote-main h2 { margin: 0 0 5px; font-size: 20px; }.quote-main span, .quote-note { color: #89968f; font-size: 10px; }.quote-price { min-width: 105px; }.quote-price small { display: block; color: #8b9892; font-size: 10px; }.quote-price strong { display: block; margin-top: 4px; font-size: 22px; }.quote-price b { display: block; margin-top: 3px; color: #138d64; font-size: 11px; }.quote-price b.down { color: #c96c5c; }.trend-line { height: 48px; display: flex; flex: 1; align-items: flex-end; gap: 4px; padding: 0 7px; border-bottom: 1px solid #dcebe3; }.trend-line span { flex: 1; max-width: 16px; border-radius: 3px 3px 0 0; background: #78cba5; }.quote-actions { display: flex; align-items: flex-end; gap: 10px; }.quote-note { white-space: nowrap; }.refresh-button { padding: 6px 8px; border: 1px solid #b9e1cf; border-radius: 5px; color: #11865f; background: #f1fbf6; font-size: 10px; }.refresh-button:disabled { cursor: wait; opacity: .55; }.yield-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px; }.yield-panel { padding: 20px; }.yield-panel h3 { margin: 0; font-size: 17px; }.yield-values { display: flex; gap: 55px; margin: 18px 0 12px; }.yield-values small, .calculated-yield span, .input-note { display: block; color: #8b9892; font-size: 10px; }.yield-values strong { display: block; margin-top: 5px; color: #128b61; font-size: 25px; }.formula-mini { margin: 0; color: #687a70; font-size: 11px; }.buy-input { display: flex; gap: 7px; align-items: center; margin-top: 15px; padding: 7px 9px; border-bottom: 2px solid #ccebdc; color: #158960; }.buy-input input { width: 100%; border: 0; outline: 0; color: #263a31; font-size: 22px; font-weight: 700; }.calculated-yield { display: flex; align-items: center; justify-content: space-between; margin-top: 13px; }.calculated-yield strong { color: #c47b2c; font-size: 22px; }.input-note { margin-top: 8px; }.dividend-history { margin-top: 14px; padding: 21px; }.history-heading { display: flex; align-items: flex-start; justify-content: space-between; }.history-heading h2 { margin: 0; font-size: 18px; }.history-heading > span { color: #9aa6a0; font-size: 10px; }.history-list { display: grid; gap: 12px; margin-top: 20px; }.history-list > div { display: grid; grid-template-columns: 110px 1fr 48px; gap: 10px; align-items: center; color: #718078; font-size: 11px; }.history-list > div b { height: 7px; border-radius: 4px; background: #e7efea; }.history-list > div b i { display: block; height: 100%; border-radius: inherit; background: #5abc8c; }.history-list > div strong { color: #355649; text-align: right; }.data-disclaimer { margin: 15px 0 0; color: #a0aaa5; text-align: right; font-size: 10px; }
.plan-grid { display: grid; gap: 8px; margin-top: 13px; padding-top: 12px; border-top: 1px solid #edf1ef; }.plan-grid > div { display: grid; grid-template-columns: 58px 1fr; column-gap: 8px; align-items: baseline; }.plan-grid small { color: #8c9992; font-size: 10px; }.plan-grid strong { color: #53675d; font-size: 11px; }.plan-grid span { grid-column: 2; color: #a0aaa5; font-size: 9px; }
@media (max-width: 1000px) { .stock-card { grid-template-columns: 22px 34px 1fr 68px 92px 92px 76px; gap: 9px; }.stock-card .score { display: none; }.add-button { grid-column: 7; grid-row: 1; } }
@media (max-width: 850px) { .hero-orbit { margin-right: 0; transform: scale(.8); }.workspace { grid-template-columns: 1fr; }.controls { max-width: none; } }
@media (max-width: 700px) { .topbar { height: auto; min-height: 72px; flex-wrap: wrap; gap: 8px; padding-top: 12px; padding-bottom: 12px; }.topbar-meta { width: 100%; justify-content: space-between; }.page-nav { margin-left: 0; }.wealth-layout, .asset-guides { grid-template-columns: 1fr; }.page-title { margin-bottom: 24px; } }
@media (max-width: 700px) { .quote-card { flex-wrap: wrap; }.quote-main { min-width: 0; flex: 1; }.trend-line { order: 3; flex-basis: 100%; }.quote-note { order: 4; }.yield-grid { grid-template-columns: 1fr; }.yield-values { gap: 35px; } }
@media (max-width: 700px) { .index-grid { grid-template-columns: 1fr; }.index-section { margin-top: 36px; } }
@media (max-width: 560px) { .topbar { padding: 0 18px; }.topbar-meta > span:not(.live-dot) { display: none; }.content { padding: 38px 16px 25px; }.hero { min-height: 0; }.hero-orbit { display: none; }.workspace { gap: 28px; margin-top: 30px; }.summary-row { grid-template-columns: 1fr; }.mini-stat { padding: 11px 14px; }.stock-card { grid-template-columns: 20px 30px 1fr 61px 76px 70px; gap: 8px; }.stock-logo { width: 29px; height: 29px; }.stock-metric.hide-mobile, .score { display: none; }.buy-price { grid-column: 5; grid-row: 1; }.allocation { grid-column: 5; grid-row: 2; }.add-button { grid-column: 6; grid-row: 1 / span 2; }.sort-button { font-size: 10px; }.index-caption { display: none; }.portfolio-summary { grid-template-columns: 1fr; }.portfolio-summary strong { font-size: 15px; } }
</style>
