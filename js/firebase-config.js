// ==================== FIREBASE CONFIGURATION ====================
// Firebase SDK Version 10.7.1 - Compat Mode - OPTIMIZED
// ===============================================================

const firebaseConfig = {
  apiKey: "AIzaSyBhhPFVV_cyH5kPMVFM55gpeMvCms8-l9U",
  authDomain: "projekt1-95e74.firebaseapp.com",
  projectId: "projekt1-95e74",
  storageBucket: "projekt1-95e74.firebasestorage.app",
  messagingSenderId: "204324789350",
  appId: "1:204324789350:web:c54182f94b57a8e5a521a7",
  measurementId: "G-ZXV5PPJR04"
};

Object.assign(TRANSLATIONS.de, {
  error_not_logged_in: 'Nicht angemeldet', error_user_data_not_found: 'Benutzerdaten nicht gefunden',
  error_no_email_found: 'Keine E-Mail-Adresse gefunden',
  error_username_min_length: 'Benutzername muss mindestens 2 Zeichen haben',
  error_username_max_length: 'Benutzername darf höchstens 30 Zeichen haben',
  error_already_bet: 'Du hast bereits auf dieses Spiel gewettet', error_game_not_found: 'Spiel nicht gefunden',
  error_betting_closed_place: 'Die Tipp-Sperrfrist ist erreicht. Wette kann nicht mehr platziert werden.',
  error_bet_not_found: 'Wette nicht gefunden',
  error_delete_own_bets_only: 'Du kannst nur deine eigenen Wetten löschen',
  error_betting_closed_delete: 'Die Tipp-Sperrfrist ist erreicht. Wette kann nicht mehr gelöscht werden.',
  error_invalid_invite_code: 'Ungültiger Einladungscode',
  error_already_group_member: 'Du bist bereits Mitglied dieser Gruppe',
  error_admin_cant_leave_group: 'Als Admin kannst du die Gruppe nicht verlassen. Lösche sie stattdessen.',
  error_only_admin_remove_members: 'Nur der Admin kann Mitglieder entfernen',
  error_cant_remove_self: 'Du kannst dich nicht selbst entfernen',
  error_only_admin_delete_group: 'Nur der Admin kann die Gruppe löschen',
  error_group_not_found: 'Gruppe nicht gefunden',
  error_only_admin_rename_group: 'Nur der Admin kann den Gruppennamen ändern',
  error_group_name_min_length: 'Gruppenname muss mindestens 2 Zeichen haben',
  error_group_name_max_length: 'Gruppenname darf höchstens 50 Zeichen haben',
  error_push_not_supported: 'Dein Browser unterstützt leider keine Push-Benachrichtigungen',
  error_push_permission_denied: 'Benachrichtigungen wurden nicht erlaubt. Du kannst das in den Browser-/App-Einstellungen ändern.',
  error_delete_relogin: 'Aus Sicherheitsgründen ist dafür eine frische Anmeldung nötig. Bitte melde dich kurz ab und wieder an und lösche dein Konto danach direkt. Es wurde nichts gelöscht.',
  error_delete_account_failed: 'Das Konto konnte nicht gelöscht werden. Es wurde nichts gelöscht - bitte versuche es später noch einmal.',
  error_delete_account_incomplete: 'Das Löschen deines Kontos wurde nur teilweise abgeschlossen. Bitte melde dich beim Admin, damit der Rest entfernt wird.'
});
Object.assign(TRANSLATIONS.en, {
  error_not_logged_in: 'Not logged in', error_user_data_not_found: 'User data not found',
  error_no_email_found: 'No email address found',
  error_username_min_length: 'Username must be at least 2 characters',
  error_username_max_length: 'Username must be at most 30 characters',
  error_already_bet: 'You have already bet on this game', error_game_not_found: 'Game not found',
  error_betting_closed_place: 'The betting deadline has passed. The bet can no longer be placed.',
  error_bet_not_found: 'Bet not found',
  error_delete_own_bets_only: 'You can only delete your own bets',
  error_betting_closed_delete: 'The betting deadline has passed. The bet can no longer be deleted.',
  error_invalid_invite_code: 'Invalid invite code',
  error_already_group_member: 'You are already a member of this group',
  error_admin_cant_leave_group: 'As admin you cannot leave the group. Delete it instead.',
  error_only_admin_remove_members: 'Only the admin can remove members',
  error_cant_remove_self: 'You cannot remove yourself',
  error_only_admin_delete_group: 'Only the admin can delete the group',
  error_group_not_found: 'Group not found',
  error_only_admin_rename_group: 'Only the admin can change the group name',
  error_group_name_min_length: 'Group name must be at least 2 characters',
  error_group_name_max_length: 'Group name must be at most 50 characters',
  error_push_not_supported: 'Your browser does not support push notifications',
  error_push_permission_denied: 'Notifications were not allowed. You can change this in your browser/app settings.',
  error_delete_relogin: 'For security reasons this needs a fresh login. Please log out and log back in, then delete your account right away. Nothing was deleted.',
  error_delete_account_failed: 'Your account could not be deleted. Nothing was deleted - please try again later.',
  error_delete_account_incomplete: 'Deleting your account was only partly completed. Please contact the admin so the rest can be removed.'
});

// ==================== PERFORMANCE CACHE ====================
// Games-Caching läuft über eigene, saison-fähige Strukturen (siehe
// finishedGamesCache/gamesCombinedCache weiter unten), nicht über dataCache.
// TTLs bewusst grosszuegig, seit die localStorage-Schicht (unten) sie auch
// über Seitenwechsel hinweg gültig hält - eigene Wetten/Gruppen ändern sich
// selten spontan von aussen, und jede Aktion die sie ändert (Wette
// platzieren/löschen, Gruppe beitreten/verlassen, Profil bearbeiten)
// invalidiert den jeweiligen Cache ohnehin sofort explizit.
const dataCache = {
  leaderboard: { data: null, timestamp: 0, ttl: 60000 }, // 60 Sekunden
  userBets: { data: null, timestamp: 0, ttl: 60000 }, // 60 Sekunden (vorher 15s)
  groups: { data: null, timestamp: 0, ttl: 60000 }, // 60 Sekunden (vorher 30s)
  currentUser: { data: null, timestamp: 0, ttl: 60000 } // 60 Sekunden
};

// ==================== LOCALSTORAGE-PERSISTENZ ====================
// Ohne SPA-Routing wird bei jedem Seitenwechsel dieses komplette Script neu
// geladen und alle Caches oben sind wieder leer - jeder Klick auf eine andere
// Seite hat dadurch praktisch alles neu von Firestore geholt, auch wenn es
// Sekunden vorher schon geladen wurde. Das war der Hauptgrund für das
// Firestore-Kontingent-Problem vom 21.09.2026 (siehe Obsidian: Sicherheit.md).
// localStorage übersteht Seitenwechsel und dient hier als zweite Schicht
// hinter dem In-Memory-Cache - gleiche TTLs, nur mit größerer Reichweite.
const LS_PREFIX = 'nflp_cache_';

