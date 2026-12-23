import { initializeApp, getApps } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';

function getFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;
  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

  if (!apiKey || !projectId || !messagingSenderId || !appId) {
    return null;
  }
  return {
    config: { apiKey, projectId, messagingSenderId, appId },
    vapidKey,
  };
}

export function isFcmConfigured() {
  return Boolean(getFirebaseConfig());
}

export async function registerFcmToken({ role = 'customer', userId = null, phone = null } = {}) {
  const fb = getFirebaseConfig();
  if (!fb) return { ok: false, reason: 'FCM_ENV_NOT_SET' };

  try {
    const supported = await isSupported();
    if (!supported || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return { ok: false, reason: 'UNSUPPORTED' };
    }

    const app = getApps().length ? getApps()[0] : initializeApp(fb.config);
    const messaging = getMessaging(app);
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');

    const token = await getToken(messaging, {
      vapidKey: fb.vapidKey || undefined,
      serviceWorkerRegistration: registration,
    });

    if (!token) return { ok: false, reason: 'NO_TOKEN' };

    await fetch('/api/fcm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'register',
        token,
        role,
        userId,
        phone,
      }),
    }).catch(() => {});

    return { ok: true, token };
  } catch (err) {
    return { ok: false, reason: err?.message || 'FCM_REGISTER_ERROR' };
  }
}

export async function subscribeForegroundFcm(onPayload) {
  const fb = getFirebaseConfig();
  if (!fb) return () => {};

  try {
    const supported = await isSupported();
    if (!supported) return () => {};
    const app = getApps().length ? getApps()[0] : initializeApp(fb.config);
    const messaging = getMessaging(app);
    return onMessage(messaging, (payload) => {
      onPayload?.(payload);
    });
  } catch {
    return () => {};
  }
}
