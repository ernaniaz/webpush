# Building the HTTP Request for Web Push Delivery

This guide details each cryptographic and HTTP step required to craft a valid
Web Push `POST` request.

---

## Prerequisites

* VAPID key-pair (P-256) – [RFC 8292](https://datatracker.ietf.org/doc/html/rfc8292)
* Browser `PushSubscription` – [Push API](https://www.w3.org/TR/push-api/)
* Payload ≤ 4 KB – encrypted per [RFC 8291](https://datatracker.ietf.org/doc/html/rfc8291) or legacy draft

---

## Crypto Steps

1. **Ephemeral key pair** `(serverPriv, serverPub)` ← P-256
2. **ECDH** shared secret ← `ECDH(userPub, serverPriv)`
3. **HKDF-SHA256** → IKM
4. Fresh 16-byte **salt**
5. HKDF to derive **CEK** (16 bytes) & **nonce** (12 bytes)
6. Pad plaintext (`aesgcm` vs `aes128gcm` rules)
7. **AES-128-GCM** encrypt → `cipher || tag`
8. For `aes128gcm` prepend _content-coding header_ `(salt||4096||dhLen||serverPub)`

---

## VAPID JWT

`Authorization: WebPush <jwt>` where `<jwt>` = ES-256 JWS with claims:

```json
{"aud":"https://push-service","exp":1696600000,"sub":"mailto:admin@example.com"}
```

---

## Headers Matrix

| Header | aes128gcm | aesgcm |
|--------|-----------|--------|
| `Authorization` | ✅ | ✅ |
| `Crypto-Key`    | `p256ecdsa=` | `dh=…;p256ecdsa=` |
| `Encryption`    | — | `salt=` |
| `Content-Encoding` | `aes128gcm` | `aesgcm` |
| `TTL`           | seconds | seconds |

Full specs: [RFC 8030](https://datatracker.ietf.org/doc/html/rfc8030), [RFC 8291](https://datatracker.ietf.org/doc/html/rfc8291), [RFC 8292](https://datatracker.ietf.org/doc/html/rfc8292).

---

## Response codes

| Status code | Description |
| ----------- | ----------- |
| `201` | Created. Request received and accepted. |
| `400` | Invalid request. Usually when headers are invalid or improperly formatted. |
| `404` | Not Found. The subscription is expired and can't be used. The application server should remove the client subscription data and wait for a renewal. |
| `410` | Gone. The subscription has expired. The application server should remove the client subscription data and wait for a renewal. |
| `413` | Payload size too large. The notification payload is too large. |
| `429` | Too many requests. The server is receiving too many requests for the same destination. |

---

## POST Example (FCM)

```http
POST /fcm/send/<token> HTTP/1.1
Host: fcm.googleapis.com
Authorization: WebPush eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.…
Crypto-Key: p256ecdsa=BD…
Content-Encoding: aes128gcm
TTL: 2419200
Content-Type: application/octet-stream
Content-Length: 145

<binary body>
```

---

## Further Reading
* RFC 8030: Generic Event Delivery Using HTTP/Push - <https://datatracker.ietf.org/doc/html/rfc8030>
* RFC 8291: Message Encryption for Web Push - <https://datatracker.ietf.org/doc/html/rfc8291>
* RFC 8292: VAPID - <https://datatracker.ietf.org/doc/html/rfc8292>
* W3C Push API Working Draft - <https://www.w3.org/TR/push-api/>
* Chrome Dev Guide – <https://developer.chrome.com/docs/web-platform/push-messaging/>
* MDN Push API – <https://developer.mozilla.org/en-US/docs/Web/API/Push_API>