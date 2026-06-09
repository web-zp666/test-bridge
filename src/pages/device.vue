<template>
  <div class="device-page">
    <header class="header">
      <button class="back-btn" @click="$emit('back')">← 返回</button>
      <h1>Device Test</h1>
      <p class="subtitle">验证 Bridge 调用微信能力</p>
    </header>

    <section class="card">
      <h2>设备能力</h2>
      <div class="btn-group">
        <button class="action-btn" @click="handleScan" :disabled="loading">
          <span class="icon">📷</span>
          <span>scan</span>
        </button>

        <button class="action-btn" @click="handleChooseImage" :disabled="loading">
          <span class="icon">🖼</span>
          <span>chooseImage</span>
        </button>

        <button class="action-btn" @click="handleChooseMedia" :disabled="loading">
          <span class="icon">🎬</span>
          <span>chooseMedia</span>
        </button>

        <button class="action-btn" @click="handleGetLocation" :disabled="loading">
          <span class="icon">📍</span>
          <span>getLocation</span>
        </button>

        <button class="action-btn" @click="handleMakePhoneCall" :disabled="loading">
          <span class="icon">📞</span>
          <span>makePhoneCall</span>
        </button>

        <button class="action-btn" @click="handleOpenLocation" :disabled="loading">
          <span class="icon">🗺</span>
          <span>openLocation</span>
        </button>
      </div>
    </section>

    <section class="card">
      <h2>结果</h2>
      <div v-if="loading" class="loading">调用中...</div>
      <div v-else-if="result" class="result">
        <pre>{{ JSON.stringify(result, null, 2) }}</pre>
      </div>
      <div v-else-if="error" class="error">
        <p>{{ error }}</p>
      </div>
      <div v-else class="empty">点击上方按钮进行测试</div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { createBridge } from '../bridge'

const emit = defineEmits<{
  back: []
}>()

const bridge = createBridge()

const loading = ref(false)
const result = ref<any>(null)
const error = ref<string | null>(null)

function logResult(label: string, data: any) {
  result.value = { label, data, timestamp: new Date().toISOString() }
  error.value = null
}

function logError(label: string, err: any) {
  error.value = `[${label}] ${err.message || err}`
  result.value = null
}

async function handleScan() {
  loading.value = true
  try {
    const res = await bridge.device.scan()
    logResult('scan', res)
  } catch (err) {
    logError('scan', err)
  } finally {
    loading.value = false
  }
}

async function handleChooseImage() {
  loading.value = true
  try {
    const res = await bridge.device.chooseImage({ count: 1 })
    logResult('chooseImage', res)
  } catch (err) {
    logError('chooseImage', err)
  } finally {
    loading.value = false
  }
}

async function handleChooseMedia() {
  loading.value = true
  try {
    const res = await bridge.device.chooseMedia({ count: 1, mediaType: ['image'] })
    logResult('chooseMedia', res)
  } catch (err) {
    logError('chooseMedia', err)
  } finally {
    loading.value = false
  }
}

async function handleGetLocation() {
  loading.value = true
  try {
    const res = await bridge.device.getLocation()
    logResult('getLocation', res)
  } catch (err) {
    logError('getLocation', err)
  } finally {
    loading.value = false
  }
}

async function handleMakePhoneCall() {
  loading.value = true
  try {
    await bridge.device.makePhoneCall('10086')
    logResult('makePhoneCall', { success: true })
  } catch (err) {
    logError('makePhoneCall', err)
  } finally {
    loading.value = false
  }
}

async function handleOpenLocation() {
  loading.value = true
  try {
    await bridge.device.openLocation({
      latitude: 39.9087,
      longitude: 116.3974,
      name: '天安门',
      address: '北京市东城区'
    })
    logResult('openLocation', { success: true })
  } catch (err) {
    logError('openLocation', err)
  } finally {
    loading.value = false
  }
}

onUnmounted(() => {
  bridge.destroy()
})
</script>

<style scoped>
.device-page {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px 16px;
}

.header {
  text-align: center;
  margin-bottom: 24px;
  position: relative;
}

.back-btn {
  position: absolute;
  left: 0;
  top: 0;
  border: none;
  background: none;
  font-size: 16px;
  color: #1890ff;
  cursor: pointer;
  padding: 4px 8px;
}

.header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
}

.subtitle {
  margin-top: 4px;
  font-size: 14px;
  color: #666;
}

.card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.card h2 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #333;
}

.btn-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 16px 8px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: #fafafa;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 13px;
  color: #333;
}

.action-btn:active {
  background: #e6f7ff;
  border-color: #1890ff;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.icon {
  font-size: 24px;
}

.loading {
  text-align: center;
  color: #1890ff;
  font-size: 14px;
  padding: 20px 0;
}

.result {
  background: #fafafa;
  border-radius: 8px;
  padding: 12px;
  overflow-x: auto;
}

.result pre {
  font-size: 12px;
  line-height: 1.6;
  color: #333;
  white-space: pre-wrap;
  word-break: break-all;
}

.error {
  color: #ff4d4f;
  font-size: 13px;
  padding: 12px;
  background: #fff2f0;
  border-radius: 8px;
}

.empty {
  color: #ccc;
  font-size: 13px;
  text-align: center;
  padding: 20px 0;
}
</style>