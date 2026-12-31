import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import {
  DEFAULT_WEB_CMS,
  FIREBASE_PROJECT_ID,
  PUBLIC_CMS_COLLECTION,
  PUBLIC_CMS_DOC_ID,
  mergeWebCmsConfig
} from '../config/webCmsDefaults';

const LOCAL_CACHE_KEY = 'seryver_web_cms_v1';

export function getPublicCmsRestUrl() {
  return `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/${PUBLIC_CMS_COLLECTION}/${PUBLIC_CMS_DOC_ID}`;
}

export async function checkPublicWebCmsStatus() {
  try {
    const res = await fetch(getPublicCmsRestUrl(), { method: 'GET', cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      const hasPayload = Boolean(json?.fields?.payloadJson?.stringValue);
      return { readable: true, hasPayload, status: res.status };
    }
    return { readable: false, hasPayload: false, status: res.status };
  } catch (err) {
    return { readable: false, hasPayload: false, status: 0, error: err?.message || 'Sin conexión' };
  }
}

export async function loadWebCmsConfig(accountId = 'SERYVER-admin') {
  let localFallback = null;
  try {
    const cached = localStorage.getItem(LOCAL_CACHE_KEY);
    if (cached) localFallback = mergeWebCmsConfig(JSON.parse(cached));
  } catch {
    // ignore storage errors
  }

  try {
    const publicSnap = await getDoc(doc(db, PUBLIC_CMS_COLLECTION, PUBLIC_CMS_DOC_ID));
    if (publicSnap.exists() && publicSnap.data()?.payloadJson) {
      const parsed = mergeWebCmsConfig(JSON.parse(publicSnap.data().payloadJson));
      try { localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(parsed)); } catch { /* ignore storage errors */ }
      return { config: parsed, source: 'public_firestore' };
    }
  } catch {
    // fall through to private account doc
  }

  try {
    const privateSnap = await getDoc(doc(db, 'accounts', accountId, 'cms', PUBLIC_CMS_DOC_ID));
    if (privateSnap.exists() && privateSnap.data()?.payloadJson) {
      const parsed = mergeWebCmsConfig(JSON.parse(privateSnap.data().payloadJson));
      try { localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(parsed)); } catch { /* ignore storage errors */ }
      return { config: parsed, source: 'private_firestore' };
    }
  } catch {
    // fall through to local cache / default
  }

  return {
    config: localFallback || mergeWebCmsConfig(DEFAULT_WEB_CMS),
    source: localFallback ? 'local_cache' : 'defaults'
  };
}

export async function publishWebCmsConfig(accountId = 'SERYVER-admin', rawConfig) {
  const stamped = mergeWebCmsConfig({
    ...rawConfig,
    updatedAt: new Date().toISOString()
  });
  const payloadJson = JSON.stringify(stamped);

  try {
    localStorage.setItem(LOCAL_CACHE_KEY, payloadJson);
  } catch {
    // ignore quota errors
  }

  let savedPrivate = false;
  let publishedPublic = false;
  let errorMessage = '';

  try {
    await setDoc(doc(db, 'accounts', accountId, 'cms', PUBLIC_CMS_DOC_ID), {
      payloadJson,
      updatedAt: stamped.updatedAt
    });
    savedPrivate = true;
  } catch (err) {
    errorMessage = err?.message || 'No se pudo guardar en tu cuenta privada.';
  }

  try {
    await setDoc(doc(db, PUBLIC_CMS_COLLECTION, PUBLIC_CMS_DOC_ID), {
      payloadJson,
      updatedAt: stamped.updatedAt
    });
    publishedPublic = true;
  } catch (err) {
    if (!errorMessage) errorMessage = err?.message || 'No se pudo escribir en publicSite.';
  }

  const publicCheck = await checkPublicWebCmsStatus();

  return {
    config: stamped,
    savedPrivate,
    publishedPublic,
    publicReadable: publicCheck.readable,
    publicStatus: publicCheck.status,
    error: errorMessage
  };
}

export function compressImageFileToDataUrl(file, maxWidth = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no soportado.'));
      img.onload = () => {
        const ratio = Math.min(1, maxWidth / Math.max(img.width, 1));
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
