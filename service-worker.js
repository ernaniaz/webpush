self.addEventListener ( 'push', function ( event)
{
  const data = event.data ? event.data.json () : 'no payload';
  console.log ( 'Push received with payload:', data);

  const title = data.title || 'Web Push Notification';
  const options =
  {
    body: data.body || 'You have a new message!',
    icon: data.icon || '/icon.png',
    data: {
      url: data.url || '/',
      payload: data
    }
  };

  const promiseChain = clients.matchAll (
  {
    type: 'window',
    includeUncontrolled: true
  }).then ( function ( windowClients) {
    let pageFound = false;
    for ( let i = 0; i < windowClients.length; i++)
    {
      const windowClient = windowClients[i];
      if ( windowClient.url.includes ( '/'))
      {
        console.log ( 'Found open page, posting message and switching tab.');
        windowClient.postMessage (
        {
          command: 'pushReceived',
          data: data
        });
        return windowClient.focus ();
      }
    }

    // No matching page found, display a notification instead
    console.log ( 'No open page found, showing notification.');
    return self.registration.showNotification ( title, options);
  });

  event.waitUntil ( promiseChain);
});

self.addEventListener ( 'notificationclick', function ( event)
{
  event.notification.close ();
  const clickData = event.notification.data || {};
  const urlToOpen = clickData.url || '/';

  event.waitUntil (
    clients.matchAll ({ type: 'window', includeUncontrolled: true }).then ( function ( windowClients)
    {
      for ( let i = 0; i < windowClients.length; i++)
      {
        const client = windowClients[i];
        if ( client.url.includes ( urlToOpen))
        {
          client.postMessage ({ command: 'notificationClick', data: clickData.payload || {} });
          return client.focus ();
        }
      }
      // No window, open new.
      return clients.openWindow ( urlToOpen);
    })
  );
});
