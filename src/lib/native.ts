import { Capacitor } from '@capacitor/core'
import { App } from '@capacitor/app'
import { SplashScreen } from '@capacitor/splash-screen'
import { StatusBar, Style } from '@capacitor/status-bar'

export function isNativeApp() {
  return Capacitor.isNativePlatform()
}

export async function bootNativeApp() {
  document.documentElement.classList.add(isNativeApp() ? 'native-app' : 'web-app')
  if (!isNativeApp()) return

  try {
    await StatusBar.setStyle({ style: Style.Dark })
    await StatusBar.setBackgroundColor({ color: '#f7f7f7' })
  } catch {
    // Status bar plugin is unavailable on some platforms.
  }

  App.addListener('backButton', ({ canGoBack }) => {
    if (!canGoBack) App.exitApp()
  })

  await SplashScreen.hide()
}