function lsRead(key) {
  try {
    const raw = localStorage.getItem(LS_PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function lsWrite(key, value) {
  try {
    localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    // z.B. Safari Privatmodus oder voller Speicher - Cache ist nur eine
    // Optimierung, darf den eigentlichen Ablauf nie blockieren
  }
}

function lsRemove(key) {
  try {
    localStorage.removeItem(LS_PREFIX + key);
  } catch (e) {}
}

function lsRemovePrefix(prefix) {
  try {
    const full = LS_PREFIX + prefix;
    Object.keys(localStorage)
      .filter(k => k.startsWith(full))
      .forEach(k => localStorage.removeItem(k));
  } catch (e) {}
}

// 'leaderboard' ist global, 'userBets'/'groups' gehören zum eingeloggten
// Nutzer - deshalb pro Nutzer (uid) getrennt speichern, damit auf einem
// gemeinsam genutzten Browser nicht die Wetten/Gruppen des vorherigen
// Nutzers sichtbar werden
function dataCacheStorageKey(key) {
  if (key === 'leaderboard') return 'leaderboard';
  if (key === 'userBets' || key === 'groups' || key === 'currentUser') {
    const uid = auth && auth.currentUser && auth.currentUser.uid;
    return uid ? `${key}_${uid}` : null;
  }
  return null;
}

// Cache helper functions
function getCachedData(key) {
  const cache = dataCache[key];
  if (cache && cache.data && (Date.now() - cache.timestamp) < cache.ttl) {
    return cache.data;
  }

  // In-Memory-Cache leer (z.B. nach Seitenwechsel) - in localStorage nachsehen,
  // bevor Firestore gefragt wird
  const storageKey = dataCacheStorageKey(key);
  if (cache && storageKey) {
    const persisted = lsRead(storageKey);
    if (persisted && (Date.now() - persisted.timestamp) < cache.ttl) {
      cache.data = persisted.data;
      cache.timestamp = persisted.timestamp;
      return persisted.data;
    }
  }
  return null;
}

function setCachedData(key, data) {
  if (dataCache[key]) {
    dataCache[key].data = data;
    dataCache[key].timestamp = Date.now();

    const storageKey = dataCacheStorageKey(key);
    if (storageKey) {
      lsWrite(storageKey, { data, timestamp: dataCache[key].timestamp });
    }
  }
}

function invalidateCache(key) {
  if (key) {
    if (dataCache[key]) {
      dataCache[key].data = null;
      dataCache[key].timestamp = 0;
    }
    const storageKey = dataCacheStorageKey(key);
    if (storageKey) lsRemove(storageKey);
  } else {
    // Invalidate all
    Object.keys(dataCache).forEach(k => {
      dataCache[k].data = null;
      dataCache[k].timestamp = 0;
      const storageKey = dataCacheStorageKey(k);
      if (storageKey) lsRemove(storageKey);
    });
  }
}

// ==================== DEBUG MODE ====================
const DEBUG_MODE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

function debugLog(...args) {
  if (DEBUG_MODE) {
    console.log(...args);
  }
}

// ==================== FIREBASE INITIALIZATION ====================
let app, auth, db;
let firebaseReady = false;
let firebaseReadyCallbacks = [];
// Promise, die auflöst sobald setPersistence() wirklich fertig ist - auth.js
// wartet darauf, bevor onAuthStateChanged registriert wird (siehe Kommentar
// bei setPersistence() unten für den Grund)
let authPersistenceReady = null;

function onFirebaseReady(callback) {
  if (firebaseReady) {
    callback();
  } else {
    firebaseReadyCallbacks.push(callback);
  }
}

function initializeFirebase() {
  // Wird von mehreren Stellen aufgerufen (Inline-Script in der HTML + jede
  // page.js selbst) - beim zweiten Aufruf würde db.settings() werfen, da
  // Firestore schon gestartet ist. Einfach überspringen, wenn schon bereit.
  if (firebaseReady) {
    return true;
  }

  if (typeof firebase !== 'undefined') {
    try {
      // Prüfen ob schon initialisiert
      if (firebase.apps.length === 0) {
        app = firebase.initializeApp(firebaseConfig);
      } else {
        app = firebase.apps[0];
      }
      // Räumt übermäßig angesammelte groupBets-Cache-Einträge auf (siehe
      // pruneGroupBetsCacheIfNeeded weiter unten) - läuft bei JEDEM Start,
      // nicht erst beim nächsten Schreibvorgang, damit bereits bestehender
      // Speicher-Überschuss (der Firebase Auths eigene Sitzungsdaten beim
      // Schreiben stören kann) auch ohne manuellen "Cache leeren"-Klick
      // behoben wird. Läuft VOR setPersistence, damit Firebase Auth danach
      // möglichst viel freien Speicher vorfindet.
      pruneGroupBetsCacheIfNeeded();
      cleanupObsoleteGameCaches();

      auth = firebase.auth();

      // WICHTIG (2026-09-23): war kurzzeitig auf einen per dynamic import()
      // nachgeladenen, MODULAREN browserLocalPersistence umgestellt (in der
      // Annahme, dass IndexedDB - was Compat-LOCAL tatsächlich nutzt, siehe
      // Datenbank "firebaseLocalStorageDb" - in der installierten Android-App
      // nicht zuverlässig übersteht). Nach dieser Umstellung trat aber ein
      // NEUES, reproduzierbares Symptom auf: der Auth-Schlüssel war beim
      // Laden noch da, verschwand aber WÄHREND Firebase's eigener
      // Initialisierung wieder (bestätigt über mehrere sauber getestete
      // Läufe). Vermutung: das Mischen von Compat- und modularer SDK auf
      // derselben Auth-Instanz für die Persistenz-Umstellung hat einen
      // internen Migrations-Konflikt ausgelöst statt das Problem zu lösen.
      // Zurückgerollt auf die einfache, gut getestete Compat-API - das
      // eigentliche Problem war vermutlich ohnehin der jetzt behobene
      // Service-Worker-Cache-Bug (sw.js, Browser-HTTP-Cache wurde nicht
      // umgangen), der frühere Testergebnisse verfälscht haben könnte.
      authPersistenceReady = auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch((err) => {
        debugLog('Auth-Persistenz konnte nicht gesetzt werden:', err.code);
      });

      db = firebase.firestore();
      
      // Firestore Settings für bessere Performance
      db.settings({
        cacheSizeBytes: firebase.firestore.CACHE_SIZE_UNLIMITED
      });
      
      // Enable offline persistence (non-blocking)
      db.enablePersistence({ synchronizeTabs: true }).catch((err) => {
        if (err.code === 'failed-precondition') {
          debugLog('Firestore persistence: Multiple tabs open');
        } else if (err.code === 'unimplemented') {
          debugLog('Firestore persistence not available');
        }
      });
      
      debugLog('✅ Firebase initialized successfully');
      
      // Mark as ready and run callbacks
      firebaseReady = true;
      firebaseReadyCallbacks.forEach(cb => cb());
      firebaseReadyCallbacks = [];
      
      // Debug tests only in development
      if (DEBUG_MODE) {
        setTimeout(() => testFirestoreConnection(), 1000);
      }
      
      return true;
    } catch (error) {
      console.error('❌ Firebase initialization error:', error);
      return false;
    }
  }
  console.error('❌ Firebase SDK not loaded');
  return false;
}

// Debug function - only runs in DEBUG_MODE
async function testFirestoreConnection() {
  if (!DEBUG_MODE) return;
  
  try {
    debugLog('🔍 Testing Firestore connection...');
    const user = auth.currentUser;
    debugLog('👤 Auth User:', user ? user.uid : 'NOT LOGGED IN');
  } catch (error) {
    debugLog('❌ Firestore Test Error:', error.code);
  }
}

// ==================== FIRESTORE COLLECTIONS ====================
const collections = {
  users: () => db.collection('users'),
  games: () => db.collection('games'),
  bets: () => db.collection('bets'),
  groups: () => db.collection('groups'),
};

// ==================== PUSH-BENACHRICHTIGUNGEN (Wett-Erinnerung) ====================
// Speichert die Push-Subscription eines Geräts unter
// users/{uid}/push_subscriptions/{hash der endpoint-URL} - der Hash sorgt
// dafür, dass ein erneutes Abonnieren desselben Geräts den bestehenden
// Eintrag überschreibt statt Duplikate anzulegen. Versand läuft serverseitig
// über automation/send-bet-reminders.js (Firebase Admin SDK, GitHub Actions).
async function hashPushEndpoint(endpoint) {
  const data = new TextEncoder().encode(endpoint);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map(char => char.charCodeAt(0)));
}

// navigator.serviceWorker.ready hängt sich für immer auf, wenn die
// Registrierung (siehe main.js, läuft auf 'load') aus irgendeinem Grund nie
// abschließt - Timeout verhindert, dass der Status-Check dann ewig lädt
function getServiceWorkerRegistration(timeoutMs = 5000) {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Service Worker Timeout')), timeoutMs)),
  ]);
}

// Fragt Benachrichtigungs-Erlaubnis an und abonniert Push-Erinnerungen für
// dieses Gerät. Wirft eine sprechende Fehlermeldung, wenn der Nutzer ablehnt
// oder der Browser Push nicht unterstützt (z.B. iOS Safari außerhalb der
// installierten PWA).
async function firebaseSubscribeToPush() {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));

  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    throw new Error(t('error_push_not_supported'));
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error(t('error_push_permission_denied'));
  }

  const registration = await getServiceWorkerRegistration();
  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
  }

  const subJson = subscription.toJSON();
  const subId = await hashPushEndpoint(subJson.endpoint);

  await db.collection('users').doc(user.uid).collection('push_subscriptions').doc(subId).set({
    endpoint: subJson.endpoint,
    keys: subJson.keys,
    created_at: firebase.firestore.FieldValue.serverTimestamp(),
  });
}

// Deabonniert Push für dieses Gerät und entfernt den Firestore-Eintrag
async function firebaseUnsubscribeFromPush() {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  if (!('serviceWorker' in navigator)) return;

  const registration = await getServiceWorkerRegistration().catch(() => null);
  if (!registration) return;

  const subscription = await registration.pushManager.getSubscription();
  if (!subscription) return;

  const subJson = subscription.toJSON();
  const subId = await hashPushEndpoint(subJson.endpoint);
  await subscription.unsubscribe();
  await db.collection('users').doc(user.uid).collection('push_subscriptions').doc(subId).delete().catch(() => {});
}

// Prüft ob dieses Gerät aktuell für Push-Erinnerungen abonniert ist (für den
// Toggle-Zustand in den Einstellungen)
async function firebaseGetPushSubscriptionStatus() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  const registration = await getServiceWorkerRegistration().catch(() => null);
  if (!registration) return false;
  const subscription = await registration.pushManager.getSubscription();
  return !!subscription;
}

// ==================== PROFILE PICTURE HELPERS ====================

// Compress and convert image to base64
async function compressImageToBase64(file, maxWidth = 150, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        // Calculate new dimensions
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        
        // Create canvas and draw resized image
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to base64 (JPEG for smaller size)
        const base64 = canvas.toDataURL('image/jpeg', quality);
        resolve(base64);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Update profile picture in Firestore
async function firebaseUpdateProfilePicture(base64Image) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  
  await collections.users().doc(user.uid).update({
    profile_picture: base64Image
  });
  
  return base64Image;
}

// Remove profile picture
async function firebaseRemoveProfilePicture() {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  
  await collections.users().doc(user.uid).update({
    profile_picture: firebase.firestore.FieldValue.delete()
  });
}

// ==================== AUTH HELPERS ====================
async function firebaseRegister(email, password, username) {
  // Der Benutzername wird allen Spielern angezeigt und von den Regeln (noch) nicht geprueft: hier
  // vor dem Anlegen des Kontos auf Typ und Laenge pruefen
  username = typeof username === 'string' ? username.trim() : '';
  if (username.length < 2) throw new Error(t('error_username_min_length'));
  if (username.length > 30) throw new Error(t('error_username_max_length'));

  const userCredential = await auth.createUserWithEmailAndPassword(email, password);
  const user = userCredential.user;
  
  // Bewusst KEIN email-Feld: Dieses Dokument darf jeder angemeldete Spieler
  // lesen (Rangliste), die Adresse wäre damit für alle einsehbar. Sie steht
  // ohnehin in Firebase Authentication und wird von dort gelesen
  // (auth.currentUser.email: Profil, Passwort zurücksetzen, E-Mail ändern).
  const userData = {
    id: user.uid,
    username: username,
    is_admin: false,
    total_points: 0,
    // total_bets/correct_winners/correct_scores waren hier bisher NICHT
    // gesetzt (nur implizit über FieldValue.increment() beim ersten Wetten/
    // Punkte-Berechnen entstanden). Das bricht die Firestore-Regel für
    // users.update: die vergleicht resource.data.correct_winners/
    // correct_scores VOR der Änderung mit dem Wert danach - fehlt das Feld
    // komplett, schlägt der Vergleich fehl und JEDE erste Wette eines neuen
    // Nutzers wurde mit "Missing or insufficient permissions" abgelehnt.
    total_bets: 0,
    correct_winners: 0,
    correct_scores: 0,
    created_at: firebase.firestore.FieldValue.serverTimestamp()
  };
  
  await collections.users().doc(user.uid).set(userData);
  
  return { ...userData, created_at: new Date().toISOString() };
}

async function firebaseLogin(email, password) {
  const userCredential = await auth.signInWithEmailAndPassword(email, password);
  const user = userCredential.user;
  
  const userDoc = await collections.users().doc(user.uid).get();
  
  if (!userDoc.exists) {
    throw new Error(t('error_user_data_not_found'));
  }
  
  const userData = userDoc.data();
  return {
    ...userData,
    id: user.uid, // die eigene ID ist immer die Anmelde-ID, nicht das frei beschreibbare Feld im Dokument
    created_at: userData.created_at?.toDate?.()?.toISOString() || new Date().toISOString()
  };
}

async function firebaseLogout() {
  await auth.signOut();
}

async function firebaseGetCurrentUser(useCache = true) {
  const user = auth.currentUser;
  if (!user) return null;

  if (useCache) {
    const cached = getCachedData('currentUser');
    if (cached) return cached;
  }

  const userDoc = await collections.users().doc(user.uid).get();
  if (!userDoc.exists) return null;

  const userData = userDoc.data();
  const result = {
    ...userData,
    id: user.uid, // die eigene ID ist immer die Anmelde-ID, nicht das frei beschreibbare Feld im Dokument
    created_at: userData.created_at?.toDate?.()?.toISOString() || new Date().toISOString()
  };
  setCachedData('currentUser', result);
  return result;
}

// Firebase verlangt für user.delete() eine Anmeldung, die höchstens ca. 5
// Minuten zurückliegt, sonst wirft es auth/requires-recent-login. Dieser
// Fehler kam früher erst NACH dem Löschen von Nutzer-Dokument und Tipps und
// hat ein Auth-Konto ohne Profildaten zurückgelassen: checkAuth() findet dann
// kein Profil und leitet zur Startseite, die wegen des gespeicherten Nutzers
// sofort wieder zur Spiele-Seite leitet - Endlosschleife. Deshalb wird die
// Anmeldezeit vorab geprüft und abgebrochen, bevor irgendetwas gelöscht wird.
// 4 statt 5 Minuten als Sicherheitsabstand zur Serverschwelle.
const RECENT_LOGIN_MAX_AGE_MS = 4 * 60 * 1000;

