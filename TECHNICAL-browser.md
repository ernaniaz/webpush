# How Browsers Handle Web Push

This primer covers the browser side: APIs, push services, and spec links.

---

## Core Specifications
* Push API – <https://w3c.github.io/push-api/>
* Web Notifications – <https://w3c.github.io/notifications/>
* Service Workers – <https://w3c.github.io/ServiceWorker/>

---

## WebPush Overview

```mermaid
sequenceDiagram
    participant UA as User Agent
    participant PS as Push Service
    participant AS as Application Server

    UA ->> PS: Subscribe
    UA ->> AS: Distribute Push Resource
    loop keep-alive
       PS <<-->> UA: Monitor
    end
    AS ->> PS: Push Message
    PS ->> UA: Push Message
```
WebPush architecture (from RFC8030).

---

## Vendor Push Services

| Engine | Endpoint host | Cloud service |
|--------|---------------|---------------|
| Chromium family | `fcm.googleapis.com` | Firebase Cloud Messaging |
| Firefox | `push.services.mozilla.com` | Mozilla Push Service |
| Safari / WebKit | `api.push.apple.com` | Apple Push Notification (APNs) |

Each `PushSubscription.endpoint` embeds one of these hosts.

---

## Delivery Path
1. Application server POSTs encrypted payload to push service.
2. Push service queues message.
3. Browser maintains a long-lived socket; when online, receives and dispatches a **`push`** event to the origin’s Service-Worker.
4. Service-Worker decides whether to update windows (`postMessage`) or call `showNotification()`.

---

## Browser compatibility

| Chrome ≥60 | Firefox ≥134 | Safari ≥16 | Opera ≥47 | Edge ≥17 | Chrome Android ≥60 | Firefox Android ≥134 | Opera Android ≥44 | Safari iOS ≥16.4 | Samsung Internet ≥4| WebView Android | WebView iOS |
|------------|--------------|------------|-----------|---------|--------------------|----------------------|------------------|------------------|---------------------|------------------|-----------|
| ✔︎ | ✔︎ | ✔︎ * | ✔︎ | ✔︎ | ✔︎ | ✔︎ | ✔︎ | ✔︎ * | ✔︎ | - | - |

Notes:
1. Safari: Supported on macOS Ventura and later.
2. Safari iOS: Supported in web apps saved to the home screen.

---

## Official Docs
* Chrome – <https://developer.chrome.com/docs/web-platform/push-messaging/>
* Firefox – <https://developer.mozilla.org/en-US/docs/Web/API/Push_API>
* Safari – <https://developer.apple.com/documentation/safari-web-extensions/creating_web_push_notifications_in_safari>
* Edge – identical to Chrome docs

---

## Debugging URLs
* Chrome: `chrome://serviceworker-internals`
* Firefox: `about:debugging#/runtime/this-firefox`
* Safari: Develop ▶ Service Workers