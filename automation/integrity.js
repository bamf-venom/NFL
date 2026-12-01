// ==================== NFL POINTS - Datenpruefung (Auffaelligkeiten erkennen) ====================
// Reine Auswertung ohne Datenbankzugriff (siehe check-integrity.js): zaehlt Auffaelligkeiten, die auf
// Manipulation oder Fehler hindeuten. Die Firestore-Regeln pruefen Inhalt und Anzahl der Tipps nur zum
// Teil; hier wird kontrolliert, ob die Daten trotzdem in Ordnung sind. Ausgegeben werden NUR Zahlen
// (das Repo und seine Actions-Logs sind oeffentlich: keine Namen, IDs oder E-Mail-Adressen).
//
// Eingabe: Arrays von { id, data } (data = Dokumentdaten, Timestamps duerfen toMillis() haben).

const MAX_USERNAME = 30;
const MAX_GROUP_NAME = 50;
const MAX_PICTURE_LENGTH = 100000;
const MAX_POINTS_PER_BET = 7;
const BET_FIELDS = new Set(['id', 'user_id', 'username', 'game_id', 'home_score_prediction', 'away_score_prediction',
  'points_earned', 'betting_lock_time', 'created_at']);

function ms(value) {
  if (value && typeof value.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  return null;
}

function isScore(v) {
  return Number.isInteger(v) && v >= 0 && v <= 999;
}

function analyze({ users, bets, groups, games }) {
  const c = {
    users: users.length, bets: bets.length, groups: groups.length, games: games.length,
    admins: 0,
    usersCounterNotNumber: 0, usersCounterMismatchBets: 0, usersCounterMismatchPoints: 0,
    usersNameInvalid: 0, usersPictureTooLarge: 0, usersIdFieldMismatch: 0,
    betsDuplicate: 0, betsInvalidPrediction: 0, betsOwnerWithoutUserDoc: 0, betsGameMissing: 0,
    betsAfterKickoff: 0, betsAfterLock: 0, betsPointsBeforeFinish: 0, betsPointsInvalid: 0, betsExtraFields: 0,
    groupsNameInvalid: 0, groupsCodeInvalid: 0, groupsMembersInvalid: 0, groupsAdminNotMember: 0, groupsDuplicateMembers: 0,
  };

  const userIds = new Set(users.map(u => u.id));
  const gameById = new Map();
  games.forEach(g => { gameById.set(g.id, g.data); if (g.data && typeof g.data.id === 'string') gameById.set(g.data.id, g.data); });

  // ---- Tipps
  const betsByUser = new Map();
  const firstByKey = new Map(); // "user|game" -> ersten Tipp merken, weitere zaehlen als Duplikat
  bets.forEach(b => {
    const d = b.data;
    if (typeof d.user_id !== 'string') { c.betsOwnerWithoutUserDoc++; return; }
    (betsByUser.get(d.user_id) || betsByUser.set(d.user_id, []).get(d.user_id)).push(d);
    const key = d.user_id + '\u0000' + d.game_id;
    if (firstByKey.has(key)) c.betsDuplicate++; else firstByKey.set(key, b.id);
    if (!isScore(d.home_score_prediction) || !isScore(d.away_score_prediction)) c.betsInvalidPrediction++;
    if (!userIds.has(d.user_id)) c.betsOwnerWithoutUserDoc++;
    const game = gameById.get(d.game_id);
    if (!game) c.betsGameMissing++;
    const created = ms(d.created_at);
    if (game && created !== null) {
      const kickoff = ms(game.game_date);
      if (kickoff !== null && created > kickoff) c.betsAfterKickoff++;
      const lock = ms(d.betting_lock_time);
      if (lock !== null && created > lock) c.betsAfterLock++;
    }
    if (d.points_earned !== undefined) {
      if (!Number.isInteger(d.points_earned) || d.points_earned < 0 || d.points_earned > MAX_POINTS_PER_BET) c.betsPointsInvalid++;
      else if (d.points_earned > 0 && game && game.status !== 'finished') c.betsPointsBeforeFinish++;
    }
    if (Object.keys(d).some(k => !BET_FIELDS.has(k))) c.betsExtraFields++;
  });

  // ---- Nutzer
  users.forEach(u => {
    const d = u.data;
    if (d.is_admin === true) c.admins++;
    const counters = ['total_points', 'total_bets', 'correct_winners', 'correct_scores'];
    if (counters.some(k => !Number.isFinite(d[k]))) c.usersCounterNotNumber++;
    const mine = betsByUser.get(u.id) || [];
    if (Number.isFinite(d.total_bets) && d.total_bets !== mine.length) c.usersCounterMismatchBets++;
    const sum = mine.reduce((s, b) => s + (Number.isFinite(b.points_earned) ? b.points_earned : 0), 0);
    if (Number.isFinite(d.total_points) && d.total_points !== sum) c.usersCounterMismatchPoints++;
    if (typeof d.username !== 'string' || d.username.trim().length < 2 || d.username.length > MAX_USERNAME) c.usersNameInvalid++;
    if (typeof d.profile_picture === 'string' && d.profile_picture.length > MAX_PICTURE_LENGTH) c.usersPictureTooLarge++;
    if (d.id !== undefined && d.id !== u.id) c.usersIdFieldMismatch++;
  });

  // ---- Gruppen
  groups.forEach(g => {
    const d = g.data;
    if (typeof d.name !== 'string' || d.name.trim().length < 2 || d.name.length > MAX_GROUP_NAME) c.groupsNameInvalid++;
    if (typeof d.invite_code !== 'string' || !/^[A-Z0-9]{8}$/.test(d.invite_code)) c.groupsCodeInvalid++;
    const ids = Array.isArray(d.member_ids) ? d.member_ids : [];
    const members = Array.isArray(d.members) ? d.members : [];
    if (ids.some(id => typeof id !== 'string' || !id) || members.some(m => !m || typeof m.user_id !== 'string')) c.groupsMembersInvalid++;
    if (typeof d.admin_id !== 'string' || !ids.includes(d.admin_id)) c.groupsAdminNotMember++;
    if (new Set(ids).size !== ids.length || new Set(members.map(m => m && m.user_id)).size !== members.length) c.groupsDuplicateMembers++;
  });

  return c;
}

// Vergleicht die Zaehlung mit dem erlaubten Hoechstwert je Pruefung (Baseline, Standard 0).
// "users", "bets", "groups", "games" und "admins" sind Mengen und werden nicht als Abweichung gewertet,
// ausser fuer "admins" gibt es einen erwarteten Wert (expectedAdmins).
function compare(counts, baseline = {}, expectedAdmins = null) {
  const informational = new Set(['users', 'bets', 'groups', 'games', 'admins']);
  const findings = [];
  for (const [key, value] of Object.entries(counts)) {
    if (informational.has(key)) continue;
    const allowed = Number.isFinite(baseline[key]) ? baseline[key] : 0;
    if (value > allowed) findings.push({ key, value, allowed });
  }
  if (Number.isFinite(expectedAdmins) && counts.admins !== expectedAdmins) {
    findings.push({ key: 'admins', value: counts.admins, allowed: expectedAdmins });
  }
  return findings;
}

module.exports = { analyze, compare };