async function firebaseAssertRecentLogin(user) {
  // authTime ist die Zeit der echten Anmeldung (ein Token-Refresh ändert sie
  // nicht). Fehlt sie oder ist sie nicht lesbar, ist der Vergleich false und
  // es wird abgebrochen - lieber nichts löschen als ein halbes Konto zu hinterlassen.
  const { authTime } = await user.getIdTokenResult();
  if (!(Date.now() - Date.parse(authTime) <= RECENT_LOGIN_MAX_AGE_MS)) {
    throw new Error(t('error_delete_relogin'));
  }
}

// Dokumente je Batch beim Konto-Löschen (Firestore erlaubt höchstens 500 Schreibvorgänge je Batch)
// und Obergrenze für die Folge-Batches (Schutz vor einer Endlosschleife, reicht für 40.000 Tipps)
const DELETE_ACCOUNT_BATCH_SIZE = 400;
const DELETE_ACCOUNT_MAX_ROUNDS = 100;

// Führt einen Schreibvorgang bis zu dreimal aus (kurze Netzausfälle). Fehlende Berechtigung
// und eine zu alte Anmeldung werden nicht wiederholt, die ändern sich dadurch nicht. fn baut
// bei jedem Aufruf einen NEUEN Batch, weil sich ein Batch nur einmal abschicken lässt.
async function retryFirebaseWrite(fn, attempts = 3) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      const permanent = error.code === 'permission-denied' || error.code === 'auth/requires-recent-login';
      if (attempt >= attempts || permanent) throw error;
      await new Promise(resolve => setTimeout(resolve, 500 * attempt));
    }
  }
}

// Löscht Nutzer-Dokument und alle eigenen Tipps im SELBEN Batch (alles oder nichts), danach
// das Anmelde-Konto. Früher wurde erst das Nutzer-Dokument gelöscht und dann in einem zweiten
// Schritt die Tipps; scheiterte der zweite (die Regeln erlauben das Löschen von Tipps auf
// beendeten Spielen nicht), blieb ein Anmelde-Konto ohne Profil zurück (Weiterleitungsschleife,
// siehe firebaseAssertRecentLogin). Die Regel für das Löschen von Tipps erlaubt es dem
// Eigentümer ausdrücklich, wenn sein Nutzer-Dokument im selben Schreibvorgang verschwindet
// (existsAfter), sonst bleibt alles gesperrt. Solange der erste Batch nicht durch ist, ist
// nichts gelöscht - auch dann nicht, wenn die Regeln noch die alte Fassung sind.
// Jeder Versuch liest die Tipps frisch aus der Datenbank: Ging nur die Antwort auf einen
// Batch verloren, findet die Wiederholung nichts mehr zu löschen (ein erneutes Löschen
// bereits gelöschter Tipps würde die Regeln verletzen, sie lesen resource.data).
// Im selben Batch verlassen die Gruppen des Nutzers: normale Mitglieder tragen sich aus, ein
// Gruppen-Admin gibt die Rolle an das am längsten dabei seiende Mitglied weiter (ohne weitere
// Mitglieder wird die Gruppe gelöscht) - sonst bliebe eine Gruppe ohne Admin oder mit einem
// gelöschten Mitglied zurück. Die Push-Abos (Untersammlung users/{uid}/push_subscriptions,
// Firestore löscht Untersammlungen nie mit) folgen danach als Best-Effort-Schritt: ein Fehler
// dort blockiert das Löschen nicht.
async function firebaseDeleteAccount() {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));

  await firebaseAssertRecentLogin(user);

  const userRef = collections.users().doc(user.uid);
  const betsQuery = (max) => collections.bets().where('user_id', '==', user.uid).limit(max);

  try {
    // Nutzer-Dokument + Gruppen + so viele Tipps, wie in den Batch passen
    await retryFirebaseWrite(async () => {
      const groupPlan = await planGroupExitsOnAccountDeletion(user.uid);
      const snapshot = await betsQuery(Math.max(1, DELETE_ACCOUNT_BATCH_SIZE - 1 - groupPlan.length)).get({ source: 'server' });
      const batch = db.batch();
      batch.delete(userRef);
      groupPlan.forEach(({ ref, update, remove }) => (remove ? batch.delete(ref) : batch.update(ref, update)));
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    });
  } catch (error) {
    console.error('Konto löschen: nichts gelöscht', error);
    throw new Error(t('error_delete_account_failed'));
  }

  try {
    // Push-Abos (Best Effort, wirft nie): vor user.delete(), danach fehlt die Berechtigung
    await deleteOwnPushSubscriptions(userRef);

    // Mehr Tipps als in den ersten Batch passen: der Rest folgt in weiteren Batches. Das
    // Nutzer-Dokument ist dann schon weg, die Regel erlaubt das Löschen der Tipps trotzdem.
    for (let round = 0; round < DELETE_ACCOUNT_MAX_ROUNDS; round++) {
      const deleted = await retryFirebaseWrite(async () => {
        const snapshot = await betsQuery(DELETE_ACCOUNT_BATCH_SIZE).get({ source: 'server' });
        if (snapshot.empty) return 0;
        const batch = db.batch();
        snapshot.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
        return snapshot.size;
      });
      if (deleted === 0) break;
    }

    await retryFirebaseWrite(() => user.delete());
  } catch (error) {
    console.error('Konto löschen: Daten gelöscht, Rest fehlgeschlagen', error);
    throw new Error(t('error_delete_account_incomplete'));
  }
}

// Gruppen des Nutzers für "Konto löschen": liefert die Schreibvorgänge, die zusammen mit dem
// Nutzer-Dokument in den Batch kommen (siehe firebaseDeleteAccount).
// - Normales Mitglied: trägt sich aus member_ids/members aus (wie firebaseLeaveGroup; die Regel
//   erlaubt das jedem Mitglied).
// - Admin: Die Rolle geht an das am längsten dabei seiende Mitglied (joined_at, sonst
//   Reihenfolge in member_ids), das noch ein Nutzer-Dokument hat - frühere Löschungen haben ihre
//   Gruppen nicht verlassen und stehen evtl. noch in der Liste. Gibt es kein solches Mitglied,
//   wird die Gruppe gelöscht. Die Regeln erlauben dem Admin jede Änderung an seiner Gruppe und
//   das Löschen.
async function planGroupExitsOnAccountDeletion(uid) {
  const snapshot = await collections.groups().where('member_ids', 'array-contains', uid).get({ source: 'server' });
  const plan = [];
  for (const groupDoc of snapshot.docs) {
    const group = groupDoc.data();
    const memberIds = (group.member_ids || []).filter(id => id !== uid);
    const members = (group.members || []).filter(m => m.user_id !== uid);

    if (group.admin_id !== uid) {
      plan.push({ ref: groupDoc.ref, update: { member_ids: memberIds, members } });
      continue;
    }

    const joinedAt = (id) => {
      const entry = members.find(m => m.user_id === id);
      const time = entry ? Date.parse(entry.joined_at) : NaN;
      return Number.isNaN(time) ? Infinity : time;
    };
    const candidates = memberIds
      .map((id, index) => ({ id, index, time: joinedAt(id) }))
      .sort((a, b) => (a.time === b.time ? a.index - b.index : (a.time < b.time ? -1 : 1)));

    let successor = null;
    for (const candidate of candidates) {
      const userDoc = await collections.users().doc(candidate.id).get({ source: 'server' });
      if (userDoc.exists) { successor = candidate.id; break; }
    }
    plan.push(successor
      ? { ref: groupDoc.ref, update: { admin_id: successor, member_ids: memberIds, members } }
      : { ref: groupDoc.ref, remove: true });
  }
  return plan;
}

// Löscht die Push-Abos (users/{uid}/push_subscriptions). Firestore löscht Untersammlungen nie mit
// dem Eltern-Dokument; ohne diesen Schritt blieben Geräte-Endpunkt und Schlüssel als Waisen
// zurück. Die Regel erlaubt dem Eigentümer das auch ohne Profil. Best Effort: Ein Fehler hier
// darf das Konto-Löschen nicht blockieren (Waisen sind kein halbes Konto) und wird nur
// protokolliert. Läuft nach dem ersten Batch und vor user.delete(), danach fehlt die Berechtigung.
async function deleteOwnPushSubscriptions(userRef) {
  try {
    const snapshot = await userRef.collection('push_subscriptions').get({ source: 'server' });
    for (let i = 0; i < snapshot.docs.length; i += DELETE_ACCOUNT_BATCH_SIZE) {
      const batch = db.batch();
      snapshot.docs.slice(i, i + DELETE_ACCOUNT_BATCH_SIZE).forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    }
  } catch (error) {
    console.warn('Konto löschen: Push-Abos konnten nicht entfernt werden (das Konto wird trotzdem gelöscht)', error);
  }
}

// Send password reset email
async function firebaseSendPasswordReset(email) {
  if (!email) {
    const user = auth.currentUser;
    if (!user || !user.email) throw new Error(t('error_no_email_found'));
    email = user.email;
  }
  
  await auth.sendPasswordResetEmail(email);
  return email;
}

// E-Mail-Adresse ändern. Sensible Operation - Firebase verlangt eine
// "frische" Anmeldung, sonst schlägt der eigentliche Schreibvorgang mit
// auth/requires-recent-login fehl (gleiches Verhalten wie bei
// firebaseDeleteAccount, dort aber bisher nicht abgefangen) - deshalb hier
// vorab explizit mit dem aktuellen Passwort reauthentifizieren, statt erst
// auf den Fehler zu warten und den Nutzer dann nochmal von vorne starten zu
// lassen. verifyBeforeUpdateEmail() statt des älteren updateEmail(): schickt
// einen Bestätigungslink an die NEUE Adresse, die E-Mail ändert sich also
// erst, wenn der Nutzer dort klickt - ein Tippfehler in der neuen Adresse
// sperrt damit nicht sofort und unwiderruflich den eigenen Account.
async function firebaseChangeEmail(newEmail, currentPassword) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  if (!newEmail) throw new Error(t('error_invalid_email'));

  const credential = firebase.auth.EmailAuthProvider.credential(user.email, currentPassword);
  await user.reauthenticateWithCredential(credential);

  await user.verifyBeforeUpdateEmail(newEmail);
}

// Speichert die gewählte Sprache zusätzlich am Nutzer-Dokument (nicht nur
// localStorage) - der Sprachwahl-Schalter selbst bleibt rein clientseitig,
// aber die Push-Benachrichtigungen werden serverseitig verschickt
// (automation/send-bet-reminders.js, notify-new-version.js) und haben sonst
// keine Möglichkeit, die Sprache des jeweiligen Nutzers zu kennen. Bewusst
// "fire and forget" (kein await beim Aufruf, kein Fehler blockiert die
// eigentliche Sprachumschaltung) - schlägt der Schreibvorgang fehl, bleibt
// die Sprache im Browser trotzdem korrekt umgestellt, nur die
// Benachrichtigungen würden dann auf der zuletzt bekannten Sprache bleiben.
async function firebaseUpdateUserLanguage(lang) {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await collections.users().doc(user.uid).update({ language: lang });
  } catch (error) {
    console.warn('Sprache konnte nicht am Nutzer-Dokument gespeichert werden:', error);
  }
}

