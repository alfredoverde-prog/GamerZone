import { getApps, initializeApp } from 'firebase/app'
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseApp = getApps().length
  ? getApps()[0]
  : initializeApp(firebaseConfig)

if (import.meta.env.DEV) {
  initializeAppCheck(firebaseApp, {
    provider: new ReCaptchaV3Provider('debug'),
    isTokenAutoRefreshEnabled: true,
  })
}