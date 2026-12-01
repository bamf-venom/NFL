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

module.exports = { isAllowedPushEndpoint };