// Update username
// Maßgeblich ist allein users/{uid}.username. Früher wurde der Name hier zusätzlich an allen
// eigenen Tipps (bets.username) und in den Gruppen (groups.members) nachgezogen. Das ging nur
// für Spieler, deren Tipps alle auf noch offenen Spielen liegen: Tipps auf beendeten Spielen
// darf der Eigentümer nicht mehr ändern (der Batch scheiterte als Ganzes), in fremden Gruppen
// sind für Mitglieder nur Beitritt und Verlassen erlaubt, und ein Batch darf höchstens 20
// get()-Zugriffe der Regeln auslösen. Die Kopien an Tipps und Gruppen bleiben Momentaufnahmen
// vom Zeitpunkt des Tippens bzw. Beitretens; angezeigt wird der Name in Gruppen immer live aus
// dem Nutzer-Dokument (getGroupMembersForBets, firebaseGetGroup, firebaseGetGroupLeaderboard).
async function firebaseUpdateUsername(newUsername) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));

  if (!newUsername || newUsername.trim().length < 2) {
    throw new Error(t('error_username_min_length'));
  }

  const trimmedUsername = newUsername.trim();
  if (trimmedUsername.length > 30) {
    throw new Error(t('error_username_max_length'));
  }

  await collections.users().doc(user.uid).update({
    username: trimmedUsername
  });

  // Gecachte Ableitungen mit dem alten Namen verwerfen (Rangliste, Gruppen-Mitgliedernamen)
  invalidateCache('leaderboard');
  invalidateGroupMembersCaches();

  return trimmedUsername;
}

// ==================== GAMES HELPERS ====================
function mapGameDoc(doc) {
  const data = doc.data();
  return {
    id: doc.id, // Fallback - das Feld id im Dokument überschreibt es (gleicher Wert)
    ...data,
    game_date: data.game_date?.toDate?.()?.toISOString() || data.game_date,
    created_at: data.created_at?.toDate?.()?.toISOString() || data.created_at
  };
}

// Dynamischer Cache für (ggf. saison-gefilterte) Spiele-Kombi-Abfragen.
// Key: Saison-String oder 'all' für unfilterte Abfragen.
const finishedGamesCache = {};
// Beendete Spiele ändern sich selbst nie mehr - ABER ein Spiel, das gerade
// erst von 'live' auf 'finished' gewechselt ist (automatisch durch
// automation/check-scores.js, alle 15 Minuten), war zum Zeitpunkt des
// letzten Cache-Schreibens noch nicht in dieser Liste und taucht deshalb bis
// zum TTL-Ablauf gar nicht erst auf - anders als bei geplanten/laufenden
// Spielen (getActiveGamesFresh(), IMMER frisch) gibt es hier keinen
// Mechanismus, der das mitbekommt. War testweise auf 6 Stunden gesetzt
// (Begründung: "ändert sich nie mehr"), das galt aber nur für schon LANGE
// beendete Spiele, nicht für frisch beendete - Nutzer sah dadurch bis zu 6h
// lang noch "Live" für ein Spiel, das längst vorbei war. 20 Minuten statt
// dessen: etwas mehr als der 15-Minuten-Takt der Automatik selbst, also
// nicht "frischer als die eigentliche Datenquelle", aber deutlich enger
// begrenzt als vorher.
const FINISHED_GAMES_TTL = 1200000; // 20 Minuten (vorher 6 Stunden, davor 3 Minuten)
const gamesCombinedCache = {};
// War 30s - zu kurz für den häufigsten Ablauf (Spiele-Liste -> Spiel öffnen,
// tippen, zurück): das dauert oft länger als 30s, wodurch der Cache beim
// Zurückgehen schon wieder abgelaufen war und alles neu geladen wurde. 2 Min
// ist immer noch kurz genug, dass Live-Spielstände nicht spürbar veraltet
// wirken, aber deckt diesen Rundgang jetzt zuverlässig ab.
const GAMES_COMBINED_TTL = 120000; // 2 Minuten (vorher 30s)

// Beendete Spiele ändern sich nie wieder - lange cachen statt bei jedem
// Seitenaufruf die komplette Historie (alte Saisons + Playoffs) neu zu laden.
// Optional nach Saison gefiltert, damit ein Ladevorgang für "nur die aktuelle
// Saison" nicht trotzdem alle anderen Saisons mitschleppt.
async function getFinishedGamesCached(season = null, { fromFirestoreOnly = false } = {}) {
  // Laufende Saison mit Teilarchiv (siehe SAISON-ARCHIV): die schon archivierten Wochen
  // kommen aus der Datei, aus Firestore nur noch das, was danach beendet wurde
  const partialArchive = season && !fromFirestoreOnly ? await loadPartialArchive(season) : null;
  if (partialArchive) return getFinishedGamesWithArchive(season, partialArchive);

  const cacheKey = season || 'all';
  const cached = finishedGamesCache[cacheKey];
  if (cached && (Date.now() - cached.timestamp) < FINISHED_GAMES_TTL) {
    debugLog('📦 Beendete Spiele aus Cache:', cacheKey);
    return cached.data;
  }

  // Beendete Spiele ändern sich nie wieder - lohnt sich besonders, über
  // Seitenwechsel hinweg aus localStorage zu bedienen statt neu zu laden
  const storageKey = `finishedGames_${cacheKey}`;
  const persisted = lsRead(storageKey);
  if (persisted && (Date.now() - persisted.timestamp) < FINISHED_GAMES_TTL) {
    debugLog('📦 Beendete Spiele aus localStorage:', cacheKey);
    finishedGamesCache[cacheKey] = persisted;
    return persisted.data;
  }

  let query = collections.games().where('status', '==', 'finished');
  if (season) {
    query = query.where('season', '==', season);
  }
  const snapshot = await query.get();
  const games = snapshot.docs.map(mapGameDoc);
  const entry = { data: games, timestamp: Date.now() };
  finishedGamesCache[cacheKey] = entry;
  lsWrite(storageKey, entry);
  return games;
}

// Beendete Spiele einer Saison mit Teilarchiv: die archivierten Wochen aus der Datei, aus
// Firestore nur die beendeten Spiele NACH dem Stichtag der Datei (Abfrage status + game_date,
// derselbe Index wie bei getRecentlyFinishedFresh, deshalb ohne Saison-Filter in der Abfrage -
// nach Saison wird im Client gefiltert). Gecacht wird nur der Firestore-Teil; die Datei wird
// ohnehin vom Browser/Service Worker zwischengespeichert.
async function getFinishedGamesWithArchive(season, archive) {
  const cacheKey = `${season}_after`;
  let fresh;
  const cached = finishedGamesCache[cacheKey];
  const persisted = (!cached && lsRead(`finishedGames_${cacheKey}`)) || null;
  const valid = entry => entry && entry.until === archive.archivedUntil && (Date.now() - entry.timestamp) < FINISHED_GAMES_TTL;

  if (valid(cached)) {
    fresh = cached.data;
  } else if (valid(persisted)) {
    finishedGamesCache[cacheKey] = persisted;
    fresh = persisted.data;
  } else {
    const cutoff = firebase.firestore.Timestamp.fromDate(new Date(archive.archivedUntil));
    const snapshot = await collections.games()
      .where('status', '==', 'finished')
      .where('game_date', '>', cutoff)
      .get();
    fresh = snapshot.docs.map(mapGameDoc).filter(game => game.season === season);
    const entry = { data: fresh, timestamp: Date.now(), until: archive.archivedUntil };
    finishedGamesCache[cacheKey] = entry;
    lsWrite(`finishedGames_${cacheKey}`, entry);
  }

  const gamesById = new Map();
  archive.games.forEach(game => gamesById.set(game.id, { ...game }));
  fresh.forEach(game => gamesById.set(game.id, game));
  return [...gamesById.values()];
}

// Laufende/geplante Spiele können sich jederzeit ändern (Automatik setzt sie
// live/beendet) - immer frisch laden, optional nach Saison gefiltert
async function getActiveGamesFresh(season = null) {
  let query = collections.games().where('status', 'in', ['scheduled', 'live']);
  if (season) {
    query = query.where('season', '==', season);
  }
  const snapshot = await query.get();
  return snapshot.docs.map(mapGameDoc);
}

// Kürzlich beendete Spiele - immer frisch. Schließt die Lücke zwischen den
// beiden Listen oben: Ein Spiel, das NACH dem Schreiben des Caches der beendeten
// Spiele von live auf finished wechselt, steht dort noch nicht drin und ist in
// der "aktiv"-Liste nicht mehr enthalten - es fehlte dann komplett, und zwar bei
// jedem Nutzer zu einem anderen Zeitpunkt (je nachdem, wann sein Cache
// geschrieben wurde): "bei mir werden Spiele angezeigt, bei anderen nicht und
// umgekehrt". Fenster 48 Stunden (ein Spiel wird kurz nach dem Ende beendet,
// selbst Verzögerungen/Unterbrechungen liegen weit darunter). Läuft mit dem
// vorhandenen Index status + game_date (derselbe wie in automation/check-scores.js),
// deshalb wird nach Saison erst im Client gefiltert. Schlägt die Abfrage fehl,
// bleibt es beim bisherigen Verhalten (leere Liste), die Seite lädt trotzdem.
const RECENT_FINISHED_WINDOW_MS = 48 * 3600 * 1000;

async function getRecentlyFinishedFresh(season = null) {
  try {
    const cutoff = firebase.firestore.Timestamp.fromDate(new Date(Date.now() - RECENT_FINISHED_WINDOW_MS));
    const snapshot = await collections.games()
      .where('status', '==', 'finished')
      .where('game_date', '>=', cutoff)
      .get();
    const games = snapshot.docs.map(mapGameDoc);
    return season ? games.filter(game => game.season === season) : games;
  } catch (error) {
    console.warn('Kürzlich beendete Spiele konnten nicht frisch geladen werden:', error);
    return [];
  }
}

function invalidateGamesCaches() {
  Object.keys(finishedGamesCache).forEach(key => delete finishedGamesCache[key]);
  Object.keys(gamesCombinedCache).forEach(key => delete gamesCombinedCache[key]);
  lsRemovePrefix('finishedGames_');
  lsRemovePrefix('gamesCombined_');
}

// ==================== SAISON-ARCHIV ====================
// Beendete Spiele ändern sich nie mehr - sie kommen aus einer festen Datei
// (data/seasons/<Saison>.json, erzeugt mit automation/archive-season.js) statt bei jedem
// Aufruf aus Firestore. Die Firestore-Dokumente bleiben unverändert bestehen.
//  - ARCHIVED_SEASONS (config.js): ganze, abgeschlossene Saisons, nur aus der Datei.
//  - PARTIAL_ARCHIVED_SEASONS: laufende Saison, deren bereits beendete Wochen in der Datei
//    stehen ("partial": true, "archived_until" = letzter archivierter Anstoß); beendete Spiele
//    NACH diesem Zeitpunkt sowie geplante und laufende Spiele kommen weiter aus Firestore.
//  - ARCHIVED_TIPS_SEASONS: die Tipps der archivierten Spiele stehen ohne Namen in
//    data/seasons/<Saison>-tips.json (siehe "Tipp-Archiv" weiter unten).
// Ist eine Datei nicht ladbar, fällt die App auf Firestore zurück.
const ARCHIVE_BASE_URL = (document.currentScript && document.currentScript.src)
  ? new URL('../data/seasons/', document.currentScript.src).href
  : new URL(location.pathname.includes('/pages/') ? '../data/seasons/' : 'data/seasons/', location.href).href;

const archivedSeasonPromises = {}; // Saison -> Promise (pro Seitenaufruf nur einmal laden)
const archivedGamesLoaded = {};    // Saison -> Spiele, für firebaseGetGame ohne Netzwerk

