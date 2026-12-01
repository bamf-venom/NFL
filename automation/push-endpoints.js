// ==================== NFL POINTS - Push-Adressen pruefen ====================
// Die Push-Adresse (endpoint) eines Abos schreibt der Browser des Spielers in sein Nutzer-Dokument; die
// Skripte send-bet-reminders.js und notify-new-version.js schicken dann vom GitHub-Runner aus eine
// Anfrage an genau diese Adresse. Ein Spieler koennte dort jede beliebige Adresse eintragen (die Anfrage
// ginge dann an ein Ziel seiner Wahl). Deshalb wird nur an die Adressen der bekannten Push-Dienste der
// Browser gesendet: Chrome/Edge/Opera/Samsung (FCM), Firefox, Windows (WNS), Safari/iOS (Apple).

const ALLOWED_HOST_SUFFIXES = [
  'fcm.googleapis.com',
  'push.services.mozilla.com',
  'notify.windows.com',
  'push.apple.com',
];

function isAllowedPushEndpoint(endpoint) {
  try {
    const url = new URL(endpoint);
    if (url.protocol !== 'https:' || url.username || url.password) return false;
    if (url.port && url.port !== '443') return false;
    const host = url.hostname.toLowerCase();
    return ALLOWED_HOST_SUFFIXES.some(suffix => host === suffix || host.endsWith('.' + suffix));
  } catch (e) {
    return false;
  }
}

// Liefert die NORMALISIERTE Adresse (url.href) oder null. Genau diese Adresse muss an web-push gehen:
// web-push zerlegt den Text mit dem aelteren url.parse(). Bei verstuemmelten Formen wie
// "https:/fcm.googleapis.com/x" (nur ein Schraegstrich) findet es keinen Host und sendet dann an
// localhost:443, obwohl die Pruefung oben (URL-Standard) den Host fcm.googleapis.com sieht.
function normalizePushEndpoint(endpoint) {
  if (typeof endpoint !== 'string' || endpoint.length > 1000 || !isAllowedPushEndpoint(endpoint)) return null;
  return new URL(endpoint).href;
}

module.exports = { isAllowedPushEndpoint, normalizePushEndpoint };
