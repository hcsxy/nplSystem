<script>
export default {
  onLaunch() {
    // 启动时若无 token 跳转登录
    const token = uni.getStorageSync('npa_token')
    if (!token) {
      uni.reLaunch({ url: '/pages/login/login' })
    }
  }
}
</script>

<style>
/* 全局样式 */
page {
  background-color: #f2f3f7;
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica, Segoe UI, Arial, sans-serif;
  color: #1f2937;
}
.container {
  padding: 24rpx;
}
.card {
  background: #fff;
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}
.btn-primary {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: #fff;
  border-radius: 16rpx;
  font-size: 32rpx;
}
.muted { color: #94a3b8; }
</style>