function getArchivedSeasons() {
  return typeof ARCHIVED_SEASONS !== 'undefined' ? ARCHIVED_SEASONS.map(String) : [];
}

function isArchivedSeason(season) {
  return getArchivedSeasons().includes(String(season));
}

function isPartialArchivedSeason(season) {
  return typeof PARTIAL_ARCHIVED_SEASONS !== 'undefined' && PARTIAL_ARCHIVED_SEASONS.map(String).includes(String(season));
}

// Lädt die Archivdatei einer Saison: { games, partial, weeks, archivedUntil }. Liefert null
// (statt zu werfen), wenn die Datei nicht ladbar oder unvollständig ist - der Aufrufer fällt
// dann auf Firestore zurück, damit nie Spiele verschwinden, nur weil eine Datei fehlt.
function loadArchive(season) {
  season = String(season);
  if (!archivedSeasonPromises[season]) {
    archivedSeasonPromises[season] = fetch(`${ARCHIVE_BASE_URL}${season}.json`)
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(data => {
        if (!data || String(data.season) !== season || !Array.isArray(data.games) || data.games.length === 0) {
          throw new Error('Archivdatei unvollständig');
        }
        const partial = data.partial === true;
        if (partial && (!Array.isArray(data.weeks) || data.weeks.length === 0 || !Number.isFinite(new Date(data.archived_until).getTime()))) {
          throw new Error('Teilarchiv unvollständig');
        }
        archivedGamesLoaded[season] = data.games;
        return {
          games: data.games,
          partial,
          weeks: partial ? data.weeks : null,
          archivedUntil: partial ? data.archived_until : null
        };
      })
      .catch(error => {
        console.warn(`Archiv der Saison ${season} nicht ladbar, nutze Firestore:`, error);
        delete archivedSeasonPromises[season]; // beim nächsten Aufruf erneut versuchen
        return null;
      });
  }
  return archivedSeasonPromises[season];
}

// Spiele einer GANZEN archivierten Saison (Kopien, damit niemand das gemeinsam genutzte Archiv
// versehentlich verändert). Ein Teilarchiv zählt hier nicht: dann null, der Aufrufer nimmt Firestore.
function loadArchivedSeason(season) {
  return loadArchive(season).then(archive => (archive && !archive.partial ? archive.games.map(game => ({ ...game })) : null));
}

// Das Teilarchiv einer laufenden Saison (null: keine Teilarchiv-Saison oder Datei nicht ladbar)
function loadPartialArchive(season) {
  if (!isPartialArchivedSeason(season)) return Promise.resolve(null);
  return loadArchive(season).then(archive => (archive && archive.partial ? archive : null));
}

// Saisons, für die (noch) Spiele in Firestore liegen können: die laufende bzw.
// zuletzt gespielte Saison, die davor (noch nicht archiviert?) und die nächste
// (wird im Frühjahr schon angelegt). Die NFL-Saison beginnt im September.
function firestoreSeasonCandidates() {
  const now = new Date();
  const current = now.getMonth() >= 8 ? now.getFullYear() : now.getFullYear() - 1;
  return [current - 1, current, current + 1].map(String).filter(season => !isArchivedSeason(season));
}

function sortGamesByDate(games) {
  return games.sort((a, b) => new Date(a.game_date) - new Date(b.game_date));
}

// Spiele aller NICHT archivierten Saisons aus Firestore. Die beendeten Spiele kommen
// je Saison (statt "alle beendeten"), damit die archivierten Saisons nicht mehr mit
// gelesen werden. Saisons, die weder Kandidat noch archiviert sind, aber aktive oder
// kürzlich beendete Spiele haben, werden trotzdem miterfasst.
async function getNonArchivedGames(useCache = true) {
  const cacheKey = 'open';
  const storageKey = `gamesCombined_${cacheKey}`;
  if (useCache) {
    const cached = gamesCombinedCache[cacheKey];
    if (cached && (Date.now() - cached.timestamp) < GAMES_COMBINED_TTL) return cached.data;
    const persisted = lsRead(storageKey);
    if (persisted && (Date.now() - persisted.timestamp) < GAMES_COMBINED_TTL) {
      gamesCombinedCache[cacheKey] = persisted;
      return persisted.data;
    }
  }

  const candidates = firestoreSeasonCandidates();
  const [recentFinished, activeGames, ...finishedLists] = await Promise.all([
    getRecentlyFinishedFresh(),
    getActiveGamesFresh(),
    ...candidates.map(season => getFinishedGamesCached(season))
  ]);
  const isOpen = game => !isArchivedSeason(game.season);
  const recent = recentFinished.filter(isOpen);
  const active = activeGames.filter(isOpen);

  const extraSeasons = [...new Set([...recent, ...active].map(game => game.season))]
    .filter(season => !candidates.includes(season));
  const extraLists = await Promise.all(extraSeasons.map(season => getFinishedGamesCached(season)));

  const gamesById = new Map();
  [...finishedLists.flat(), ...extraLists.flat(), ...recent, ...active].forEach(game => gamesById.set(game.id, game));
  const games = sortGamesByDate([...gamesById.values()]);

  const entry = { data: games, timestamp: Date.now() };
  gamesCombinedCache[cacheKey] = entry;
  lsWrite(storageKey, entry);
  return games;
}

// Alle Saisons: archivierte aus ihren Dateien, der Rest aus Firestore
async function getGamesAllSeasons(useCache = true) {
  const [archivedLists, openGames] = await Promise.all([
    Promise.all(getArchivedSeasons().map(async season => {
      const games = await loadArchivedSeason(season);
      // Datei nicht ladbar: diese Saison ausnahmsweise aus Firestore holen
      return games || await firebaseGetGames({ season, fromFirestoreOnly: true }, useCache);
    })),
    getNonArchivedGames(useCache)
  ]);
  const gamesById = new Map();
  [...archivedLists.flat(), ...openGames].forEach(game => gamesById.set(game.id, game));
  return sortGamesByDate([...gamesById.values()]);
}

// Einmalig: Caches der Spieleliste aus der Zeit vor dem Saison-Archiv wegräumen
// (enthielten die inzwischen archivierten Saisons und würden sonst ungenutzt im
// localStorage liegen bleiben)
function cleanupObsoleteGameCaches() {
  try {
    // archiveCleanup2: seit dem Teilarchiv der Saison 2026 liegen die Spiele der ersten
    // Wochen nicht mehr im Cache der beendeten Spiele (finishedGames_2026 war die komplette Liste)
    const flag = LS_PREFIX + 'archiveCleanup2';
    if (localStorage.getItem(flag)) return;
    lsRemovePrefix('finishedGames_');
    lsRemovePrefix('gamesCombined_');
    localStorage.setItem(flag, '1');
  } catch (e) {}
}

// filters.fromFirestoreOnly: ohne Archiv, alles direkt aus Firestore (Admin-Bereich,
// dort sollen auch archivierte Spiele bearbeitbar sein)
async function firebaseGetGames(filters = {}, useCache = true) {
  try {
    const fromFirestoreOnly = !!filters.fromFirestoreOnly;

    // Archivierte Saison: aus der Datei, Firestore wird gar nicht gefragt
    if (!fromFirestoreOnly && filters.season && isArchivedSeason(filters.season)) {
      const archived = await loadArchivedSeason(filters.season);
      if (archived) {
        return filters.week ? archived.filter(game => game.week === filters.week) : archived;
      }
      // Datei nicht ladbar: weiter unten über Firestore
    }

    // Alle Saisons (mit Archiv): Archiv-Dateien + Firestore für den Rest
    if (!fromFirestoreOnly && !filters.season && !filters.week && getArchivedSeasons().length > 0) {
      return await getGamesAllSeasons(useCache);
    }

    // Einzelne bereits archivierte Woche einer laufenden Saison: aus der Datei
    if (!fromFirestoreOnly && filters.week && filters.season) {
      const partialArchive = await loadPartialArchive(filters.season);
      if (partialArchive && partialArchive.weeks.includes(filters.week)) {
        return partialArchive.games.filter(game => game.week === filters.week).map(game => ({ ...game }));
      }
    }

    // Einzelne Woche: sehr spezifische, kleine Abfrage - unverändert direkt
    if (filters.week) {
      let query = collections.games().where('week', '==', filters.week);
      if (filters.season) {
        query = query.where('season', '==', filters.season);
      }
      const snapshot = await query.get();
      const sortedGames = snapshot.docs.map(mapGameDoc)
        .sort((a, b) => new Date(a.game_date) - new Date(b.game_date));
      debugLog('🎮 Games loaded from Firestore:', sortedGames.length);
      return sortedGames;
    }

    // Ohne Wochen-Filter (mit oder ohne Saison): aufgeteilt in beendete
    // (lang gecacht) und laufende/geplante Spiele (immer frisch), da
    // beendete Spiele den Großteil der Datenmenge ausmachen und sich nie
    // mehr ändern. Kombi-Ergebnis zusätzlich kurz gecacht (30s) gegen
    // mehrfache Aufrufe kurz hintereinander.
    // Direkt aus Firestore (Admin) darf nicht mit dem Cache der archiv-gestützten Liste vermischt werden
    const cacheKey = (filters.season || 'all') + (fromFirestoreOnly && isPartialArchivedSeason(filters.season) ? '_fs' : '');
    const storageKey = `gamesCombined_${cacheKey}`;
    if (useCache) {
      const cached = gamesCombinedCache[cacheKey];
      if (cached && (Date.now() - cached.timestamp) < GAMES_COMBINED_TTL) {
        debugLog('📦 Games loaded from cache:', cacheKey);
        return cached.data;
      }
      // Kurzes TTL (30s), hilft aber trotzdem bei schnellem Hin-und-Her
      // zwischen Seiten (z.B. Spiele -> Spiel-Detail -> zurück)
      const persisted = lsRead(storageKey);
      if (persisted && (Date.now() - persisted.timestamp) < GAMES_COMBINED_TTL) {
        debugLog('📦 Games loaded from localStorage:', cacheKey);
        gamesCombinedCache[cacheKey] = persisted;
        return persisted.data;
      }
    }

    const [finishedGames, recentFinished, activeGames] = await Promise.all([
      getFinishedGamesCached(filters.season, { fromFirestoreOnly }),
      getRecentlyFinishedFresh(filters.season),
      getActiveGamesFresh(filters.season)
    ]);

    // Nach ID zusammenführen (kürzlich beendete Spiele stehen oft auch in der
    // gecachten Liste) - bei Doppelten gewinnt der frischere Stand:
    // aktiv > kürzlich beendet > gecachte Liste
    const gamesById = new Map();
    [...finishedGames, ...recentFinished, ...activeGames].forEach(game => gamesById.set(game.id, game));
    const sortedGames = [...gamesById.values()]
      .sort((a, b) => new Date(a.game_date) - new Date(b.game_date));

    const entry = { data: sortedGames, timestamp: Date.now() };
    gamesCombinedCache[cacheKey] = entry;
    lsWrite(storageKey, entry);
    debugLog('🎮 Games loaded from Firestore:', sortedGames.length);
    return sortedGames;
  } catch (error) {
    console.error('Error in firebaseGetGames:', error);
    throw error;
  }
}

