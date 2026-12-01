// ==================== NFL POINTS - Datenpruefung ====================
// Liest (nur lesend) Nutzer, Tipps, Gruppen und Spiele und zaehlt Auffaelligkeiten, die auf Manipulation
// oder Fehler hindeuten (Doppel-Tipps, Tipps nach dem Anstoss, Punkte, die nicht zu den Tipps passen, ungueltige
// Werte, Gruppen mit unplausiblen Listen ...), siehe integrity.js. Das Ergebnis sind NUR ZAHLEN (das Repo und
// seine Actions-Logs sind oeffentlich: keine Namen, IDs oder E-Mail-Adressen).
//
// Laeuft taeglich (.github/workflows/integrity-check.yml). Der Lauf schlaegt fehl (rotes Kreuz, GitHub schickt
// eine E-Mail), sobald eine Zahl ueber dem erlaubten Wert in integrity-baseline.json liegt - bekannte, geprueft
// harmlose Altfaelle stehen dort als erlaubte Hoechstwerte. Optional: EXPECTED_ADMIN_COUNT (Secret oder Variable)
// = erwartete Zahl der Admin-Konten; weicht sie ab, schlaegt der Lauf ebenfalls fehl.

const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const { analyze, compare } = require('./integrity');

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();

async function load(name) {
  const snapshot = await db.collection(name).get();
  return snapshot.docs.map(doc => ({ id: doc.id, data: doc.data() }));
}

async function main() {
  const [users, bets, groups, games] = await Promise.all([load('users'), load('bets'), load('groups'), load('games')]);
  const counts = analyze({ users, bets, groups, games });

  let baseline = {};
  try {
    baseline = JSON.parse(fs.readFileSync(path.join(__dirname, 'integrity-baseline.json'), 'utf8'));
  } catch (e) {
    console.log('Keine integrity-baseline.json gefunden: alle Werte ausser den Mengen muessen 0 sein.');
  }
  const expectedAdmins = process.env.EXPECTED_ADMIN_COUNT ? Number(process.env.EXPECTED_ADMIN_COUNT)
    : (Number.isFinite(baseline.expectedAdmins) ? baseline.expectedAdmins : null);
  const findings = compare(counts, baseline, expectedAdmins);

  console.log('Datenpruefung (nur Zahlen):');
  for (const [key, value] of Object.entries(counts)) {
    const allowed = key !== 'admins' && Number.isFinite(baseline[key]) ? ` (erlaubt: ${baseline[key]})` : (key === 'admins' && Number.isFinite(baseline.expectedAdmins) ? ` (erwartet: ${baseline.expectedAdmins})` : '');
    console.log(`  ${key.padEnd(30)} ${value}${allowed}`);
  }
  if (findings.length === 0) {
    console.log('\nAlles im erwarteten Rahmen.');
    return;
  }
  console.error('\nAUFFAELLIG - ueber dem erlaubten Wert:');
  for (const f of findings) console.error(`  ${f.key}: ${f.value} (erlaubt ${f.allowed})`);
  console.error('\nPruefen (Firebase Console -> Firestore) und, falls harmlos, die Baseline in automation/integrity-baseline.json anpassen.');
  process.exitCode = 1;
}

main()
  .then(() => process.exit(process.exitCode || 0))
  .catch(error => {
    console.error('Unerwarteter Fehler:', error.message);
    process.exit(1);
  });
