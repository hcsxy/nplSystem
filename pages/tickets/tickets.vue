<template>
  <view>
    <view class="head">
      <text class="head-title">上门工单</text>
      <text class="head-count">共 {{ list.length }} 单</text>
    </view>

    <view class="container">
      <view v-if="!list.length && !loading" class="empty">暂无分配给你的上门工单</view>
      <view v-for="t in list" :key="t.id" class="card ticket" @click="goDetail(t)">
        <view class="ticket-top">
          <text class="region">📍 {{ t.region || '未填地区' }}</text>
          <text class="status" :class="'st-' + (t.status || 'PENDING')">{{ statusText(t.status) }}</text>
        </view>
        <view class="ticket-row"><text class="k">工单号</text><text class="v">{{ t.id }}</text></view>
        <view class="ticket-row"><text class="k">案件ID</text><text class="v">{{ t.caseId }}</text></view>
        <view class="ticket-row"><text class="k">推送状态</text><text class="v">{{ t.pushStatus || '-' }}</text></view>
        <view class="ticket-foot">
          <text class="go">进入作业 ›</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { myVisitTickets } from '@/api'
export default {
  data() {
    return { list: [], loading: false }
  },
  onShow() { this.load() },
  onPullDownRefresh() { this.load(true) },
  methods: {
    async load(fromPull) {
      this.loading = true
      try {
        this.list = await myVisitTickets()
      } catch (e) {} finally {
        this.loading = false
        if (fromPull) uni.stopPullDownRefresh()
      }
    },
    statusText(s) { return ({ PENDING: '待上门', ASSIGNED: '已指派', DONE: '已完成' })[s] || '待处理' },
    goDetail(t) {
      uni.navigateTo({
        url: `/pages/detail/detail?id=${t.id}&caseId=${t.caseId || ''}&region=${encodeURIComponent(t.region || '')}&status=${t.status || ''}`
      })
    }
  }
}
</script>

<style>
.head {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  padding: 40rpx 32rpx 48rpx;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}
.head-title { color: #fff; font-size: 40rpx; font-weight: 700; }
.head-count { color: rgba(255,255,255,0.85); font-size: 26rpx; }
.container { padding: 24rpx; margin-top: -28rpx; }
.ticket-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16rpx; }
.region { font-size: 32rpx; font-weight: 600; }
.status { font-size: 24rpx; padding: 6rpx 18rpx; border-radius: 20rpx; }
.st-PENDING { background: #eef2ff; color: #4f46e5; }
.st-ASSIGNED { background: #fff7ed; color: #ea580c; }
.st-DONE { background: #ecfdf5; color: #059669; }
.ticket-row { display: flex; justify-content: space-between; padding: 8rpx 0; }
.k { color: #94a3b8; font-size: 26rpx; }
.v { color: #1f2937; font-size: 26rpx; }
.ticket-foot { border-top: 2rpx solid #f2f3f7; margin-top: 16rpx; padding-top: 16rpx; text-align: right; }
.go { color: #4f46e5; font-size: 26rpx; }
.empty { text-align: center; color: #94a3b8; padding: 120rpx 0; }
</style>
