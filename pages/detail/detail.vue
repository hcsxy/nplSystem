<template>
  <view>
    <!-- 头部 -->
    <view class="hero">
      <view class="hero-top">
        <text class="debtor">{{ debtorName || '债务人' }}</text>
        <text class="stage" v-if="caseInfo.overdueStage">{{ caseInfo.overdueStage }}</text>
      </view>
      <text class="caseno">案件号 {{ caseInfo.caseNo || caseId }}</text>
      <view class="hero-amt">
        <text class="amt-label">剩余欠款</text>
        <text class="amt">¥{{ money(caseInfo.totalRemaining) }}</text>
      </view>
      <text class="region">📍 {{ region || '未填地区' }}</text>
    </view>

    <view class="container">
      <!-- 功能网格 -->
      <view class="grid card">
        <view class="grid-item" v-for="g in grids" :key="g.key" @click="onGrid(g)">
          <view class="gi-icon" :style="{ background: g.bg }">{{ g.icon }}</view>
          <text class="gi-text">{{ g.text }}</text>
        </view>
      </view>

      <!-- 债务人信息 -->
      <view class="card" v-if="show.debtor">
        <view class="sec-title">债务人信息</view>
        <view class="info-row"><text class="k">姓名</text><text class="v">{{ customer.name || '-' }}</text></view>
        <view class="info-row"><text class="k">身份证</text><text class="v">{{ customer.idCard || '-' }}</text></view>
        <view class="info-row"><text class="k">单位</text><text class="v">{{ customer.company || '-' }}</text></view>
        <view class="info-row"><text class="k">地址</text><text class="v">{{ customer.address || '-' }}</text></view>
        <view class="tags" v-if="tags.length">
          <text class="tag" v-for="t in tags" :key="t">{{ tagLabel(t) }}</text>
        </view>
      </view>

      <!-- 联系信息 -->
      <view class="card" v-if="show.contact">
        <view class="sec-title">联系信息</view>
        <view class="info-row" v-for="(p,i) in phones" :key="'p'+i">
          <text class="k">{{ p.label || '本人' }}</text>
          <text class="v phone" @click="call(p.phone)">📞 {{ p.phone }}</text>
        </view>
        <view class="info-row" v-for="(e,i) in emergency" :key="'e'+i">
          <text class="k">紧急·{{ e.name || '联系人' }}</text>
          <text class="v phone" @click="call(e.phone)">📞 {{ e.phone }}</text>
        </view>
        <view v-if="!phones.length && !emergency.length" class="muted">暂无联系方式</view>
      </view>
    </view>

    <!-- 底部作业按钮 -->
    <view class="footer">
      <button class="report-btn" @click="goReport">开始上门作业</button>
    </view>
  </view>
</template>

