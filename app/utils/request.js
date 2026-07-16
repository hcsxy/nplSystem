// #ifdef H5
const BASE = '/api'
// #endif
// #ifndef H5
const BASE = 'http://localhost:8091/api'
// #endif

export function request(options) {
  const token = uni.getStorageSync('npa_token')
  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {})
      },
      success: (res) => {
        const { statusCode, data } = res
        if (statusCode === 401) {
          uni.removeStorageSync('npa_token')
          uni.reLaunch({ url: '/pages/login/login' })
          reject(new Error('未登录'))
          return
        }
        if (data && (data.code === 0 || data.success)) {
          resolve(data.data)
        } else {
          uni.showToast({ title: (data && data.message) || '请求失败', icon: 'none' })
          reject(new Error((data && data.message) || 'error'))
        }
      },
      fail: (err) => {
        uni.showToast({ title: '网络异常', icon: 'none' })
        reject(err)
      }
    })
  })
}

export const get = (url, data) => request({ url, method: 'GET', data })
export const post = (url, data) => request({ url, method: 'POST', data })
export const put = (url, data) => request({ url, method: 'PUT', data })
