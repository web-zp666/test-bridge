<template>
  <div class="home">
    <header class="header">
      <h1>Hybrid Demo H5</h1>
      <p class="subtitle">Vue3 + Bridge MVP</p>
    </header>

    <section class="card">
      <h2>环境信息</h2>
      <div class="info-row">
        <span class="label">运行环境：</span>
        <span :class="['tag', isInMP ? 'tag-mp' : 'tag-web']">
          {{ isInMP ? '小程序 WebView' : '浏览器' }}
        </span>
      </div>
      <div class="info-row">
        <span class="label">Bridge 状态：</span>
        <span :class="['tag', bridgeReady ? 'tag-ready' : 'tag-pending']">
          {{ bridgeReady ? '已就绪' : '等待中' }}
        </span>
      </div>
    </section>

    <section class="card">
      <h2>生命周期</h2>
      <div class="event-list">
        <div v-for="(evt, idx) in lifecycleEvents" :key="idx" class="event-item">
          <span class="event-time">{{ evt.time }}</span>
          <span class="event-name">{{ evt.name }}</span>
        </div>
        <div v-if="lifecycleEvents.length === 0" class="empty">暂无事件</div>
      </div>
    </section>

    <section class="card">
      <h2>Bridge 调用</h2>
      <button class="btn" @click="getSystemInfo" :disabled="!bridgeReady">
        获取系统信息
      </button>
      <div v-if="systemInfo" class="result">
        <pre>{{ JSON.stringify(systemInfo, null, 2) }}</pre>
      </div>
    </section>

    <section class="card">
      <h2>设备能力验证</h2>
      <p class="desc">验证 Bridge 调用微信原生能力</p>
      <button class="btn btn-device" @click="$emit('navigate', 'device')">
        进入 Device Test →
      </button>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { createBridge } from '../bridge'

const bridge = createBridge()

const isInMP = ref(false)
const bridgeReady = ref(false)
const systemInfo = ref<any>(null)
const lifecycleEvents = ref<{ time: string; name: string }[]>([])

function addLifecycleEvent(name: string) {
  const now = new Date()
  const time = now.toLocaleTimeString()
  lifecycleEvents.value.unshift({ time, name })
  // 最多保留 20 条
  if (lifecycleEvents.value.length > 20) {
    lifecycleEvents.value.pop()
  }
}

async function getSystemInfo() {
  try {
    const result = await bridge.invoke('getSystemInfo')
    systemInfo.value = result
    addLifecycleEvent('bridge:getSystemInfo 成功')
  } catch (err: any) {
    addLifecycleEvent(`bridge:getSystemInfo 失败 - ${err.message}`)
  }
}

onMounted(() => {
  // 检测环境
  isInMP.value = navigator.userAgent.includes('miniProgram') ||
    !!(window as any).__wxjs_environment

  // 监听生命周期
  bridge.on('app:load', (data) => {
    addLifecycleEvent('app:load' + (data?.query ? ` ${JSON.stringify(data.query)}` : ''))
  })

  bridge.on('app:show', () => {
    addLifecycleEvent('app:show')
  })

  bridge.on('app:hide', () => {
    addLifecycleEvent('app:hide')
  })

  bridge.on('app:destroy', () => {
    addLifecycleEvent('app:destroy')
  })

  // 等待 Bridge 就绪
  bridge.ready(() => {
    bridgeReady.value = true
    addLifecycleEvent('bridge:ready')
  })
})

onUnmounted(() => {
  bridge.destroy()
})
</script>

<style scoped>
.home {
  max-width: 600px;
  margin: 0 auto;
  padding: 24px 16px;
}

.header {
  text-align: center;
  margin-bottom: 24px;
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

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.label {
  font-size: 14px;
  color: #666;
  min-width: 100px;
}

.tag {
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 4px;
  font-weight: 500;
}

.tag-mp {
  background: #e6f7ff;
  color: #1890ff;
}

.tag-web {
  background: #f5f5f5;
  color: #999;
}

.tag-ready {
  background: #f6ffed;
  color: #52c41a;
}

.tag-pending {
  background: #fffbe6;
  color: #faad14;
}

.event-list {
  max-height: 240px;
  overflow-y: auto;
}

.event-item {
  display: flex;
  gap: 12px;
  padding: 6px 0;
  border-bottom: 1px solid #f0f0f0;
  font-size: 13px;
}

.event-item:last-child {
  border-bottom: none;
}

.event-time {
  color: #999;
  font-family: monospace;
  white-space: nowrap;
}

.event-name {
  color: #333;
}

.empty {
  color: #ccc;
  font-size: 13px;
  text-align: center;
  padding: 12px 0;
}

.btn {
  width: 100%;
  padding: 10px 16px;
  font-size: 14px;
  border: none;
  border-radius: 8px;
  background: #1890ff;
  color: #fff;
  cursor: pointer;
  transition: background 0.2s;
}

.btn:active {
  background: #096dd9;
}

.btn:disabled {
  background: #d9d9d9;
  cursor: not-allowed;
}

.result {
  margin-top: 12px;
  background: #fafafa;
  border-radius: 8px;
  padding: 12px;
  overflow-x: auto;
}

.result pre {
  font-size: 12px;
  line-height: 1.6;
  color: #333;
}
</style>