<script>
import { getCase, getCustomer } from '@/api'
export default {
  data() {
    return {
      id: '', caseId: '', region: '',
      caseInfo: {}, customer: {}, debtorName: '',
      show: { debtor: true, contact: true },
      grids: [
        { key: 'debtor', icon: '👤', text: '债务人信息', bg: '#eef2ff' },
        { key: 'contact', icon: '📇', text: '联系信息', bg: '#ecfdf5' },
        { key: 'action', icon: '📝', text: '行动记录', bg: '#fff7ed' },
        { key: 'video', icon: '🎥', text: '上门录像', bg: '#fef2f2' },
        { key: 'ptp', icon: '💰', text: 'PTP还款', bg: '#eff6ff' },
        { key: 'complaint', icon: '⚠️', text: '投诉信息', bg: '#fefce8' },
        { key: 'reduction', icon: '🏷️', text: '减免信息', bg: '#f0fdfa' },
        { key: 'nego', icon: '🤝', text: '协商信息', bg: '#faf5ff' }
      ]
    }
  },
  onLoad(q) {
    this.id = q.id
    this.caseId = q.caseId
    this.region = decodeURIComponent(q.region || '')
    if (this.caseId) this.loadCase()
  },
  methods: {
    async loadCase() {
      try {
        this.caseInfo = await getCase(this.caseId)
        this.debtorName = this.caseInfo.debtorName
        if (this.caseInfo.customerId) {
          this.customer = await getCustomer(this.caseInfo.customerId)
        }
      } catch (e) {}
    },
    onGrid(g) {
      if (g.key === 'debtor' || g.key === 'contact') {
        this.show[g.key] = !this.show[g.key]
      } else if (g.key === 'video') {
        this.goReport()
      } else {
        uni.showToast({ title: g.text + '：详见后台', icon: 'none' })
      }
    },
    goReport() {
      uni.navigateTo({ url: `/pages/report/report?ticketId=${this.id}&caseId=${this.caseId}` })
    },
    call(phone) {
      if (phone) uni.makePhoneCall({ phoneNumber: String(phone) })
    },
    money(v) { return Number(v || 0).toLocaleString('zh-CN') },
    parseArr(j) { try { const a = JSON.parse(j || '[]'); return Array.isArray(a) ? a : [] } catch (e) { return [] } },
    tagLabel(t) {
      return ({ LOST_CONTACT:'失联', MALICIOUS:'恶意拖欠', COMPLAINT_PRONE:'投诉倾向', HIGH_RISK_CONFLICT:'高危冲突', NEGOTIABLE:'可协商', FRAUD:'欺诈', RETAINED:'留案', STOP_CALL:'停催' })[t] || t
    }
  },
  computed: {
    phones() { return this.parseArr(this.customer.phonesJson) },
    emergency() { return this.parseArr(this.customer.emergencyJson) },
    tags() { return this.parseArr(this.customer.riskTagsJson) }
  }
}
</script>

<style>
.hero {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  padding: 36rpx 32rpx 44rpx;
  color: #fff;
}
.hero-top { display: flex; align-items: center; gap: 16rpx; }
.debtor { font-size: 40rpx; font-weight: 700; }
.stage { font-size: 22rpx; background: rgba(255,255,255,0.22); padding: 4rpx 16rpx; border-radius: 16rpx; margin-left: 16rpx; }
.caseno { display: block; font-size: 26rpx; opacity: 0.85; margin-top: 10rpx; }
.hero-amt { display: flex; align-items: baseline; gap: 16rpx; margin-top: 20rpx; }
.amt-label { font-size: 24rpx; opacity: 0.85; }
.amt { font-size: 48rpx; font-weight: 800; }
.region { display: block; font-size: 26rpx; opacity: 0.9; margin-top: 12rpx; }
.container { padding: 24rpx; }
.grid { display: flex; flex-wrap: wrap; }
.grid-item { width: 25%; display: flex; flex-direction: column; align-items: center; padding: 20rpx 0; }
.gi-icon { width: 84rpx; height: 84rpx; border-radius: 24rpx; display: flex; align-items: center; justify-content: center; font-size: 40rpx; }
.gi-text { font-size: 24rpx; color: #475569; margin-top: 12rpx; }
.sec-title { font-size: 30rpx; font-weight: 700; margin-bottom: 16rpx; padding-left: 16rpx; border-left: 6rpx solid #4f46e5; }
.info-row { display: flex; justify-content: space-between; padding: 14rpx 0; border-bottom: 2rpx dashed #f2f3f7; }
.info-row:last-child { border-bottom: none; }
.k { color: #94a3b8; font-size: 26rpx; }
.v { color: #1f2937; font-size: 26rpx; max-width: 460rpx; text-align: right; }
.phone { color: #4f46e5; }
.tags { margin-top: 16rpx; }
.tag { display: inline-block; font-size: 22rpx; color: #ea580c; background: #fff7ed; padding: 6rpx 16rpx; border-radius: 16rpx; margin: 6rpx 10rpx 0 0; }
.footer { position: fixed; left: 0; right: 0; bottom: 0; padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom)); background: #fff; box-shadow: 0 -4rpx 16rpx rgba(0,0,0,0.05); }
.report-btn { height: 92rpx; line-height: 92rpx; background: linear-gradient(135deg, #f59e0b, #ea580c); color: #fff; border-radius: 16rpx; font-size: 32rpx; font-weight: 600; }
.muted { color: #94a3b8; font-size: 26rpx; }
</style>
