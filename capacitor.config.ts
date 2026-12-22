import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.lugatup.app',
  appName: 'LugatUp',
  webDir: 'dist',
  backgroundColor: '#5b2528',
  android: {
    allowMixedContent: true,
  },
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#5b2528',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#f7f7f7',
    },
  },
}

export default config
