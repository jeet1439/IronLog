import { initializeApp } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const config = __FIREBASE_CONFIG__
export const firebaseReady = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId)
const app = firebaseReady ? initializeApp(config) : null
if (app && typeof window !== 'undefined') {
  isSupported().then(supported => {
    if (supported) getAnalytics(app)
  }).catch(error => console.warn('Firebase Analytics could not initialize.', error))
}
export const auth = app ? getAuth(app) : null
export const db = app ? getFirestore(app) : null
export const googleProvider = new GoogleAuthProvider()
export const googleClientId = __GOOGLE_CLIENT_ID__
