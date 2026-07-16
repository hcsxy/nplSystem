<template>
  <view class="login">
    <view class="hero">
      <view class="logo">🏦</view>
      <text class="title">不良资产处置</text>
      <text class="subtitle">上门作业 · 规范合规 · 定位留痕</text>
    </view>

    <view class="form">
      <view class="field">
        <text class="label">账号</text>
        <input class="input" v-model="form.username" placeholder="请输入用户名" placeholder-class="ph" />
      </view>
      <view class="field">
        <text class="label">密码</text>
        <input class="input" v-model="form.password" password placeholder="请输入密码" placeholder-class="ph" />
      </view>
      <button class="login-btn" :loading="loading" @click="handleLogin">登 录</button>
      <view class="tip">演示账号：agent1 / agent123</view>
    </view>
  </view>
</template>

<script>
import { login } from '@/api'
export default {
  data() {
    return { form: { username: 'agent1', password: 'agent123' }, loading: false }
  },
  methods: {
    async handleLogin() {
      if (!this.form.username || !this.form.password) {
        uni.showToast({ title: '请输入账号密码', icon: 'none' })
        return
      }
      this.loading = true
      try {
        const data = await login(this.form)
        uni.setStorageSync('npa_token', data.token)
        uni.setStorageSync('npa_user', {
          userId: data.userId, username: data.username, nickname: data.nickname, roles: data.roles
        })
        uni.reLaunch({ url: '/pages/tickets/tickets' })
      } catch (e) {} finally {
        this.loading = false
      }
    }
  }
}
</script>

<style>
.login {
  min-height: 100vh;
  background: linear-gradient(160deg, #4f46e5 0%, #7c3aed 45%, #f2f3f7 45%);
}
.hero {
  padding: 140rpx 0 80rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.logo { font-size: 96rpx; }
.title { color: #fff; font-size: 46rpx; font-weight: 700; margin-top: 16rpx; }
.subtitle { color: rgba(255,255,255,0.85); font-size: 26rpx; margin-top: 12rpx; }
.form {
  margin: 0 48rpx;
  background: #fff;
  border-radius: 24rpx;
  padding: 48rpx 40rpx;
  box-shadow: 0 12rpx 40rpx rgba(79,70,229,0.15);
}
.field { margin-bottom: 32rpx; }
.label { font-size: 26rpx; color: #64748b; }
.input {
  margin-top: 12rpx;
  height: 88rpx;
  border: 2rpx solid #eef0f4;
  border-radius: 16rpx;
  padding: 0 24rpx;
  font-size: 30rpx;
}
.ph { color: #b0b6c3; }
.login-btn {
  margin-top: 20rpx;
  height: 92rpx;
  line-height: 92rpx;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: #fff;
  border-radius: 16rpx;
  font-size: 32rpx;
  font-weight: 600;
}
.tip { text-align: center; color: #94a3b8; font-size: 24rpx; margin-top: 28rpx; }
</style>