async function firebaseGetGame(gameId) {
  // Schon geladene Archiv-Saison? Dann ohne Firestore-Lesevorgang
  for (const games of Object.values(archivedGamesLoaded)) {
    const archived = games.find(game => game.id === gameId);
    if (archived) return { ...archived };
  }

  const doc = await collections.games().doc(gameId).get();
  if (!doc.exists) return null;
  
  const data = doc.data();
  return {
    ...data,
    game_date: data.game_date?.toDate?.()?.toISOString() || data.game_date,
    created_at: data.created_at?.toDate?.()?.toISOString() || data.created_at
  };
}

// ==================== BETS HELPERS ====================
// Lädt nur die eigene Wette für ein Spiel, statt wie firebaseGetGameBets()
// ALLE Wetten aller Nutzer im ganzen System zu laden, nur um die eigene
// darin zu suchen
async function firebaseGetUserBetForGame(userId, gameId) {
  try {
    const snapshot = await collections.bets()
      .where('user_id', '==', userId)
      .where('game_id', '==', gameId)
      .limit(1)
      .get();

    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];
    return {
      ...doc.data(),
      created_at: doc.data().created_at?.toDate?.()?.toISOString() || doc.data().created_at
    };
  } catch (error) {
    console.error('Error in firebaseGetUserBetForGame:', error);
    throw error;
  }
}

async function firebaseGetUserBets(userId) {
  try {
    const snapshot = await collections.bets()
      .where('user_id', '==', userId)
      .get();
    
    const bets = snapshot.docs.map(doc => ({
      ...doc.data(),
      created_at: doc.data().created_at?.toDate?.()?.toISOString() || doc.data().created_at
    }));
    
    // Sortiere client-seitig
    return bets.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  } catch (error) {
    console.error('Error in firebaseGetUserBets:', error);
    throw error;
  }
}

async function firebasePlaceBet(betData) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  
  const existing = await collections.bets()
    .where('user_id', '==', user.uid)
    .where('game_id', '==', betData.game_id)
    .get();
  
  if (!existing.empty) {
    throw new Error(t('error_already_bet'));
  }
  
  const userDoc = await collections.users().doc(user.uid).get();
  const userData = userDoc.data();

  // Sperrfrist wird fest am Wett-Dokument gespeichert (statt sie bei jedem
  // späteren Ändern/Löschen erneut über das Spiel-Dokument nachzuschlagen) -
  // die Firestore Security Rule prüft beim update/delete direkt
  // request.time < resource.data.betting_lock_time statt eines get() auf
  // games/{gameId}. Erfordert trotzdem hier einen get(), aber nur einmal pro
  // Wette statt einmal pro Änderung/Löschung.
  const gameDoc = await collections.games().doc(betData.game_id).get();
  if (!gameDoc.exists) {
    throw new Error(t('error_game_not_found'));
  }
  const gameData = gameDoc.data();
  const gameDate = gameData.game_date?.toDate?.() || new Date(gameData.game_date);
  const bettingLockTime = new Date(gameDate.getTime() - BETTING_LOCK_MINUTES_BEFORE_KICKOFF * 60000);
  if (new Date() >= bettingLockTime) {
    throw new Error(t('error_betting_closed_place'));
  }

  // Feste Dokument-ID (Spieler + Spiel): ein zweiter Tipp auf dasselbe Spiel ist damit auch am
  // Client vorbei nur ein Ueberschreiben desselben Dokuments (die Regel "Tipp ändern" greift),
  // nicht mehr ein zusaetzlicher Tipp, der in der Auswertung noch einmal Punkte braechte.
  const betId = `${user.uid}_${betData.game_id}`;
  const bet = {
    id: betId,
    user_id: user.uid,
    username: userData.username,
    game_id: betData.game_id,
    home_score_prediction: betData.home_score_prediction,
    away_score_prediction: betData.away_score_prediction,
    points_earned: 0,
    betting_lock_time: firebase.firestore.Timestamp.fromDate(bettingLockTime),
    created_at: firebase.firestore.FieldValue.serverTimestamp()
  };

  await collections.bets().doc(betId).set(bet);

  // total_bets direkt am Nutzer-Konto mitführen, damit die Rangliste nicht
  // mehr ALLE Wetten aller Nutzer scannen muss, um diese Zahl zu ermitteln
  await collections.users().doc(user.uid).update({
    total_bets: firebase.firestore.FieldValue.increment(1)
  });

  // Invalidate user bets cache
  invalidateCache('userBets');
  invalidateCache('leaderboard');

  return { ...bet, created_at: new Date().toISOString(), betting_lock_time: bettingLockTime.toISOString() };
}

async function firebaseUpdateBet(betId, betData) {
  await collections.bets().doc(betId).update({
    home_score_prediction: betData.home_score_prediction,
    away_score_prediction: betData.away_score_prediction
  });

  // Fehlte bisher (anders als bei firebasePlaceBet/firebaseDeleteBet) - ohne
  // das zeigte die Spielübersicht nach einer Tipp-Änderung bis zu 60s lang
  // (userBets-Cache-TTL) noch den alten Tipp, auch nach einem Reload.
  invalidateCache('userBets');

  const doc = await collections.bets().doc(betId).get();
  return {
    ...doc.data(),
    created_at: doc.data().created_at?.toDate?.()?.toISOString() || doc.data().created_at,
    betting_lock_time: doc.data().betting_lock_time?.toDate?.()?.toISOString() || doc.data().betting_lock_time
  };
}

// Wette löschen
async function firebaseDeleteBet(betId) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));

  // Prüfe ob es die eigene Wette ist
  const betDoc = await collections.bets().doc(betId).get();
  if (!betDoc.exists) {
    throw new Error(t('error_bet_not_found'));
  }

  const betData = betDoc.data();
  if (betData.user_id !== user.uid) {
    throw new Error(t('error_delete_own_bets_only'));
  }

  // Prüfe ob die Sperrfrist vor Anpfiff noch nicht erreicht ist. Sperrfrist
  // liegt bei neueren Wetten direkt am Dokument (betting_lock_time, siehe
  // firebasePlaceBet) - kein get() auf das Spiel mehr nötig. Ältere Wetten
  // (vor dieser Änderung angelegt) haben das Feld noch nicht und fallen auf
  // den alten, get()-basierten Check zurück.
  if (betData.betting_lock_time) {
    const bettingLockTime = betData.betting_lock_time.toDate?.() || new Date(betData.betting_lock_time);
    if (new Date() >= bettingLockTime) {
      throw new Error(t('error_betting_closed_delete'));
    }
  } else {
    const gameDoc = await collections.games().doc(betData.game_id).get();
    if (gameDoc.exists) {
      const gameData = gameDoc.data();
      const gameDate = gameData.game_date?.toDate?.() || new Date(gameData.game_date);
      const bettingLockTime = new Date(gameDate.getTime() - BETTING_LOCK_MINUTES_BEFORE_KICKOFF * 60000);
      if (new Date() >= bettingLockTime) {
        throw new Error(t('error_betting_closed_delete'));
      }
    }
  }

  await collections.bets().doc(betId).delete();

  // Gegenstück zum increment beim Platzieren der Wette
  await collections.users().doc(user.uid).update({
    total_bets: firebase.firestore.FieldValue.increment(-1)
  });

  // Invalidate user bets cache
  invalidateCache('userBets');
  invalidateCache('leaderboard');
}

// Alle Wetten des aktuellen Users laden (für Spielübersicht)
async function firebaseGetCurrentUserBets(useCache = true) {
  const user = auth.currentUser;
  if (!user) return [];
  
  try {
    // Check cache first
    if (useCache) {
      const cached = getCachedData('userBets');
      if (cached) {
        debugLog('📦 User bets loaded from cache');
        return cached;
      }
    }
    
    const snapshot = await collections.bets()
      .where('user_id', '==', user.uid)
      .get();
    
    const bets = snapshot.docs.map(doc => ({
      ...doc.data(),
      created_at: doc.data().created_at?.toDate?.()?.toISOString() || doc.data().created_at
    }));
    
    // Cache results
    setCachedData('userBets', bets);
    
    debugLog('🎯 User bets loaded from Firestore:', bets.length);
    return bets;
  } catch (error) {
    console.error('Error in firebaseGetCurrentUserBets:', error);
    return [];
  }
}

// ==================== LEADERBOARD HELPERS ====================
// Liest die Rangliste direkt aus den Nutzer-Konten (total_points, total_bets,
// correct_winners, correct_scores werden dort schon inkrementell mitgeführt -
// siehe firebasePlaceBet/firebaseDeleteBet/calculatePointsForGame) statt wie
// bisher ALLE Wetten ALLER Nutzer im System zu laden und clientseitig neu zu
// aggregieren. Das war mit Abstand die teuerste Abfrage der App.
async function firebaseGetLeaderboard(useCache = true) {
  // Check cache first
  if (useCache) {
    const cached = getCachedData('leaderboard');
    if (cached) {
      debugLog('📦 Leaderboard loaded from cache');
      return cached;
    }
  }

  const snapshot = await collections.users().get();

  // Die Nutzer-ID ist die Dokument-ID (das Feld "id" im Dokument kann der Spieler frei setzen);
  // Zaehler und Name werden auf Zahl/Text normalisiert (die Regeln pruefen den Typ nicht)
  const leaderboard = snapshot.docs
    .map(doc => ({ ...doc.data(), _uid: doc.id }))
    .filter(user => countValue(user.total_bets) > 0) // nur Nutzer, die auch getippt haben
    .map(user => ({
      user_id: user._uid,
      username: safeName(user.username),
      total_points: countValue(user.total_points),
      total_bets: countValue(user.total_bets),
      correct_winners: countValue(user.correct_winners),
      correct_scores: countValue(user.correct_scores)
    }))
    .sort((a, b) => b.total_points - a.total_points);

  // Cache results
  setCachedData('leaderboard', leaderboard);

  debugLog('🏆 Leaderboard loaded from Firestore:', leaderboard.length);
  return leaderboard;
}

// ==================== GROUPS HELPERS ====================
function generateInviteCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

async function firebaseGetUserGroups(useCache = true) {
  // Warte auf Auth wenn nötig
  let user = auth.currentUser;
  
  if (!user) {
    // Versuche aus localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      // Warte kurz auf Firebase Auth
      await new Promise(resolve => setTimeout(resolve, 300));
      user = auth.currentUser;
    }
  }
  
  if (!user) {
    debugLog('firebaseGetUserGroups: Kein User eingeloggt');
    return [];
  }
  
  try {
    // Check cache first
    if (useCache) {
      const cached = getCachedData('groups');
      if (cached) {
        debugLog('📦 Groups loaded from cache');
        return cached;
      }
    }
    
    debugLog('firebaseGetUserGroups: Lade Gruppen für User', user.uid);
    const snapshot = await collections.groups()
      .where('member_ids', 'array-contains', user.uid)
      .get();
    
    const groups = snapshot.docs.map(doc => ({
      ...doc.data(),
      id: doc.id,
      created_at: doc.data().created_at?.toDate?.()?.toISOString() || doc.data().created_at
    }));
    
    // Cache results
    setCachedData('groups', groups);
    
    debugLog('👥 Groups loaded:', groups.length);
    return groups;
  } catch (error) {
    console.error('Error in firebaseGetUserGroups:', error);
    throw error;
  }
}

