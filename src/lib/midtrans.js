const SNAP_SANDBOX_URL = 'https://app.sandbox.midtrans.com/snap/snap.js';
const clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY;

let snapLoadPromise = null;

export const isMidtransConfigured = Boolean(clientKey);

export function loadMidtransSnap() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Snap hanya dapat dijalankan di browser.'));
  }

  if (window.snap) {
    return Promise.resolve(window.snap);
  }

  if (!clientKey) {
    return Promise.reject(
      new Error('VITE_MIDTRANS_CLIENT_KEY belum dikonfigurasi di .env.')
    );
  }

  if (!snapLoadPromise) {
    snapLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SNAP_SANDBOX_URL;
      script.setAttribute('data-client-key', clientKey);
      script.async = true;
      script.onload = () => {
        if (window.snap) {
          resolve(window.snap);
        } else {
          reject(new Error('Skrip Midtrans Snap termuat tetapi window.snap tidak tersedia.'));
        }
      };
      script.onerror = () => {
        snapLoadPromise = null;
        reject(new Error('Gagal memuat skrip Midtrans Snap Sandbox.'));
      };
      document.head.appendChild(script);
    });
  }

  return snapLoadPromise;
}

export async function openSnapPopup(snapToken, callbacks = {}) {
  const snap = await loadMidtransSnap();
  snap.pay(snapToken, {
    onSuccess: callbacks.onSuccess,
    onPending: callbacks.onPending,
    onError: callbacks.onError,
    onClose: callbacks.onClose,
  });
}
