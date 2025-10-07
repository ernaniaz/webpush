# Browser-side flow (JavaScript)

This document explains how the front-end pieces (`index.html`, `app.js`,
`service-worker.js`) cooperate to register a Push Subscription and react to
incoming Web Push messages.

---

## 1. `index.html`
Very small page with a **Subscribe** button and a script tag loading `app.js`.

---

## 2. `app.js`

### 2.1 VAPID key & helper
* `VAPID_PUBLIC_KEY` dynamic loaded from `vapid_public.key`).
* `urlBase64ToUint8Array()` converts base64url → `Uint8Array`.

### 2.2 Service-Worker registration
```js
navigator.serviceWorker.register('service-worker.js');
```
Returns a `ServiceWorkerRegistration` used later for push.

### 2.3 Subscribe workflow
1. Ask `Notification.requestPermission()`.
2. Call `registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })`.
3. POST the resulting JSON to `handle_subscription.php`.

### 2.4 Receiving messages while page is open
The page listens for `navigator.serviceWorker.addEventListener('message', …)`. The SW posts `command: 'pushReceived'` when it intercepts a push and finds an open window.

---

## 3. `service-worker.js`

### `push` event
* Parses `event.data.json()` for `title`, `body`, `icon`, `data`.
* Looks for client windows via `clients.matchAll()`.
  * If found → `postMessage()` + `focus()`.
  * Else → `showNotification()`.

### `notificationclick` event
* Closes notification and, if `data.url` present, opens it in a new tab.

---

## 4. Notes
* Must be served over HTTPS except `localhost`/`127.0.0.1`.
* `userVisibleOnly` required by spec.