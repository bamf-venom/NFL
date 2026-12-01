// ==================== NFL POINTS - Auswertung eines Spiels ====================
// Gemeinsame Punkte-Logik fuer automation/check-scores.js (die Datenbank und FieldValue werden
// uebergeben, damit sich die Funktion ohne echte Verbindung testen laesst).
//
// Punkte je Tipp: Heimteam-Ergebnis exakt +3, Gastteam-Ergebnis exakt +3, richtiger Gewinner (oder
// Unentschieden) +1, maximal 7.
//
// Absicherung (die Firestore-Regeln pruefen Inhalt und Anzahl der Tipps nicht):
// - Je Spieler zaehlt nur der AELTESTE Tipp eines Spiels (created_at, bei Gleichstand die kleinere
//   Dokument-ID). Weitere Tipps desselben Spielers auf dasselbe Spiel bekommen 0 Punkte.
// - Ein Tipp zaehlt nur mit ganzzahligen Werten von 0 bis 999 (kein Text, keine Objekte, keine
//   Kommazahlen, nichts Negatives); sonst 0 Punkte.
// - Fehlt das Nutzer-Dokument eines Tipp-Besitzers (z.B. nur das Dokument geloescht, der Tipp blieb), wird
//   nur der Tipp bewertet und die Auswertung laeuft normal weiter (frueher brach sie ab, das Spiel war dann
//   schon "beendet" und die Punkte aller uebrigen Spieler blieben teilweise ungebucht).
// - Tipp-Punkte und die zugehoerigen Zaehler am Nutzer-Dokument werden gemeinsam in Paketen (Batches)
//   geschrieben: ein Abbruch laesst nie halb gebuchte Punkte zurueck, ein erneuter Lauf macht mit den
//   noch offenen Differenzen weiter und ist fuer ein Spiel beliebig oft wiederholbar.

const MAX_PREDICTION = 999;
const CHUNK_SIZE = 200; // Tipps je Batch (dazu bis zu 200 Nutzer-Updates, Grenze sind 500 Schreibvorgaenge)

function isValidPrediction(value) {
  return Number.isInteger(value) && value >= 0 && value <= MAX_PREDICTION;
}

function createdMillis(bet) {
  const c = bet.created_at;
  if (c && typeof c.toMillis === 'function') return c.toMillis();
  if (c instanceof Date) return c.getTime();
  const ms = typeof c === 'string' ? new Date(c).getTime() : NaN;
  return Number.isFinite(ms) ? ms : Infinity;
}

// Bewertet alle Tipps eines Spiels. betDocs = Firestore-Dokumente (data(), id, ref).
// Liefert je Tipp { ref, userId, oldPoints, points, counts }.
function scoreBets(betDocs, homeScore, awayScore) {
  const oldest = new Map(); // userId -> { id, t }
  for (const doc of betDocs) {
    const bet = doc.data();
    if (typeof bet.user_id !== 'string' || bet.user_id.length === 0) continue;
    const t = createdMillis(bet);
    const cur = oldest.get(bet.user_id);
    if (!cur || t < cur.t || (t === cur.t && doc.id < cur.id)) oldest.set(bet.user_id, { id: doc.id, t });
  }

  let actualWinner;
  if (homeScore > awayScore) actualWinner = 1;
  else if (awayScore > homeScore) actualWinner = 2;
  else actualWinner = 0;

  return betDocs.map(doc => {
    const bet = doc.data();
    const oldPoints = Number.isFinite(bet.points_earned) ? bet.points_earned : 0;
    const counts = typeof bet.user_id === 'string'
      && oldest.get(bet.user_id)?.id === doc.id
      && isValidPrediction(bet.home_score_prediction)
      && isValidPrediction(bet.away_score_prediction);

    let points = 0;
    if (counts) {
      if (bet.home_score_prediction === homeScore) points += 3;
      if (bet.away_score_prediction === awayScore) points += 3;

      let predictedWinner;
      if (bet.home_score_prediction > bet.away_score_prediction) predictedWinner = 1;
      else if (bet.away_score_prediction > bet.home_score_prediction) predictedWinner = 2;
      else predictedWinner = 0;
      if (predictedWinner === actualWinner) points += 1;
    }
    return { ref: doc.ref, userId: bet.user_id, oldPoints, points, counts };
  });
}

// Wertet ein beendetes Spiel aus und bucht die Differenzen. Mehrfach fuer dasselbe Spiel aufrufbar
// (z.B. nach einer Korrektur des Endstands): verrechnet wird immer die Differenz zu points_earned.
async function calculatePointsForGame(db, FieldValue, gameId, homeScore, awayScore) {
  const betsSnapshot = await db.collection('bets').where('game_id', '==', gameId).get();
  const scored = scoreBets(betsSnapshot.docs, homeScore, awayScore);
  const changes = scored.filter(b => b.points !== b.oldPoints);

  // Welche Besitzer haben noch ein Nutzer-Dokument? (update() auf ein fehlendes Dokument wirft)
  const userIds = [...new Set(scored.map(b => b.userId).filter(id => typeof id === 'string' && id.length > 0))];
  const existing = new Set();
  for (let i = 0; i < userIds.length; i += 300) {
    const refs = userIds.slice(i, i + 300).map(id => db.collection('users').doc(id));
    const snaps = await db.getAll(...refs);
    snaps.forEach(s => { if (s.exists) existing.add(s.id); });
  }

  for (let i = 0; i < changes.length; i += CHUNK_SIZE) {
    const chunk = changes.slice(i, i + CHUNK_SIZE);
    const batch = db.batch();
    const perUser = {};
    for (const b of chunk) {
      batch.update(b.ref, { points_earned: b.points });
      if (typeof b.userId === 'string' && existing.has(b.userId)) {
        const s = perUser[b.userId] || (perUser[b.userId] = { points: 0, winners: 0, scores: 0 });
        s.points += b.points - b.oldPoints;
        s.winners += (b.points > 0 ? 1 : 0) - (b.oldPoints > 0 ? 1 : 0);
        s.scores += (b.points >= 3 ? 1 : 0) - (b.oldPoints >= 3 ? 1 : 0);
      }
    }
    for (const [uid, s] of Object.entries(perUser)) {
      if (s.points === 0 && s.winners === 0 && s.scores === 0) continue;
      batch.update(db.collection('users').doc(uid), {
        total_points: FieldValue.increment(s.points),
        correct_winners: FieldValue.increment(s.winners),
        correct_scores: FieldValue.increment(s.scores),
      });
    }
    await batch.commit();
  }

  // Nur Zahlen zurueckgeben (das Repo und seine Logs sind oeffentlich: keine Namen/IDs ausgeben)
  return {
    bets: scored.length,
    changed: changes.length,
    ignoredBets: scored.filter(b => !b.counts).length,
    ownersWithoutUserDoc: userIds.length - existing.size,
  };
}

module.exports = { calculatePointsForGame, scoreBets, isValidPrediction, createdMillis };
