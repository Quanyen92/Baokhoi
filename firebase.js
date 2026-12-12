import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

export const FIREBASE_CONFIG = {
  apiKey: 'DÁN_API_KEY', authDomain: 'quandeptrai-92ba6.firebaseapp.com',
  projectId: 'quandeptrai-92ba6', appId: 'DÁN_APP_ID' }
const app = initializeApp(FIREBASE_CONFIG)
export const auth = getAuth(app)
export const db = getFirestore(app)
