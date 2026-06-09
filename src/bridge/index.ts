/**
 * Bridge SDK 入口
 * H5 端 SDK，提供与小程序通信的能力
 */
import { channel } from './channel'
import type { BridgeRequest, BridgeResponse, LifecycleEvent, RequestHandler, DeviceModule } from './types'
import { createDeviceModule } from './device'

export type { BridgeRequest, BridgeResponse, LifecycleEvent, DeviceModule }

export type { MessageCallback } from './channel'

type LifecycleCallback = (data?: Record<string, any>) => void

export interface BridgeInstance {
  /** 调用小程序原生能力 */
  invoke<T = any>(method: string, params?: Record<string, any>): Promise<T>
  /** 监听小程序生命周期事件 */
  on(event: 'app:load', callback: LifecycleCallback): void
  on(event: 'app:show' | 'app:hide' | 'app:destroy', callback: () => void): void
  /** 监听 Bridge 就绪 */
  ready(callback: () => void): void
  /** 设备能力模块 */
  device: DeviceModule
  /** 销毁实例 */
  destroy(): void
}

const REQUEST_TIMEOUT = 10000

function createBridge(): BridgeInstance {
  let requestId = 0
  const handlers = new Map<string, RequestHandler>()
  const lifecycleCallbacks = new Map<string, LifecycleCallback[]>()
  let readyCallbacks: (() => void)[] = []
  let isReady = false
  let cleanup: (() => void) | null = null

  function generateId(): string {
    return `bridge_${++requestId}_${Date.now()}`
  }

  function handleMessage(message: BridgeResponse | LifecycleEvent) {
    if ('type' in message && message.type === 'bridge:response') {
      const handler = handlers.get(message.id)
      if (handler) {
        clearTimeout(handler.timer)
        handlers.delete(message.id)
        if (message.error) {
          handler.reject(new Error(message.error))
        } else {
          handler.resolve(message.result)
        }
      }
    } else if ('event' in message) {
      const { event, data } = message as LifecycleEvent
      // 对 app:load 事件触发 ready
      if (event === 'app:load' && !isReady) {
        isReady = true
        readyCallbacks.forEach(cb => cb())
        readyCallbacks = []
      }
      // 触发生命周期回调
      const cbs = lifecycleCallbacks.get(event)
      if (cbs) {
        cbs.forEach(cb => cb(data))
      }
    }
  }

  function invoke<T = any>(method: string, params?: Record<string, any>): Promise<T> {
    return new Promise((resolve, reject) => {
      const id = generateId()
      const timer = setTimeout(() => {
        handlers.delete(id)
        reject(new Error(`Bridge request timeout: ${method}`))
      }, REQUEST_TIMEOUT)

      handlers.set(id, { resolve, reject, timer })

      const request: BridgeRequest = {
        type: 'bridge:request',
        id,
        method,
        params
      }

      channel.send(request)
    })
  }

  function on(event: string, callback: LifecycleCallback) {
    if (!lifecycleCallbacks.has(event)) {
      lifecycleCallbacks.set(event, [])
    }
    lifecycleCallbacks.get(event)!.push(callback)
  }

  function ready(callback: () => void) {
    if (isReady) {
      callback()
    } else {
      readyCallbacks.push(callback)
    }
  }

  function destroy() {
    if (cleanup) {
      cleanup()
      cleanup = null
    }
    handlers.clear()
    lifecycleCallbacks.clear()
    readyCallbacks = []
    isReady = false
  }

  // 启动消息监听
  cleanup = channel.onMessage(handleMessage)

  return {
    invoke,
    on,
    ready,
    device: createDeviceModule({ invoke } as BridgeInstance),
    destroy
  }
}

export { createBridge }