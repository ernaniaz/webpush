#!/usr/bin/env php
<?php
/**
 * WebPush implementation in pure PHP.
 *
 * Simple script to create `vapid_public.key` and `vapid_private.key` VAPID key
 * files.
 *
 * Author: Ernani Azevedo <azevedo@voipdomain.io>
 */

function generateVAPIDKeys ()
{
  $config = array (
    "private_key_type" => OPENSSL_KEYTYPE_EC,
    "curve_name" => "prime256v1"
  );
  if ( ! $res = openssl_pkey_new ( $config))
  {
    throw new Exception ( "The key pair cannot be created.");
  }
  if ( ! openssl_pkey_export ( $res, $privateKeyPem))
  {
    throw new Exception ( "The private key cannot be extracted.");
  }
  $keyDetails = openssl_pkey_get_details ( $res);
  if ( ! $keyDetails || ! isset ( $keyDetails["ec"]["x"]) || ! isset ( $keyDetails["ec"]["y"]) || ! isset ( $keyDetails["ec"]["d"]))
  {
    throw new Exception ( "The key details cannot be extracted.");
  }
  $publicKeyHex = "04" . bin2hex ( $keyDetails["ec"]["x"]) . bin2hex ( $keyDetails["ec"]["y"]);
  $publicKey = hex2bin ( $publicKeyHex);
  $publicKeyBase64 = rtrim ( strtr ( base64_encode ( $publicKey), "+/", "-_"), "=");
  $privateKeyBase64 = rtrim ( strtr ( base64_encode ( $keyDetails["ec"]["d"]), "+/", "-_"), "=");
  return array (
    "publicKey" => $publicKeyBase64,
    "privateKey" => $privateKeyBase64
  );
}

try
{
  $vapidKeys = generateVAPIDKeys ();
  file_put_contents ( "vapid_private.key", $vapidKeys["privateKey"]);
  chmod ( "vapid_private.key", 0600);
  file_put_contents ( "vapid_public.key", $vapidKeys["publicKey"]);
  echo "Keys generated to \"vapid_public.key\" and \"valid_private.key\" files!\n";
} catch ( Exception $e) {
  trigger_error ( $e->getMessage ());
}
?>
