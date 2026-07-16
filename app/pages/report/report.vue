<template>
  <view class="container">
    <!-- 定位 -->
    <view class="card">
      <view class="sec-title">现场定位</view>
      <view class="loc-box">
        <view class="loc-info">
          <text v-if="location.latitude" class="loc-addr">{{ location.address || '已定位' }}</text>
          <text v-if="location.latitude" class="loc-coord">经度 {{ location.longitude }} · 纬度 {{ location.latitude }}</text>
          <text v-else class="muted">尚未获取定位</text>
        </view>
        <button class="mini-btn" @click="getLocation">📍 定位</button>
      </view>
    </view>

    <!-- 现场照片 -->
    <view class="card">
      <view class="sec-title">现场照片</view>
      <view class="photos">
        <image v-for="(p,i) in photos" :key="i" :src="p" class="photo" mode="aspectFill" @click="preview(i)" />
        <view class="photo add" @click="choosePhoto" v-if="photos.length < 6">＋</view>
      </view>
      <text class="muted">支持拍照/相册，最多 6 张</text>
    </view>

    <!-- 录音 -->
    <view class="card">
      <view class="sec-title">现场录音</view>
      <view class="rec-box">
        <button class="mini-btn" :class="{ recording: recording }" @click="toggleRecord">
          {{ recording ? '⏹ 停止录音' : '🎙 开始录音' }}
        </button>
        <text v-if="recordFile" class="rec-file">✓ 录音已保存 {{ recordDuration }}s</text>
        <text v-else class="muted">点击开始录制现场沟通</text>
      </view>
    </view>

    <!-- 记录 -->
    <view class="card">
      <view class="sec-title">外访记录</view>
      <textarea class="ta" v-model="form.visitRecord" placeholder="现场沟通情况、债务人反馈、还款意愿等" />
      <view class="sec-title" style="margin-top:24rpx">新线索</view>
      <textarea class="ta" v-model="form.newClue" placeholder="新增联系方式、地址、财产线索等（选填）" />
    </view>

    <button class="submit-btn" :loading="saving" @click="submit">提交上门回填</button>
    <view class="safe"></view>
  </view>
</template>

<script>
import { reportVisit } from '@/api'
export default {
  data() {
    return {
      ticketId: '', caseId: '',
      location: {}, photos: [],
      recording: false, recordFile: '', recordDuration: 0,
      form: { visitRecord: '', newClue: '' },
      saving: false, recorder: null
    }
  },
  onLoad(q) {
    this.ticketId = q.ticketId
    this.caseId = q.caseId
    // #ifdef APP-PLUS || MP-WEIXIN
    this.recorder = uni.getRecorderManager()
    this.recorder.onStop((res) => {
      this.recording = false
      this.recordFile = res.tempFilePath
    })
    // #endif
  },
  methods: {
    getLocation() {
      uni.getLocation({
        type: 'gcj02',
        geocode: true,
        success: (res) => {
          this.location = {
            latitude: res.latitude, longitude: res.longitude,
            address: res.address ? (res.address.city || '') + (res.address.district || '') + (res.address.street || '') : ''
          }
          uni.showToast({ title: '定位成功', icon: 'success' })
        },
        fail: () => uni.showToast({ title: '定位失败，请开启定位权限', icon: 'none' })
      })
    },
    choosePhoto() {
      uni.chooseImage({
        count: 6 - this.photos.length,
        sourceType: ['camera', 'album'],
        success: (res) => { this.photos = this.photos.concat(res.tempFilePaths) }
      })
    },
    preview(i) { uni.previewImage({ current: i, urls: this.photos }) },
    toggleRecord() {
      // #ifdef APP-PLUS || MP-WEIXIN
      if (!this.recording) {
        this.recording = true
        this.recordDuration = 0
        this._t = setInterval(() => { this.recordDuration++ }, 1000)
        this.recorder.start({ format: 'mp3' })
      } else {
        clearInterval(this._t)
        this.recorder.stop()
      }
      // #endif
      // #ifdef H5
      this.recording = !this.recording
      if (!this.recording) { this.recordFile = 'h5-mock-record'; uni.showToast({ title: 'H5 录音需真机', icon: 'none' }) }
      // #endif
    },
    async submit() {
      if (!this.form.visitRecord) {
        uni.showToast({ title: '请填写外访记录', icon: 'none' })
        return
      }
      this.saving = true
      try {
        const now = new Date()
        const pad = n => String(n).padStart(2, '0')
        const visitTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
        let record = this.form.visitRecord
        if (this.location.latitude) record += `【定位:${this.location.longitude},${this.location.latitude}】`
        if (this.recordFile) record += '【含录音】'
        await reportVisit({
          ticketId: Number(this.ticketId),
          visitRecord: record,
          newClue: this.form.newClue,
          visitTime,
          photos: this.photos
        })
        uni.showToast({ title: '回填已提交', icon: 'success' })
        setTimeout(() => uni.navigateBack(), 800)
      } catch (e) {} finally {
        this.saving = false
      }
    }
  }
}
</script>

<style>
.sec-title { font-size: 30rpx; font-weight: 700; margin-bottom: 16rpx; padding-left: 16rpx; border-left: 6rpx solid #4f46e5; }
.loc-box, .rec-box { display: flex; align-items: center; justify-content: space-between; }
.loc-info { flex: 1; }
.loc-addr { font-size: 28rpx; color: #1f2937; }
.loc-coord { display: block; font-size: 24rpx; color: #94a3b8; margin-top: 6rpx; }
.mini-btn { background: #eef2ff; color: #4f46e5; font-size: 26rpx; padding: 0 28rpx; height: 68rpx; line-height: 68rpx; border-radius: 34rpx; margin: 0; }
.mini-btn.recording { background: #fef2f2; color: #ef4444; }
.photos { display: flex; flex-wrap: wrap; gap: 16rpx; }
.photo { width: 160rpx; height: 160rpx; border-radius: 16rpx; background: #f2f3f7; }
.photo.add { display: flex; align-items: center; justify-content: center; font-size: 60rpx; color: #b0b6c3; border: 2rpx dashed #d0d5dd; }
.rec-file { color: #059669; font-size: 26rpx; }
.ta { width: 100%; min-height: 160rpx; border: 2rpx solid #eef0f4; border-radius: 16rpx; padding: 20rpx; font-size: 28rpx; box-sizing: border-box; }
.submit-btn { margin-top: 8rpx; height: 92rpx; line-height: 92rpx; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #fff; border-radius: 16rpx; font-size: 32rpx; font-weight: 600; }
.safe { height: calc(20rpx + env(safe-area-inset-bottom)); }
.muted { color: #94a3b8; font-size: 24rpx; }
</style>
