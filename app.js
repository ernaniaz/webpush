let VAPID_PUBLIC_KEY = null;

function urlBase64ToUint8Array ( base64String)
{
  const padding = '=' . repeat ( ( 4 - base64String.length % 4) % 4);
  const base64 = ( base64String + padding).replace ( /-/g, '+').replace ( /_/g, '/');

  const rawData = window.atob ( base64);
  const outputArray = new Uint8Array ( rawData.length);
  for ( let i = 0; i < rawData.length; ++i)
  {
    outputArray[i] = rawData.charCodeAt ( i);
  }
  return outputArray;
}

const subscribeButton = document.getElementById ( 'subscribeButton');
const swStatusEl = document.getElementById ( 'swStatus');
const subStatusEl = document.getElementById ( 'subStatus');
const logArea = document.getElementById ( 'notificationData');
logArea.value = '';

let currentRegistration = null;
let isSubscribed = false;
let hasLoggedSWRegistered = false;

function updateButton ( subscribed)
{
  subscribeButton.textContent = subscribed ? 'Unsubscribe' : 'Subscribe';
  subscribeButton.classList.toggle ( 'unsubscribe', subscribed);
}

async function unsubscribeAndRemoveSW ()
{
  try
  {
    if ( ! currentRegistration)
    {
      currentRegistration = await navigator.serviceWorker.ready;
    }
    const sub = await currentRegistration.pushManager.getSubscription ();
    if ( sub)
    {
      await sub.unsubscribe ();
      log ( 'Push subscription removed.');
      // Inform backend (optional, uses DELETE)
      fetch ( 'handle_subscription.php',
      {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify ( sub)
      });
    }
    const unreg = await currentRegistration.unregister ();
    log ( 'Service Worker unregistered: ' + unreg);
    swStatusEl.textContent = 'No';
    subStatusEl.textContent = 'No';
    isSubscribed = false;
    updateButton ( false);
    currentRegistration = null;
    hasLoggedSWRegistered = false;
  } catch ( err) {
    log ( 'Error during unsubscribe/unregister: ' + err);
  }
}

async function getSWRegistration ()
{
  if ( currentRegistration)
  {
    return currentRegistration;
  }
  const existing = await navigator.serviceWorker.getRegistration ();
  if ( existing)
  {
    currentRegistration = existing;
    return existing;
  }
  const reg = await navigator.serviceWorker.register ( 'service-worker.js');
  if ( ! hasLoggedSWRegistered)
  {
    log ( 'Service Worker registered successfully.');
    hasLoggedSWRegistered = true;
  }
  swStatusEl.textContent = 'Yes';
  currentRegistration = reg;
  return reg;
}

function log ( msg)
{
  console.log ( msg);
  logArea.value += typeof msg === 'string' ? msg + "\n" : JSON.stringify ( msg, null, 2) + "\n";
  logArea.scrollTop = logArea.scrollHeight;
}

if ( 'serviceWorker' in navigator)
{
  window.addEventListener ( 'load', () =>
  {
    navigator.serviceWorker.getRegistration ().then ( async ( reg) =>
    {
      if ( reg)
      {
        currentRegistration = reg;
        swStatusEl.textContent = 'Yes';
        // Check subscription status immediately
        const sub = await reg.pushManager.getSubscription ();
        isSubscribed = !!sub;
        subStatusEl.textContent = isSubscribed ? 'Yes' : 'No';
        updateButton ( isSubscribed);
        if ( ! hasLoggedSWRegistered)
        {
          log ( 'Service Worker already registered.');
          hasLoggedSWRegistered = true;
        }
      } else {
        swStatusEl.textContent = 'No';
        subStatusEl.textContent = 'No';
        updateButton ( false);
      }
    });

    navigator.serviceWorker.addEventListener ( 'message', ( event) =>
    {
      if ( event.data && event.data.command === 'pushReceived')
      {
        log ( 'Received message from Service Worker:');
        log ( event.data.data);
      }
    });
  });

  subscribeButton.addEventListener ( 'click', () =>
  {
    if ( isSubscribed)
    {
      // Already subscribed -> act as Unsubscribe
      unsubscribeAndRemoveSW ();
      return;
    }
    console.log ( 'Requesting notification permission...');
    Notification.requestPermission ().then ( permission =>
    {
      console.log ( 'Permission: ' + permission);
      if ( permission === 'granted')
      {
        getSWRegistration().then ( registration =>
        {
          console.log ( 'Service worker ready!');
          const options =
          {
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array ( VAPID_PUBLIC_KEY)
          };

          console.log ( 'Registering subscription with options:', options);
          registration.pushManager.subscribe ( options).then ( subscription =>
          {
            log ( 'Push subscription successful:');
            log ( subscription);
            subStatusEl.textContent = 'Yes';
            isSubscribed = true;
            updateButton ( true);
            fetch ( 'handle_subscription.php',
            {
              method: 'POST',
              headers:
              {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify ( subscription)
            });
          });
        });
      }
    });
  });

  subscribeButton.disabled = true; // disabled until key loaded

  fetch ( 'vapid_public.key').then ( r => r.text ()).then ( text =>
  {
    VAPID_PUBLIC_KEY = text.trim ();
    subscribeButton.disabled = false;
  }).catch ( err => {
    log ( 'Failed to load VAPID public key: ' + err);
  });
}
