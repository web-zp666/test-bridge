/** Bridge 请求消息 */
export interface BridgeRequest {
  type: 'bridge:request'
  id: string
  method: string
  params?: Record<string, any>
}

/** Bridge 响应消息 */
export interface BridgeResponse {
  type: 'bridge:response'
  id: string
  result?: any
  error?: string
}

/** 生命周期事件 */
export interface LifecycleEvent {
  event: 'app:load' | 'app:show' | 'app:hide' | 'app:destroy'
  data?: Record<string, any>
}

/** Native 发来的消息 */
export type NativeMessage = LifecycleEvent | BridgeResponse

/** H5 发往 Native 的消息 */
export type H5Message = BridgeRequest

/** 请求回调 */
export interface RequestHandler {
  resolve: (value: any) => void
  reject: (reason: any) => void
  timer: ReturnType<typeof setTimeout>
}

// ========== 设备能力类型 ==========

/** 扫码结果 */
export interface ScanResult {
  result: string
  charSet?: string
  rawData?: string
}

/** 选择图片参数 */
export interface ChooseImageParams {
  count?: number
  sizeType?: ('original' | 'compressed')[]
  sourceType?: ('album' | 'camera')[]
}

/** 选择图片结果 */
export interface ChooseImageResult {
  tempFilePaths: string[]
  tempFiles: { path: string; size: number }[]
}

/** 选择媒体参数 */
export interface ChooseMediaParams {
  count?: number
  mediaType?: ('image' | 'video' | 'mix')[]
  sourceType?: ('album' | 'camera')[]
  maxDuration?: number
}

/** 选择媒体结果 */
export interface ChooseMediaResult {
  type: 'image' | 'video'
  tempFilePath: string
  size: number
  duration?: number
  height?: number
  width?: number
}

/** 位置信息 */
export interface LocationResult {
  latitude: number
  longitude: number
  speed?: number
  accuracy?: number
  altitude?: number
  verticalAccuracy?: number
  horizontalAccuracy?: number
}

/** 打开位置参数 */
export interface OpenLocationParams {
  latitude: number
  longitude: number
  scale?: number
  name?: string
  address?: string
}

/** 上传文件参数 */
export interface UploadFileParams {
  url: string
  filePath: string
  name: string
  formData?: Record<string, string>
}

/** 上传文件结果 */
export interface UploadFileResult {
  data: string
  statusCode: number
}

/** 设备能力模块 */
export interface DeviceModule {
  scan(): Promise<ScanResult>
  chooseImage(params?: ChooseImageParams): Promise<ChooseImageResult>
  chooseMedia(params?: ChooseMediaParams): Promise<ChooseMediaResult>
  getLocation(): Promise<LocationResult>
  makePhoneCall(phoneNumber: string): Promise<void>
  openLocation(params: OpenLocationParams): Promise<void>
  upload(params: UploadFileParams): Promise<UploadFileResult>
}