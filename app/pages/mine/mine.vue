<template>
  <view>
    <view class="head">
      <view class="avatar">{{ (user.nickname || user.username || 'U').charAt(0) }}</view>
      <view class="u-info">
        <text class="u-name">{{ user.nickname || user.username || '未登录' }}</text>
        <text class="u-role">{{ (user.roles && user.roles[0]) || '外访人员' }}</text>
      </view>
    </view>

    <view class="container">
      <view class="card">
        <view class="cell"><text>账号</text><text class="muted">{{ user.username }}</text></view>
        <view class="cell"><text>用户ID</text><text class="muted">{{ user.userId }}</text></view>
        <view class="cell"><text>服务端</text><text class="muted">不良资产处置系统</text></view>
        <view class="cell"><text>版本</text><text class="muted">v1.0.0</text></view>
      </view>
      <button class="logout" @click="logout">退出登录</button>
    </view>
  </view>
</template>

<script>
export default {
  data() { return { user: {} } },
  onShow() { this.user = uni.getStorageSync('npa_user') || {} },
  methods: {
    logout() {
      uni.showModal({
        title: '提示', content: '确定退出登录吗？',
        success: (r) => {
          if (r.confirm) {
            uni.removeStorageSync('npa_token')
            uni.removeStorageSync('npa_user')
            uni.reLaunch({ url: '/pages/login/login' })
          }
        }
      })
    }
  }
}
</script>

<style>
.head { background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 60rpx 32rpx; display: flex; align-items: center; }
.avatar { width: 110rpx; height: 110rpx; border-radius: 50%; background: rgba(255,255,255,0.25); color: #fff; font-size: 48rpx; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.u-info { margin-left: 24rpx; }
.u-name { color: #fff; font-size: 38rpx; font-weight: 700; display: block; }
.u-role { color: rgba(255,255,255,0.85); font-size: 26rpx; }
.container { padding: 24rpx; }
.cell { display: flex; justify-content: space-between; padding: 24rpx 8rpx; border-bottom: 2rpx solid #f2f3f7; font-size: 28rpx; }
.cell:last-child { border-bottom: none; }
.muted { color: #94a3b8; }
.logout { margin-top: 32rpx; height: 92rpx; line-height: 92rpx; background: #fff; color: #ef4444; border-radius: 16rpx; font-size: 30rpx; }
</style>
