/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

/** 微信小程序 WebView 环境变量 */
interface Window {
  wx?: {
    miniProgram: {
      postMessage(data: any): void
      navigateBack(options?: any): void
      switchTab(options?: any): void
      reLaunch(options?: any): void
      redirectTo(options?: any): void
      navigateTo(options?: any): void
    }
  }
  __wxjs_environment?: string
}