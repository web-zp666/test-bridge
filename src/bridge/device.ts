import type { BridgeInstance } from './index'
import type {
  ScanResult,
  ChooseImageParams,
  ChooseImageResult,
  ChooseMediaParams,
  ChooseMediaResult,
  LocationResult,
  OpenLocationParams,
  UploadFileParams,
  UploadFileResult,
  DeviceModule
} from './types'

export function createDeviceModule(bridge: BridgeInstance): DeviceModule {
  return {
    scan(): Promise<ScanResult> {
      return bridge.invoke<ScanResult>('scanQRCode')
    },

    chooseImage(params?: ChooseImageParams): Promise<ChooseImageResult> {
      return bridge.invoke<ChooseImageResult>('chooseImage', params)
    },

    chooseMedia(params?: ChooseMediaParams): Promise<ChooseMediaResult> {
      return bridge.invoke<ChooseMediaResult>('chooseMedia', params)
    },

    getLocation(): Promise<LocationResult> {
      return bridge.invoke<LocationResult>('getLocation')
    },

    makePhoneCall(phoneNumber: string): Promise<void> {
      return bridge.invoke<void>('makePhoneCall', { phoneNumber })
    },

    openLocation(params: OpenLocationParams): Promise<void> {
      return bridge.invoke<void>('openLocation', params)
    },

    upload(params: UploadFileParams): Promise<UploadFileResult> {
      return bridge.invoke<UploadFileResult>('uploadFile', params)
    }
  }
}