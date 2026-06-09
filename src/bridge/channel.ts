/**
 * 消息通道
 * 负责 H5 与小程序 WebView 之间的消息收发
 */
import type { NativeMessage, BridgeResponse, LifecycleEvent, H5Message } from './types'

export type MessageCallback = (message: NativeMessage) => void

/**
 * 判断当前是否在微信小程序 WebView 环境
 */
export function isInMiniProgram(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.__wxjs_environment !== 'undefined' &&
    window.__wxjs_environment === 'miniprogram'
  )
}

/**
 * 通过小程序环境发送消息
 */
function postMessageToNative(data: H5Message) {
  const wx = (window as any).wx
  if (wx?.miniProgram) {
    wx.miniProgram.postMessage(data)
  }
}

/**
 * 通过 Web 的 postMessage 发送消息（兜底方案）
 */
function postMessageToParent(data: H5Message) {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(data, '*')
  }
}

function isBridgeResponse(data: NativeMessage): data is BridgeResponse {
  return (data as any).type === 'bridge:response'
}

function isLifecycleEvent(data: NativeMessage): data is LifecycleEvent {
  return typeof (data as any).event === 'string'
}

/**
 * 注册 WebView 消息接收器
 */
function onMessageFromNative(callback: MessageCallback) {
  const handler = (event: MessageEvent<NativeMessage>) => {
    const data = event.data
    if (!data) return
    if (isBridgeResponse(data) || isLifecycleEvent(data)) {
      callback(data)
    }
  }
  window.addEventListener('message', handler)
  return () => window.removeEventListener('message', handler)
}

export const channel = {
  isInMiniProgram: isInMiniProgram(),

  send(data: H5Message) {
    postMessageToNative(data)
    postMessageToParent(data)
  },

  onMessage(callback: MessageCallback) {
    return onMessageFromNative(callback)
  }
}