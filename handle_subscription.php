<?php
/**
 * WebPush implementation in pure PHP.
 *
 * Simple script to create `subscription.json` with client payload when `POST`
 * request received, or to remove it on `DELETE` request.
 *
 * Author: Ernani Azevedo <azevedo@voipdomain.io>
 */

// If requested method is `DELETE`, remove subscription data:
if ( $_SERVER["REQUEST_METHOD"] == "DELETE")
{
  // If `subscription.json` is not writable, return 400:
  if ( ! is_writable ( "subscription.json"))
  {
    http_response_code ( 400);
    exit ();
  }
  // Force file removal and return 200:
  @unlink ( "subscription.json");
  http_response_code ( 200);
  exit ();
}

// If request method is `POST`, create/overwrite subscription data:
if ( $_SERVER["REQUEST_METHOD"] == "POST")
{
  // Get the subscription payload from the client-side:
  $payload = file_get_contents ( "php://input");

  // Store $subscription in your database (e.g., MySQL)
  // You'll need to store the endpoint, p256dh key, and auth key
  // Example (simplified):
  // $stmt = $pdo->prepare ( "INSERT INTO subscriptions (endpoint, p256dh, auth) VALUES (?, ?, ?)");
  // $stmt->execute ( array ( $subscription->endpoint, $subscription->keys->p256dh, $subscription->keys->auth));

  if ( $payload)
  {
    file_put_contents ( "subscription.json", $payload);
    http_response_code ( 200);
  } else {
    http_response_code ( 400);
  }
}
?>