async function firebaseGetGroup(groupId) {
  const doc = await collections.groups().doc(groupId).get();
  if (!doc.exists) return null;
  
  const data = doc.data();
  
  // Load profile pictures and current usernames for all members (der in der Gruppe
  // gespeicherte Name ist nur eine Momentaufnahme vom Beitritt, siehe firebaseUpdateUsername)
  const membersWithPictures = await Promise.all(
    (Array.isArray(data.members) ? data.members : [])
      .filter(member => member && typeof member.user_id === 'string')
      .map(async (member) => {
      try {
        const userDoc = await collections.users().doc(member.user_id).get();
        if (userDoc.exists) {
          const userData = userDoc.data();
          return {
            ...member,
            username: userData.username || member.username,
            profile_picture: userData.profile_picture || null
          };
        }
      } catch (error) {
        console.error('Error loading member profile:', error);
      }
      return member;
    })
  );
  
  return {
    ...data,
    id: doc.id,
    members: membersWithPictures,
    created_at: data.created_at?.toDate?.()?.toISOString() || data.created_at
  };
}

async function firebaseCreateGroup(name) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  name = typeof name === 'string' ? name.trim() : '';
  if (name.length < 2) throw new Error(t('error_group_name_min_length'));
  if (name.length > 50) throw new Error(t('error_group_name_max_length'));
  
  const userDoc = await collections.users().doc(user.uid).get();
  const userData = userDoc.data();
  
  const groupId = db.collection('_').doc().id;
  const inviteCode = generateInviteCode();
  
  const group = {
    id: groupId,
    name: name,
    admin_id: user.uid,
    invite_code: inviteCode,
    member_ids: [user.uid],
    members: [{
      user_id: user.uid,
      username: userData.username,
      joined_at: new Date().toISOString()
    }],
    created_at: firebase.firestore.FieldValue.serverTimestamp()
  };
  
  await collections.groups().doc(groupId).set(group);
  
  // Invalidate groups cache
  invalidateCache('groups');
  
  return { ...group, created_at: new Date().toISOString() };
}

// Gruppe zu einem Einladungscode nachschlagen, OHNE beizutreten (fuer die Rueckfrage auf der Beitrittsseite)
async function firebaseFindGroupByInviteCode(inviteCode) {
  const snapshot = await collections.groups()
    .where('invite_code', '==', String(inviteCode).trim().toUpperCase())
    .get();
  if (snapshot.empty) {
    throw new Error(t('error_invalid_invite_code'));
  }
  const groupDoc = snapshot.docs[0];
  const groupData = groupDoc.data();
  return {
    id: groupDoc.id,
    name: typeof groupData.name === 'string' ? groupData.name : '?',
    alreadyMember: Array.isArray(groupData.member_ids) && !!auth.currentUser && groupData.member_ids.includes(auth.currentUser.uid)
  };
}

async function firebaseJoinGroup(inviteCode) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  
  const snapshot = await collections.groups()
    .where('invite_code', '==', inviteCode.toUpperCase())
    .get();
  
  if (snapshot.empty) {
    throw new Error(t('error_invalid_invite_code'));
  }
  
  const groupDoc = snapshot.docs[0];
  const groupData = groupDoc.data();
  
  if (groupData.member_ids.includes(user.uid)) {
    throw new Error(t('error_already_group_member'));
  }
  
  const userDoc = await collections.users().doc(user.uid).get();
  const userData = userDoc.data();
  
  await groupDoc.ref.update({
    member_ids: firebase.firestore.FieldValue.arrayUnion(user.uid),
    members: firebase.firestore.FieldValue.arrayUnion({
      user_id: user.uid,
      username: userData.username,
      joined_at: new Date().toISOString()
    })
  });
  
  // Invalidate groups cache
  invalidateCache('groups');
  delete groupMembersCache[groupDoc.id];
  lsRemove(`groupMembers_${groupDoc.id}`);
  invalidateGroupBetsCache(groupDoc.id);

  return await firebaseGetGroup(groupDoc.id);
}

async function firebaseLeaveGroup(groupId) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  
  const groupDoc = await collections.groups().doc(groupId).get();
  const groupData = groupDoc.data();
  
  if (groupData.admin_id === user.uid) {
    throw new Error(t('error_admin_cant_leave_group'));
  }
  
  const updatedMembers = groupData.members.filter(m => m.user_id !== user.uid);
  const updatedMemberIds = groupData.member_ids.filter(id => id !== user.uid);
  
  await groupDoc.ref.update({
    member_ids: updatedMemberIds,
    members: updatedMembers
  });
  
  // Invalidate groups cache
  invalidateCache('groups');
  delete groupMembersCache[groupId];
  lsRemove(`groupMembers_${groupId}`);
  invalidateGroupBetsCache(groupId);
}

async function firebaseKickMember(groupId, userId) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  
  const groupDoc = await collections.groups().doc(groupId).get();
  const groupData = groupDoc.data();
  
  if (groupData.admin_id !== user.uid) {
    throw new Error(t('error_only_admin_remove_members'));
  }
  
  if (userId === groupData.admin_id) {
    throw new Error(t('error_cant_remove_self'));
  }
  
  const updatedMembers = groupData.members.filter(m => m.user_id !== userId);
  const updatedMemberIds = groupData.member_ids.filter(id => id !== userId);
  
  await groupDoc.ref.update({
    member_ids: updatedMemberIds,
    members: updatedMembers
  });

  delete groupMembersCache[groupId];
  lsRemove(`groupMembers_${groupId}`);
  invalidateGroupBetsCache(groupId);
}

async function firebaseDeleteGroup(groupId) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  
  const groupDoc = await collections.groups().doc(groupId).get();
  const groupData = groupDoc.data();
  
  if (groupData.admin_id !== user.uid) {
    throw new Error(t('error_only_admin_delete_group'));
  }
  
  await groupDoc.ref.delete();
  
  // Invalidate groups cache
  invalidateCache('groups');
}

// Gruppenname ändern (nur Admin)
async function firebaseUpdateGroupName(groupId, newName) {
  const user = auth.currentUser;
  if (!user) throw new Error(t('error_not_logged_in'));
  
  const groupDoc = await collections.groups().doc(groupId).get();
  if (!groupDoc.exists) {
    throw new Error(t('error_group_not_found'));
  }
  
  const groupData = groupDoc.data();
  
  if (groupData.admin_id !== user.uid) {
    throw new Error(t('error_only_admin_rename_group'));
  }
  
  if (!newName || newName.trim().length < 2) {
    throw new Error(t('error_group_name_min_length'));
  }
  if (newName.trim().length > 50) {
    throw new Error(t('error_group_name_max_length'));
  }
  
  await groupDoc.ref.update({
    name: newName.trim()
  });
  
  return await firebaseGetGroup(groupId);
}

// Je Spieler und Spiel zaehlt nur der aelteste Tipp (created_at, bei Gleichstand die kleinere ID).
// Die Regeln verhindern Doppel-Tipps nicht zuverlaessig; die Auswertung (automation/check-scores.js)
// zaehlt ebenfalls nur den aeltesten - die Anzeige muss dieselbe Auswahl treffen.
function betCreatedMillis(bet) {
  const c = bet.created_at;
  if (c && typeof c.toMillis === 'function') return c.toMillis();
  const ms = typeof c === 'string' || c instanceof Date ? new Date(c).getTime() : NaN;
  return Number.isFinite(ms) ? ms : Infinity;
}
function firstBetPerUserAndGame(bets) {
  const best = new Map();
  for (const bet of bets) {
    if (!bet || typeof bet.user_id !== 'string' || typeof bet.game_id !== 'string') continue;
    const key = bet.user_id + '\u0000' + bet.game_id;
    const cur = best.get(key);
    if (!cur) { best.set(key, bet); continue; }
    const a = betCreatedMillis(bet), b = betCreatedMillis(cur);
    if (a < b || (a === b && String(bet.id) < String(cur.id))) best.set(key, bet);
  }
  return Array.from(best.values());
}

