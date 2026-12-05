import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/firebase/')) return 'firebase'
            if (id.includes('node_modules/lucide-react/')) return 'icons'
            if (id.includes('node_modules/react')) return 'react-vendor'
          },
        },
      },
    },
    define: {
      __FIREBASE_CONFIG__: JSON.stringify({
        apiKey: env.apiKey || env.VITE_FIREBASE_API_KEY,
        authDomain: env.authDomain || env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: env.projectId || env.VITE_FIREBASE_PROJECT_ID,
        storageBucket: env.storageBucket || env.VITE_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: env.messagingSenderId || env.VITE_FIREBASE_MESSAGING_SENDER_ID,
        appId: env.appId || env.VITE_FIREBASE_APP_ID,
        measurementId: env.measurementId || env.VITE_FIREBASE_MEASUREMENT_ID,
      }),
      __GOOGLE_CLIENT_ID__: JSON.stringify(env.web_client_id || env.VITE_GOOGLE_CLIENT_ID || ''),
    },
  }
})