async function firebaseGetGroupLeaderboard(groupId) {
  const groupDoc = await collections.groups().doc(groupId).get();
  const groupData = groupDoc.data();
  
  const memberIds = (Array.isArray(groupData.member_ids) ? groupData.member_ids : []).filter(id => typeof id === 'string' && id.length > 0);
  if (memberIds.length === 0) return [];
  
  const chunks = [];
  for (let i = 0; i < memberIds.length; i += 10) {
    chunks.push(memberIds.slice(i, i + 10));
  }
  
  const userStats = {};

  const snapshots = await Promise.all(
    chunks.map(chunk => collections.bets().where('user_id', 'in', chunk).get())
  );

  // Je Spieler und Spiel zaehlt nur der aelteste Tipp (so wie die Auswertung), Doppel-Tipps nicht
  const groupBets = firstBetPerUserAndGame(snapshots.flatMap(snapshot => snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
  groupBets.forEach(bet => {
    if (!userStats[bet.user_id]) {
      userStats[bet.user_id] = {
        user_id: bet.user_id,
        username: safeName(bet.username),
        total_points: 0,
        total_bets: 0,
        correct_winners: 0,
        correct_scores: 0
      };
    }

    const earned = countValue(bet.points_earned);
    userStats[bet.user_id].total_points += earned;
    userStats[bet.user_id].total_bets += 1;
    if (earned > 0) userStats[bet.user_id].correct_winners += 1;
    if (earned >= 3) userStats[bet.user_id].correct_scores += 1;
  });

  // Namen live aus den Nutzer-Dokumenten (der Name an den Tipps ist nur eine Momentaufnahme)
  const memberNames = await getCurrentMemberNames(groupId);
  Object.values(userStats).forEach(stats => {
    stats.username = memberNames[stats.user_id] || stats.username;
  });

  return Object.values(userStats).sort((a, b) => b.total_points - a.total_points);
}

// Cache für Gruppen-Mitglieder + Profilbilder + Namen, damit firebaseGetGroupBets()
// bei mehreren Spielen derselben Gruppe nicht jedes Mal Gruppe + alle
// Profilbilder erneut aus Firestore lädt (war die Hauptbremse beim Laden
// einer Gruppe mit vielen Spielen)
const groupMembersCache = {};
const GROUP_MEMBERS_CACHE_TTL = 30000; // 30 Sekunden

// Verwirft die gemerkten Mitglieder (nach einer Namensänderung: die Namen darin sind veraltet)
function invalidateGroupMembersCaches() {
  Object.keys(groupMembersCache).forEach(groupId => delete groupMembersCache[groupId]);
  lsRemovePrefix('groupMembers_');
}

// Aktuelle Benutzernamen der Gruppenmitglieder ({ uid: name }) aus den Nutzer-Dokumenten.
// Der Name an Tipps und in groups.members ist nur eine Momentaufnahme (siehe
// firebaseUpdateUsername) und wird bei der Anzeige damit überschrieben. Schlägt das Laden
// fehl, bleibt es bei der Momentaufnahme - die Anzeige soll daran nicht scheitern.
async function getCurrentMemberNames(groupId) {
  try {
    const { memberNames } = await getGroupMembersForBets(groupId);
    return memberNames || {};
  } catch (error) {
    console.warn('Aktuelle Benutzernamen konnten nicht geladen werden:', error);
    return {};
  }
}

// Gibt ein Promise zurück (nicht async) und legt es SOFORT synchron in den Cache,
// damit mehrere gleichzeitige Aufrufe für dieselbe Gruppe (z.B. Promise.all über
// mehrere Spiele) sich das eine In-Flight-Promise teilen statt parallel dieselben
// Daten mehrfach zu laden
function getGroupMembersForBets(groupId) {
  const cached = groupMembersCache[groupId];
  if (cached && (Date.now() - cached.timestamp) < GROUP_MEMBERS_CACHE_TTL) {
    return cached.promise;
  }

  // localStorage hält nur den AUFGELÖSTEN Wert (kein Promise serialisierbar) -
  // übersteht damit Seitenwechsel, während das In-Memory-Promise-Cache oben
  // nur gleichzeitige Aufrufe innerhalb derselben Seite dedupliziert
  const storageKey = `groupMembers_${groupId}`;
  const persisted = lsRead(storageKey);
  if (persisted && (Date.now() - persisted.timestamp) < GROUP_MEMBERS_CACHE_TTL) {
    const promise = Promise.resolve(persisted.data);
    groupMembersCache[groupId] = { promise, timestamp: persisted.timestamp };
    return promise;
  }

  const promise = (async () => {
    const groupDoc = await collections.groups().doc(groupId).get();
    const groupData = groupDoc.data();
    // Defensiv filtern: leere/ungültige Einträge in member_ids würden
    // Query.where('user_id', 'in', chunk) mit "Unsupported field value:
    // undefined" abstürzen lassen
    const memberIds = (groupData?.member_ids || []).filter(id => typeof id === 'string' && id.length > 0);

    const memberPictures = {};
    const memberNames = {};
    await Promise.all(memberIds.map(async (userId) => {
      try {
        const userDoc = await collections.users().doc(userId).get();
        if (userDoc.exists) {
          const userData = userDoc.data();
          memberPictures[userId] = userData.profile_picture || null;
          if (userData.username) memberNames[userId] = userData.username;
        }
      } catch (e) {
        console.error('Error loading user profile picture:', e);
      }
    }));

    const result = { memberIds, memberPictures, memberNames };
    lsWrite(storageKey, { data: result, timestamp: Date.now() });
    return result;
  })();

  groupMembersCache[groupId] = { promise, timestamp: Date.now() };
  return promise;
}

// Cache für Gruppen-Wetten pro (Gruppe, Spiel). Bei einem BEENDETEN Spiel
// ändern sich Tipps/Punkte nie wieder - das Ergebnis wird dann dauerhaft
// (für die gesamte Session) gecacht statt bei jedem Seitenaufruf erneut
// abgefragt zu werden. Bei laufenden/geplanten Spielen gilt nur ein kurzes
// TTL, da sich dort noch etwas ändern kann.
const groupBetsCache = {};
const GROUP_BETS_CACHE_TTL = 30000; // 30 Sekunden für nicht-beendete Spiele

// Löscht alle gecachten Gruppen-Wetten (auch die "permanenten" für beendete
// Spiele) für eine Gruppe - nötig wenn sich die Mitgliederliste ändert, da
// sich sonst z.B. ein neu beigetretenes Mitglied mit einem alten Tipp auf ein
// schon beendetes Spiel nie im Cache zeigen würde
function invalidateGroupBetsCache(groupId) {
  const prefix = `${groupId}::`;
  Object.keys(groupBetsCache).forEach(key => {
    if (key.startsWith(prefix)) delete groupBetsCache[key];
  });
  lsRemovePrefix(`groupBets_${prefix}`);
}

// Ohne Obergrenze sammelt sich pro (Gruppe, Spiel)-Kombination, die je
// abgefragt wurde, ein eigener localStorage-Eintrag an, der nur bei
// Mitgliederänderungen der jeweiligen Gruppe gelöscht wird - über viele
// Wochen/Gruppen hinweg wächst das unbegrenzt (in der Praxis auf über 300
// Einträge beobachtet, siehe Obsidian: Caching-System.md). Das kann den
// gesamten localStorage-Speicher des Ursprungs auffüllen und dadurch ANDERE
// Schreibvorgänge (u.a. Firebase Auths eigene Sitzungsdaten) zum Scheitern
// bringen - vermutlicher Mitverursacher des wiederholten Ausloggens in der
// installierten App. Begrenzt die Anzahl der persistierten Einträge auf ein
// Maximum, entfernt bei Überschreitung die ältesten zuerst.
const GROUP_BETS_CACHE_MAX_ENTRIES = 80;

function pruneGroupBetsCacheIfNeeded() {
  try {
    const prefix = LS_PREFIX + 'groupBets_';
    const keys = Object.keys(localStorage).filter(k => k.startsWith(prefix));
    if (keys.length <= GROUP_BETS_CACHE_MAX_ENTRIES) return;

    const entries = keys.map(k => {
      let timestamp = 0;
      try { timestamp = JSON.parse(localStorage.getItem(k)).timestamp || 0; } catch (e) {}
      return { key: k, timestamp };
    });
    entries.sort((a, b) => a.timestamp - b.timestamp);

    const excess = entries.length - GROUP_BETS_CACHE_MAX_ENTRIES;
    for (let i = 0; i < excess; i++) {
      localStorage.removeItem(entries[i].key);
    }
  } catch (e) {
    // Aufräumen ist nur eine Vorsichtsmaßnahme, darf den eigentlichen Ablauf
    // nie blockieren
  }
}

// Setzt bei Gruppen-Tipps den aktuellen Namen aus den Nutzer-Dokumenten ein (der an den Tipps
// gespeicherte ist eine Momentaufnahme, siehe firebaseUpdateUsername). Das passiert erst beim
// Ausliefern und nicht im Cache: Tipps beendeter Spiele werden dauerhaft gecacht und würden
// sonst für immer den alten Namen zeigen.
async function withCurrentUsernames(groupId, bets) {
  if (bets.length === 0) return bets;
  const memberNames = await getCurrentMemberNames(groupId);
  return bets.map(bet => ({ ...bet, username: memberNames[bet.user_id] || bet.username || '?' }));
}

// ==================== TIPP-ARCHIV ====================
// Die Tipps der archivierten Spiele (ARCHIVED_TIPS_SEASONS in config.js) stehen ohne Namen in
// data/seasons/<Saison>-tips.json: je Spiel eine Liste [Nutzer-Nummer, Tipp Gast, Tipp Heim, Punkte],
// die Nutzer-Nummer verweist auf die Liste "users" (Nutzer-IDs). Die Namen und Profilbilder
// kommen wie sonst live aus den Nutzer-Dokumenten (siehe getGroupMembersForBets). Für diese
// Spiele fragt firebaseGetGroupBets Firestore gar nicht mehr; ist die Datei nicht ladbar, geht
// es wie bisher über Firestore.
let archivedTipsIndexPromise = null; // Promise<Map<Spiel-ID, { users, rows }>>

function loadArchivedTipsFile(season) {
  return fetch(`${ARCHIVE_BASE_URL}${season}-tips.json`)
    .then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(data => {
      if (!data || String(data.season) !== String(season) || !Array.isArray(data.users) || !data.tips || typeof data.tips !== 'object') {
        throw new Error('Tipp-Datei unvollständig');
      }
      return data;
    })
    .catch(error => {
      console.warn(`Tipp-Archiv der Saison ${season} nicht ladbar, nutze Firestore:`, error);
      return null;
    });
}

function getArchivedTipsIndex() {
  if (!archivedTipsIndexPromise) {
    const seasons = typeof ARCHIVED_TIPS_SEASONS !== 'undefined' ? ARCHIVED_TIPS_SEASONS.map(String) : [];
    archivedTipsIndexPromise = Promise.all(seasons.map(loadArchivedTipsFile)).then(files => {
      const index = new Map();
      files.forEach(file => {
        if (!file) return;
        Object.entries(file.tips).forEach(([gameId, rows]) => index.set(gameId, { users: file.users, rows }));
      });
      // Eine nicht ladbare Datei nicht dauerhaft merken: beim nächsten Aufruf erneut versuchen
      if (files.some(file => !file)) archivedTipsIndexPromise = null;
      return index;
    });
  }
  return archivedTipsIndexPromise;
}

// Tipps eines archivierten Spiels für die Mitglieder einer Gruppe (null: Spiel nicht im Tipp-Archiv)
async function getArchivedGroupBets(groupId, gameId) {
  const archived = (await getArchivedTipsIndex()).get(gameId);
  if (!archived) return null;

  const { memberIds, memberPictures } = await getGroupMembersForBets(groupId);
  const members = new Set(memberIds);
  const bets = [];
  archived.rows.forEach(([userNumber, away, home, points]) => {
    const userId = archived.users[userNumber];
    if (!members.has(userId)) return;
    bets.push({
      id: `${gameId}_${userId}`,
      user_id: userId,
      game_id: gameId,
      away_score_prediction: away,
      home_score_prediction: home,
      points_earned: points,
      profile_picture: memberPictures[userId] || null
    });
  });
  return withCurrentUsernames(groupId, bets);
}

async function firebaseGetGroupBets(groupId, gameId, isGameFinished = false) {
  // Ohne gültige gameId würde Query.where('game_id', '==', gameId) mit
  // "Unsupported field value: undefined" abstürzen und damit die komplette
  // Gruppen-Abfrage für ALLE Spiele in diesem Promise.all-Batch mitreißen
  if (!groupId || !gameId) {
    console.warn('firebaseGetGroupBets: ungültige groupId/gameId', groupId, gameId);
    return [];
  }

  // Archiviertes Spiel: Tipps aus der Datei, kein Firestore-Zugriff für die Tipps
  const archivedBets = await getArchivedGroupBets(groupId, gameId);
  if (archivedBets) return archivedBets;

  const cacheKey = `${groupId}::${gameId}`;
  const cached = groupBetsCache[cacheKey];
  if (cached && (cached.permanent || (Date.now() - cached.timestamp) < GROUP_BETS_CACHE_TTL)) {
    return withCurrentUsernames(groupId, cached.bets);
  }

  // Beendete Spiele werden "permanent" gecacht (ändern sich nie mehr) - genau
  // dieser Fall profitiert am meisten davon, auch Seitenwechsel zu überstehen
  const storageKey = `groupBets_${cacheKey}`;
  const persisted = lsRead(storageKey);
  if (persisted && (persisted.permanent || (Date.now() - persisted.timestamp) < GROUP_BETS_CACHE_TTL)) {
    groupBetsCache[cacheKey] = persisted;
    return withCurrentUsernames(groupId, persisted.bets);
  }

  const { memberIds, memberPictures } = await getGroupMembersForBets(groupId);
  if (memberIds.length === 0) return [];

  const allBets = [];

  const chunks = [];
  for (let i = 0; i < memberIds.length; i += 10) {
    chunks.push(memberIds.slice(i, i + 10));
  }

  const snapshots = await Promise.all(
    chunks.map(chunk =>
      collections.bets()
        .where('user_id', 'in', chunk)
        .where('game_id', '==', gameId)
        .get()
    )
  );

  const rawBets = firstBetPerUserAndGame(snapshots.flatMap(snapshot => snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }))));
  rawBets.forEach(betData => {
    const profilePic = memberPictures[betData.user_id] || null;
    allBets.push({
      ...betData,
      profile_picture: profilePic,
      created_at: betData.created_at?.toDate?.()?.toISOString() || betData.created_at
    });
  });

  const entry = { bets: allBets, timestamp: Date.now(), permanent: isGameFinished };
  groupBetsCache[cacheKey] = entry;
  pruneGroupBetsCacheIfNeeded();
  lsWrite(storageKey, entry);

  return withCurrentUsernames(groupId, allBets);
}
