// Games page logic

Object.assign(TRANSLATIONS.de, {
  games_title: 'Spiele', games_subtitle: 'Wähle ein Spiel und platziere deine Wette',
  no_group: 'Keine Gruppe',
  week_wildcard: 'Wild Card Weekend', week_divisional: 'Divisional Playoffs',
  week_conference: 'Conference Championships', week_superbowl: 'Super Bowl',
  error_loading_games: 'Die Spiele konnten nicht geladen werden. Bitte versuche es erneut.',
  no_games_found: 'Keine Spiele gefunden',
  no_games_user: 'Es sind noch keine Spiele geplant.',
  status_locked: 'GESPERRT', lock_title_locked: 'Tipp gesperrt - Spiel läuft/ist beendet',
  lock_title_open: 'Tipp noch möglich', my_pick: 'Dein Tipp',
  no_group_bets: 'Noch keine Wetten in der Gruppe',
  back_to_games: 'Zurück zu den Spielen',
  intl_label: 'International Series',
  week_all_short: 'Alle', ws_season: 'Saison {s}',
  ws_live: 'Läuft',
  ws_points: 'Punkte', ws_tips: 'Tipps', ws_hits: 'Treffer', ws_exact: 'Exakt',
  ws_week_points: '{week}: {n} Punkte',
  week_prev: 'Vorherige Woche', week_next: 'Nächste Woche'
});
Object.assign(TRANSLATIONS.en, {
  games_title: 'Games', games_subtitle: 'Choose a game and place your bet',
  no_group: 'No group',
  week_wildcard: 'Wild Card Weekend', week_divisional: 'Divisional Playoffs',
  week_conference: 'Conference Championships', week_superbowl: 'Super Bowl',
  error_loading_games: 'The games could not be loaded. Please try again.',
  no_games_found: 'No games found',
  no_games_user: 'No games have been scheduled yet.',
  status_locked: 'LOCKED', lock_title_locked: 'Picks locked - game is live/finished',
  lock_title_open: 'Picks still open', my_pick: 'Your pick',
  no_group_bets: 'No picks in this group yet',
  back_to_games: 'Back to games',
  intl_label: 'International Series',
  week_all_short: 'All', ws_season: 'Season {s}',
  ws_live: 'In progress',
  ws_points: 'Points', ws_tips: 'Picks', ws_hits: 'Hits', ws_exact: 'Exact',
  ws_week_points: '{week}: {n} points',
  week_prev: 'Previous week', week_next: 'Next week'
});

let gamesData = [];
let userBetsMap = {}; // Map von game_id zu eigener Wette
let userGroups = []; // Gruppen des Users
let selectedWeek = null;
let selectedSeason = null; // Season Filter
let selectedGroupId = null; // Gewählte Gruppe für Filter
let groupBetsMap = {}; // Map von game_id zu Array von Gruppen-Wetten

// Save filter state to localStorage
function saveFilterState() {
  const filterState = {
    season: selectedSeason,
    week: selectedWeek,
    groupId: selectedGroupId,
    scrollY: window.scrollY
  };
  localStorage.setItem('nflpoints_games_filter', JSON.stringify(filterState));
}

// Load filter state from localStorage
function loadFilterState() {
  try {
    const saved = localStorage.getItem('nflpoints_games_filter');
    if (saved) {
      const state = JSON.parse(saved);
      selectedSeason = state.season || null;
      selectedWeek = state.week || null;
      selectedGroupId = state.groupId || null;
      
      // Restore scroll position after a small delay (after render)
      if (state.scrollY) {
        setTimeout(() => {
          window.scrollTo(0, state.scrollY);
        }, 100);
      }
    }
  } catch (e) {
    console.log('No saved filter state');
  }
}

// Initialize games page
async function initGamesPage() {
  // Load saved filter state FIRST
  loadFilterState();

  // Zuerst nur EINE Saison laden (gespeicherte Auswahl oder aktuelle NFL-Saison) -
  // deutlich schneller als alle jemals gespielten Saisons auf einmal, da die
  // aktuelle Woche ohnehin nur aus dieser einen Saison kommt
  const initialSeason = selectedSeason || getCurrentNFLSeason();

  await loadGames(initialSeason);
  populateSeasonFilter(); // Season first - will auto-select current season if none saved
  populateWeekFilter();

  // Render games with filters applied
  renderGames();

  // Live-Countdown bis zur Wett-Sperre neben dem "GEPLANT"-Badge - aktualisiert
  // die Anzeige jede Sekunde ohne Re-Render, rendert Liste/Detail nur neu wenn
  // ein Countdown abläuft (Badge muss dann auf "GESPERRT" wechseln)
  startBettingCountdownTicker(
    gameId => gamesData.find(g => g.id === gameId),
    handleBettingCountdownExpired
  );

  // Deep-Link/Reload während eine Spiel-Detail-Ansicht offen war - direkt
  // dorthin springen statt erst kurz die Liste zu zeigen
  const deepLinkGameId = new URLSearchParams(window.location.search).get('game');
  if (deepLinkGameId) {
    openGameDetail(deepLinkGameId, { pushState: false });
  }

  // Wochen-Leiste (Handy, Klick auf eine Kachel wählt die Woche) und Pfeile neben dem Dropdown (Computer)
  document.getElementById('week-strip').addEventListener('click', handleWeekStripClick);
  document.getElementById('week-prev').addEventListener('click', () => stepWeek(-1));
  document.getElementById('week-next').addEventListener('click', () => stepWeek(1));

  // Week filter change
  document.getElementById('week-filter').addEventListener('change', function(e) {
    selectedWeek = e.target.value ? parseInt(e.target.value) : null;
    saveFilterState();
    renderGames();
  });

  // Season filter change
  document.getElementById('season-filter').addEventListener('change', async function(e) {
    selectedSeason = e.target.value; // Always required now
    selectedWeek = null; // Reset week when season changes to auto-select new current week

    // Falls die gewählte Saison noch nicht (vollständig) geladen ist, jetzt
    // nachladen. Der Hintergrund-Fetch (loadAllSeasonsInBackground) lädt zwar
    // irgendwann alle Saisons, aber falls der Nutzer schneller klickt als der
    // im Hintergrund fertig wird, holen wir die Saison hier gezielt nach.
    if (!gamesData.some(g => g.season === selectedSeason)) {
      try {
        const seasonGames = await firebaseGetGames({ season: selectedSeason });
        // Mit bereits geladenen Spielen anderer Saisons zusammenführen
        const otherSeasons = gamesData.filter(g => g.season !== selectedSeason);
        gamesData = [...otherSeasons, ...seasonGames];
      } catch (error) {
        console.error('Error loading season on demand:', error);
      }
    }

    // Update week filter based on selected season
    populateWeekFilter();
    saveFilterState();

    // Ist eine Gruppe gewählt, brauchen die Spiele der neuen Saison deren Tipps (geladen werden
    // nur die der gewählten Saison, siehe loadGroupBets)
    if (selectedGroupId) {
      groupBetsMap = {};
      await loadGroupBets();
    }
    renderGames();
  });

  // Group filter change - note: event listener is already added in populateGroupFilter

  // Im Hintergrund alle übrigen Saisons nachladen, ohne die schnelle initiale
  // Anzeige zu blockieren
  loadAllSeasonsInBackground();
}

// Load games from Firebase
// seasonFilter: wenn gesetzt, wird NUR diese Saison geladen (schneller initialer
// Ladevorgang) statt aller jemals gespielten Saisons. Der Rest wird danach im
// Hintergrund nachgeladen, siehe loadAllSeasonsInBackground().
async function loadGames(seasonFilter = null) {
  try {
    // Lade Spiele, User-Wetten, Gruppen und aktuellen User parallel
    const [games, userBets, groups, freshUser] = await Promise.all([
      firebaseGetGames(seasonFilter ? { season: seasonFilter } : {}),
      firebaseGetCurrentUserBets(),
      firebaseGetUserGroups(),
      firebaseGetCurrentUser()
    ]);

    // Update currentUser mit frischen Daten (inkl. profile_picture)
    if (freshUser) {
      currentUser = freshUser;
      localStorage.setItem('user', JSON.stringify(currentUser));
    }

    gamesData = games;
    userGroups = groups;

    // Erstelle Map von game_id zu eigener Wette
    userBetsMap = {};
    userBets.forEach(bet => {
      userBetsMap[bet.game_id] = bet;
    });

    // Populate group filter (will restore saved group selection)
    populateGroupFilter();

    // Load group bets if a group was previously selected and still valid
    if (selectedGroupId && userGroups.find(g => g.id === selectedGroupId)) {
      await loadGroupBets();
    }

    // Don't render here - let populateSeasonFilter and populateWeekFilter handle it
  } catch (error) {
    console.error('Error loading games:', error);
    document.getElementById('games-container').innerHTML = `
      <div class="card empty-state">
        <i class="fas fa-exclamation-triangle fa-3x empty-icon" style="color: var(--error);"></i>
        <h3 class="empty-title">${t('error_loading_title')}</h3>
        <p class="empty-text">${t('error_loading_games')}</p>
        <button class="btn btn-primary" onclick="loadGames()">${t('btn_retry')}</button>
      </div>
    `;
  }
}

// Lädt im Hintergrund (nicht blockierend) ALLE Saisons nach, damit der
// Saison-Filter alle historischen Optionen zeigt und ein späterer Wechsel der
// Saison keinen zusätzlichen Ladevorgang mehr braucht. Die aktuell sichtbare
// Auswahl (Season+Woche) bleibt dabei unverändert - es werden nur weitere
// Optionen im Filter ergänzt.
async function loadAllSeasonsInBackground() {
  try {
    const allGames = await firebaseGetGames();

    const loadedSeasons = new Set(gamesData.map(g => g.season));
    const allSeasons = new Set(allGames.map(g => g.season));

    if (allSeasons.size > loadedSeasons.size) {
      // Nur die NOCH NICHT geladenen Saisons ergänzen. Früher wurde gamesData
      // komplett durch allGames ersetzt - die Liste der "alle Saisons"-Abfrage
      // hat aber einen eigenen Cache mit eigenem Alter und konnte deshalb
      // Spiele der aktuellen Saison nicht (mehr) enthalten, die die frisch
      // geladene Saison-Liste noch hatte: Spiele verschwanden kurz nach dem
      // Laden aus der Anzeige, je nach Nutzer unterschiedlich.
      const additionalGames = allGames.filter(g => !loadedSeasons.has(g.season));
      gamesData = [...gamesData, ...additionalGames]
        .sort((a, b) => new Date(a.game_date) - new Date(b.game_date));
      populateSeasonFilter();
    }
  } catch (error) {
    console.error('Error loading additional seasons in background:', error);
  }
}

// Populate group filter
function populateGroupFilter() {
  const filterContainer = document.querySelector('.filter-container');
  
  // Entferne ALLE alten Group Filter Elemente (Wrapper UND Select)
  document.querySelectorAll('.custom-select[data-testid="group-filter"], #group-filter').forEach(el => {
    const wrapper = el.closest('.custom-select');
    if (wrapper) {
      wrapper.remove();
    } else {
      el.remove();
    }
  });
  
  // Nur anzeigen wenn User in mindestens einer Gruppe ist
  if (userGroups.length === 0) return;
  
  const groupFilterHTML = `
    <select id="group-filter" class="form-input" style="width: auto; min-width: 150px;" data-testid="group-filter">
      <option value="none">${t('no_group')}</option>
      ${userGroups.map(g => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`).join('')}
    </select>
  `;
  
  filterContainer.insertAdjacentHTML('beforeend', groupFilterHTML);
  
  // Restore saved group selection if valid
  const groupFilter = document.getElementById('group-filter');
  if (selectedGroupId) {
    const validGroup = userGroups.find(g => g.id === selectedGroupId);
    if (validGroup) {
      groupFilter.value = selectedGroupId;
    } else {
      selectedGroupId = null;
      saveFilterState();
    }
  }
  
  // Event listener hinzufügen
  groupFilter.addEventListener('change', async function(e) {
    const value = e.target.value;
    const newGroupId = (value === 'none' || value === '') ? null : value;
    
    // Verhindere doppelte Klicks während Daten laden
    if (groupFilter.disabled) return;
    
    selectedGroupId = newGroupId;
    saveFilterState();
    
    // Leere groupBetsMap SOFORT
    groupBetsMap = {};
    
    // Wenn eine Gruppe ausgewählt, lade deren Wetten
    if (selectedGroupId) {
      // Deaktiviere Filter während Laden
      groupFilter.disabled = true;
      groupFilter.style.opacity = '0.6';
      
      try {
        await loadGroupBets();
      } finally {
        // Reaktiviere Filter
        groupFilter.disabled = false;
        groupFilter.style.opacity = '1';
      }
    }
    
    // Rendere nur EINMAL am Ende
    renderGames();
  });
}

// Load bets from selected group
async function loadGroupBets() {
  // Sofort leeren wenn keine Gruppe ausgewählt
  if (!selectedGroupId || selectedGroupId === 'none') {
    groupBetsMap = {};
    return;
  }
  
  // Merke aktuelle Gruppe und Saison für Race-Condition Check
  const loadingGroupId = selectedGroupId;
  const loadingSeason = selectedSeason;
  
  try {
    const tempGroupBetsMap = {};
    
    // Lade alle Wetten für jedes Spiel von der Gruppe parallel für bessere Performance.
    // Nur für die gewählte Saison: die Liste zeigt ohnehin nur sie, und jedes Spiel einer
    // anderen Saison wäre eine eigene Datenbank-Abfrage (bei einem Saisonwechsel wird neu geladen)
    const promises = gamesData.filter(game => game && game.id && (!loadingSeason || game.season === loadingSeason)).map(async (game) => {
      // Prüfe ob Gruppe noch die gleiche ist (früher Abbruch)
      if (selectedGroupId !== loadingGroupId || selectedSeason !== loadingSeason) return null;

      const bets = await firebaseGetGroupBets(loadingGroupId, game.id, game.status === 'finished');
      if (bets.length > 0) {
        return { gameId: game.id, bets };
      }
      return null;
    });
    
    const results = await Promise.all(promises);
    
    // Prüfe nochmal ob Gruppe und Saison noch die gleichen sind nach dem Laden
    if (selectedGroupId !== loadingGroupId || selectedSeason !== loadingSeason) {
      console.log('Group or season changed during load, discarding results');
      return;
    }
    
    // Ergebnisse in Map übertragen
    results.forEach(result => {
      if (result) {
        tempGroupBetsMap[result.gameId] = result.bets;
      }
    });
    
    groupBetsMap = tempGroupBetsMap;
  } catch (error) {
    console.error('Error loading group bets:', error);
    // Nur leeren wenn noch gleiche Gruppe
    if (selectedGroupId === loadingGroupId) {
      groupBetsMap = {};
    }
  }
}

// Format season display name (e.g., "2025" -> "2025/2026")
function getSeasonDisplayName(season) {
  const startYear = parseInt(season);
  const endYear = startYear + 1;
  return `${startYear}/${endYear}`;
}

// Determine current NFL season based on date
// NFL season starts in September and ends in February
function getCurrentNFLSeason() {
  const now = new Date();
  const month = now.getMonth(); // 0-11
  const year = now.getFullYear();
  
  // NFL Season: September (month 8) to February (month 1)
  // If January or February, we're in the previous year's season
  if (month <= 1) { // January or February
    return (year - 1).toString();
  }
  // If March to August, no active season - return previous season
  if (month >= 2 && month <= 7) {
    return (year - 1).toString();
  }
  // September onwards - current year's season
  return year.toString();
}

// Determine current week based on games in the selected season
function getCurrentWeekForSeason(season) {
  const now = new Date();
  
  // Get games for this season
  const seasonGames = gamesData.filter(g => g.season === season);
  if (seasonGames.length === 0) return null;
  
  // Get all weeks in this season sorted
  const weeks = [...new Set(seasonGames.map(g => g.week))].sort((a, b) => a - b);
  if (weeks.length === 0) return null;
  
  // Find the latest week that has started or is currently active
  let currentWeek = null;
  
  for (const week of weeks) {
    const weekGames = seasonGames.filter(g => g.week === week);
    const firstGameDate = new Date(Math.min(...weekGames.map(g => new Date(g.game_date).getTime())));
    const lastGameDate = new Date(Math.max(...weekGames.map(g => new Date(g.game_date).getTime())));
    
    // If the first game of this week hasn't started yet, use the previous week
    if (firstGameDate > now) {
      break;
    }
    
    currentWeek = week;
    
    // If we're currently within this week's games (between first and last game + 1 day buffer)
    const weekEndBuffer = new Date(lastGameDate.getTime() + 24 * 60 * 60 * 1000);
    if (now <= weekEndBuffer) {
      break;
    }
  }
  
  // If no current week found (season hasn't started), return first week
  if (currentWeek === null) {
    currentWeek = weeks[0];
  }
  
  // Check if season is over (all games finished)
  const allGamesFinished = seasonGames.every(g => g.status === 'finished');
  const lastWeek = weeks[weeks.length - 1];
  
  // If season is over, show the last week (Super Bowl is week 22)
  if (allGamesFinished) {
    return lastWeek;
  }
  
  return currentWeek;
}

// Populate season filter - always requires a season selection
function populateSeasonFilter() {
  const seasons = [...new Set(gamesData.map(g => g.season))].sort((a, b) => b - a); // Newest first
  const filter = document.getElementById('season-filter');
  
  if (!filter) return;
  
  // Clear existing options - NO "Alle Saisons" option
  filter.innerHTML = '';
  
  // Add seasons with proper display name
  seasons.forEach((season, index) => {
    const option = document.createElement('option');
    option.value = season;
    option.textContent = getSeasonDisplayName(season);
    filter.appendChild(option);
  });
  
  // Check if saved season is still valid
  if (selectedSeason && seasons.includes(selectedSeason)) {
    // Use saved season
    filter.value = selectedSeason;
  } else if (seasons.length > 0) {
    // Auto-select current NFL season or latest available
    const currentNFLSeason = getCurrentNFLSeason();
    
    // Try to find the current NFL season in available seasons
    if (seasons.includes(currentNFLSeason)) {
      selectedSeason = currentNFLSeason;
    } else {
      // Fallback to newest available season
      selectedSeason = seasons[0];
    }
    filter.value = selectedSeason;
  }
  
  // Save the initial state
  saveFilterState();
}

// Get display name for week (including playoffs)
function getWeekDisplayName(week) {
  switch (week) {
    case 19: return t('week_wildcard');
    case 20: return t('week_divisional');
    case 21: return t('week_conference');
    case 22: return t('week_superbowl');
    default: return t('week_n', { n: week });
  }
}

// Populate week filter
function populateWeekFilter() {
  // Filter weeks based on selected season (always required now)
  let filteredGames = gamesData;
  if (selectedSeason) {
    filteredGames = gamesData.filter(g => g.season === selectedSeason);
  }
  
  const weeks = [...new Set(filteredGames.map(g => g.week))].sort((a, b) => a - b);
  const filter = document.getElementById('week-filter');
  
  // Clear existing options
  filter.innerHTML = `<option value="">${t('all_weeks')}</option>`;
  
  weeks.forEach(week => {
    const option = document.createElement('option');
    option.value = week;
    option.textContent = getWeekDisplayName(week);
    filter.appendChild(option);
  });

  // Punkte je Woche als Zusatzangabe in der Dropdown-Liste
  if (selectedSeason) {
    const stats = computeWeekStats(selectedSeason);
    syncWeekFilterMeta(stats.weeks, stats.total);
  }
  
  // Check if saved week is still valid for this season
  if (selectedWeek && weeks.includes(selectedWeek)) {
    // Use saved week
    filter.value = selectedWeek;
  } else if (selectedSeason) {
    // Auto-select current week if no valid saved week
    const currentWeek = getCurrentWeekForSeason(selectedSeason);
    if (currentWeek !== null && weeks.includes(currentWeek)) {
      selectedWeek = currentWeek;
      filter.value = selectedWeek;
    } else {
      selectedWeek = null;
      filter.value = '';
    }
  } else {
    selectedWeek = null;
    filter.value = '';
  }
  
  // Save state after week is set
  saveFilterState();
}

// Wird aufgerufen sobald ein Wett-Sperre-Countdown abläuft. Rendert die Liste
// neu (Badge wechselt auf "GESPERRT") und, falls gerade eine Detail-Ansicht
// offen ist, auch diese (currentGameData/renderGameDetail aus game-detail.js,
// läuft auf derselben Seite und teilt sich den globalen Scope)
function handleBettingCountdownExpired() {
  renderGames();
  if (typeof currentGameData !== 'undefined' && currentGameData) {
    renderGameDetail();
  }
}

// Seitenweiter Super-Bowl-Konfetti-Effekt (celebration.js): soll nur laufen,
// wenn der Super-Bowl-Filter aktiv ist (Woche 22 der gewählten Saison), die
// Liste sichtbar ist (nicht die Detail-Ansicht) und es das Spiel gibt. Bei
// "Alle Wochen" gibt es bewusst keinen Effekt.
function updateSuperBowlPageEffect() {
  const listView = document.getElementById('games-list-view');
  const listVisible = !!listView && !listView.classList.contains('hidden');
  const superBowl = listVisible && Number(selectedWeek) === SUPER_BOWL_WEEK
    ? gamesData.find(g => g.season === selectedSeason && isSuperBowlGame(g))
    : null;
  syncSuperBowlPageEffect(superBowl || null);
}

// ==================== WOCHEN-LEISTE UND ZUSAMMENFASSUNG ====================
// Wochen-Leiste über der Spieleliste (statt des Wochen-Dropdowns): eine Kachel je Woche der
// gewählten Saison, bei Wochen mit Ergebnissen steht darunter, wie viele Punkte man selbst
// gemacht hat. Die Zusammenfassungskarte darunter zeigt die Zahlen der gewählten Woche (oder der
// ganzen Saison bei "Alle"). Alles wird aus gamesData + userBetsMap (den eigenen Tipps) berechnet,
// es kommt nichts zusätzlich aus der Datenbank.

// Kennzahlen je Woche und für die ganze Saison
function computeWeekStats(season) {
  const emptyStats = () => ({ games: 0, finished: 0, live: 0, tips: 0, finishedTips: 0, points: 0, hits: 0, exact: 0 });
  const weeks = new Map();
  const total = emptyStats();

  gamesData.filter(game => game.season === season).forEach(game => {
    if (!weeks.has(game.week)) weeks.set(game.week, emptyStats());
    const week = weeks.get(game.week);
    const bet = userBetsMap[game.id];

    [week, total].forEach(stats => {
      stats.games++;
      if (game.status === 'finished') stats.finished++;
      if (game.status === 'live') stats.live++;
      if (!bet) return;
      stats.tips++;
      if (game.status === 'finished') {
        const points = bet.points_earned || 0;
        stats.finishedTips++;
        stats.points += points;
        if (points > 0) stats.hits++;
        if (points >= 7) stats.exact++; // 3 + 3 + 1: beide Ergebnisse und der Sieger richtig
      }
    });
  });

  return { weeks, total };
}

// done = alle Spiele der Woche beendet, live = Woche läuft (mindestens ein Spiel beendet oder live)
function getWeekProgress(stats) {
  if (stats.games > 0 && stats.finished === stats.games) return 'done';
  if (stats.finished > 0 || stats.live > 0) return 'live';
  return 'open';
}

function getWeekChipLabel(week) {
  switch (week) {
    case 19: return 'WC';
    case 20: return 'DIV';
    case 21: return 'CONF';
    case 22: return 'SB';
    default: return String(week);
  }
}

let lastCenteredWeekKey = null;

// Punkte einer Woche als Zusatzangabe rechts in der Zeile des Wochen-Dropdowns (Computer). Setzt
// data-meta an den <option>-Elementen; custom-select.js zeichnet die Liste neu, wenn sich Optionen
// ändern - bei geänderter Angabe genügt es, den Text der ersten Option neu zu setzen.
function syncWeekFilterMeta(weekStats, total) {
  const select = document.getElementById('week-filter');
  if (!select) return;
  let changed = false;
  [...select.options].forEach(option => {
    const stats = option.value === '' ? total : weekStats.get(Number(option.value));
    const meta = stats && stats.finishedTips > 0 ? `${stats.points} ${t('pts_short')}` : '';
    if ((option.dataset.meta || '') !== meta) {
      option.dataset.meta = meta;
      changed = true;
    }
  });
  if (changed && select.options.length) select.options[0].textContent = select.options[0].textContent;
}

// Pfeile neben dem Wochen-Dropdown: eine Woche zurück/vor (bei "Alle Wochen" und am Rand gesperrt)
function syncWeekSteppers(sortedWeeks) {
  const prev = document.getElementById('week-prev');
  const next = document.getElementById('week-next');
  if (!prev || !next) return;
  const index = selectedWeek ? sortedWeeks.indexOf(selectedWeek) : -1;
  prev.disabled = index <= 0;
  next.disabled = index === -1 || index >= sortedWeeks.length - 1;
  prev.setAttribute('aria-label', t('week_prev'));
  next.setAttribute('aria-label', t('week_next'));
}

function stepWeek(direction) {
  const select = document.getElementById('week-filter');
  if (!select || !selectedWeek) return;
  const weeks = [...select.options].filter(option => option.value !== '').map(option => Number(option.value));
  const target = weeks[weeks.indexOf(selectedWeek) + direction];
  if (target === undefined) return;
  select.value = String(target);
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

function renderWeekNav() {
  const nav = document.getElementById('week-nav');
  const strip = document.getElementById('week-strip');
  if (!nav || !strip) return;

  const { weeks, total } = computeWeekStats(selectedSeason);
  syncWeekFilterMeta(weeks, total);
  syncWeekSteppers([...weeks.keys()].sort((a, b) => a - b));
  if (weeks.size === 0) {
    nav.hidden = true;
    return;
  }

  const currentWeek = getCurrentWeekForSeason(selectedSeason);
  const chip = (week, label, stats, isText, ariaLabel) => {
    const progress = getWeekProgress(stats);
    const showPoints = stats.finishedTips > 0;
    const isSelected = week === null ? !selectedWeek : week === selectedWeek;
    const classes = [
      'week-chip',
      isSelected ? 'is-selected' : '',
      isText ? 'is-text' : '',
      week !== null ? `is-${progress}` : '',
      week !== null && week === currentWeek ? 'is-current' : '',
      showPoints ? (stats.points > 0 ? 'has-points' : 'has-points zero') : ''
    ].filter(Boolean).join(' ');
    return `
      <button type="button" class="${classes}" data-week="${week === null ? '' : week}" aria-pressed="${isSelected}"
              aria-label="${escapeHtml(ariaLabel)}" data-testid="week-chip-${week === null ? 'all' : week}">
        <span class="week-chip-label">${label}</span>
        <span class="week-chip-pts">${showPoints ? stats.points : ''}</span>
      </button>`;
  };

  const sortedWeeks = [...weeks.keys()].sort((a, b) => a - b);
  const previousScroll = strip.scrollLeft;
  strip.innerHTML =
    chip(null, t('week_all_short'), total, true, t('all_weeks')) +
    sortedWeeks.map(week => {
      const stats = weeks.get(week);
      const name = getWeekDisplayName(week);
      const aria = stats.finishedTips > 0 ? t('ws_week_points', { week: name, n: stats.points }) : name;
      return chip(week, getWeekChipLabel(week), stats, week >= 19, aria);
    }).join('');
  nav.hidden = false;
  strip.scrollLeft = previousScroll; // ein Neuaufbau (z.B. durch Countdown) soll die Leiste nicht zurückspringen lassen

  // Die gewählte Woche in die Mitte holen - nur wenn sich die Auswahl geändert hat
  const centerKey = `${selectedSeason}:${selectedWeek}`;
  const activeChip = strip.querySelector('.week-chip.is-selected');
  if (activeChip && centerKey !== lastCenteredWeekKey) {
    const firstTime = lastCenteredWeekKey === null;
    lastCenteredWeekKey = centerKey;
    const left = activeChip.offsetLeft - (strip.clientWidth - activeChip.offsetWidth) / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: firstTime ? 'auto' : 'smooth' });
  }
}

function renderWeekSummary() {
  const el = document.getElementById('week-summary');
  if (!el) return;

  const { weeks, total } = computeWeekStats(selectedSeason);
  const isSeason = !selectedWeek;
  const stats = isSeason ? total : weeks.get(selectedWeek);
  if (weeks.size === 0 || !stats) {
    el.hidden = true;
    return;
  }

  const progress = getWeekProgress(stats);
  const kicker = isSeason
    ? t('ws_season', { s: getSeasonDisplayName(selectedSeason) })
    : getWeekDisplayName(selectedWeek);
  // Status wie bei den Spielkarten: beendet = rot (BEENDET/FINISHED), geplant = grün
  // (GEPLANT/SCHEDULED); dazwischen (Woche läuft) gelb
  const statusBadge = {
    done: { cls: 'badge-error', text: t('status_finished') },
    live: { cls: 'badge-warning', text: t('ws_live') },
    open: { cls: 'badge-success', text: t('status_scheduled') }
  }[progress];
  const hasResults = stats.finished > 0;
  const hasFinishedTips = stats.finishedTips > 0;

  el.className = `week-summary${isSeason ? ' is-season' : ` is-${progress}`}`;
  el.innerHTML = `
    <div class="week-summary-head">
      <span class="week-summary-kicker">${escapeHtml(kicker)}</span>
      ${isSeason ? '' : `<span class="badge ${statusBadge.cls}" data-testid="week-summary-status">${statusBadge.text}</span>`}
    </div>
    <div class="week-summary-grid">
      <div class="ws-cell ws-main">
        <span class="ws-value" data-testid="week-summary-points">${hasResults ? stats.points : '–'}</span>
        <span class="ws-label">${t('ws_points')}</span>
      </div>
      <div class="ws-cell">
        <span class="ws-value" data-testid="week-summary-tips">${stats.tips}${isSeason ? '' : `<small>/${stats.games}</small>`}</span>
        <span class="ws-label">${t('ws_tips')}</span>
      </div>
      <div class="ws-cell">
        <span class="ws-value" data-testid="week-summary-hits">${hasFinishedTips ? `${stats.hits}<small>/${stats.finishedTips}</small>` : '–'}</span>
        <span class="ws-label">${t('ws_hits')}</span>
      </div>
      <div class="ws-cell">
        <span class="ws-value" data-testid="week-summary-exact">${hasFinishedTips ? stats.exact : '–'}</span>
        <span class="ws-label">${t('ws_exact')}</span>
      </div>
    </div>
  `;
  el.hidden = false;
}

// Klick auf eine Kachel der Wochen-Leiste: über das (ausgeblendete) Wochen-Select gehen,
// dessen change-Handler Auswahl speichern und neu rendern erledigt
function handleWeekStripClick(event) {
  const chip = event.target.closest('.week-chip');
  if (!chip) return;
  const select = document.getElementById('week-filter');
  if (!select || select.value === chip.dataset.week) return;
  select.value = chip.dataset.week;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

// Render games list
function renderGames() {
  const container = document.getElementById('games-container');
  const user = currentUser;

  // Seitenweiter Super-Bowl-Konfetti-Effekt: läuft nur bei aktivem
  // Super-Bowl-Filter (siehe celebration.js). Unabhängig vom gerenderten
  // Inhalt, deshalb gleich hier am Anfang für alle Pfade unten.
  updateSuperBowlPageEffect();

  // Wochen-Leiste und Zusammenfassung (eigene Punkte) über der Liste
  renderWeekNav();
  renderWeekSummary();

  let filteredGames = gamesData;
  
  // Apply season filter
  if (selectedSeason) {
    filteredGames = filteredGames.filter(g => g.season === selectedSeason);
  }
  
  // Apply week filter
  if (selectedWeek) {
    filteredGames = filteredGames.filter(g => g.week === selectedWeek);
  }
  
  if (filteredGames.length === 0) {
    container.innerHTML = `
      <div class="card empty-state">
        <i class="fas fa-calendar fa-3x empty-icon"></i>
        <h3 class="empty-title">${t('no_games_found')}</h3>
        <p class="empty-text">
          ${t('no_games_user')}
        </p>
      </div>
    `;
    return;
  }
  
  // Group games by date
  const groupedGames = filteredGames.reduce((acc, game) => {
    const date = new Date(game.game_date).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(game);
    return acc;
  }, {});
  
  let html = '';
  let gameIndex = 0; // Global index for staggered animation
  
  Object.entries(groupedGames).forEach(([date, dateGames]) => {
    html += `
      <div class="games-date-group">
        <div class="date-header">
          <i class="fas fa-calendar"></i>
          ${formatDateOnly(date)}
        </div>
        <div class="games-list">
    `;
    
    dateGames.forEach(game => {
      const status = getStatusBadge(game.status);
      const gameDate = new Date(game.game_date);
      const now = new Date();
      const bettingLockTime = new Date(gameDate.getTime() - BETTING_LOCK_MINUTES_BEFORE_KICKOFF * 60000);
      const isGameStarted = now >= bettingLockTime;

      // Wetten sind geschlossen wenn wir innerhalb der Sperrfrist vor Anpfiff sind,
      // das Spiel aber noch nicht als "live"/"finished" markiert wurde
      const isBettingClosed = game.status === 'scheduled' && isGameStarted;

      // Schloss-Icon: rot/geschlossen ab Sperrfrist bzw. wenn Spiel läuft/beendet ist, grün/offen wenn noch tippbar
      const isLocked = isGameStarted || game.status === 'finished' || game.status === 'live';
      const lockIconHTML = isLocked
        ? `<i class="fas fa-lock lock-icon locked" title="${t('lock_title_locked')}"></i>`
        : `<i class="fas fa-lock-open lock-icon open" title="${t('lock_title_open')}"></i>`;

      const isInternational = !!getInternationalInfo(game);
      const myBet = userBetsMap[game.id];
      const groupBets = groupBetsMap[game.id] || [];

      // Badge zeigt den tatsächlichen Status - aber wenn die Sperrfrist erreicht ist
      // und die DB das (noch) nicht mitbekommen hat ("scheduled"), zeigen wir trotzdem
      // "GESPERRT" in rot, statt fälschlich "GEPLANT" in grün
      let badgeClass = status.class;
      let badgeText = status.text;
      if (isBettingClosed) {
        badgeClass = 'badge-error';
        badgeText = t('status_locked');
      }
      
      // Wenn Gruppe aktiv: eigene Wette in groupBets einfügen falls nicht schon drin
      let displayGroupBets = groupBets;
      if (selectedGroupId && selectedGroupId !== 'none' && myBet) {
        // Prüfe ob eigene Wette schon in groupBets ist
        const myBetInGroup = groupBets.find(b => b.user_id === currentUser?.id);
        if (!myBetInGroup) {
          // Füge eigene Wette hinzu MIT Profilbild vom currentUser
          displayGroupBets = [{ 
            ...myBet, 
            user_id: currentUser?.id,
            username: currentUser?.username,
            profile_picture: currentUser?.profile_picture || null
          }, ...groupBets];
        }
      }
      
      // Sortiere: eigene Wette zuerst
      if (selectedGroupId && selectedGroupId !== 'none') {
        displayGroupBets = displayGroupBets.sort((a, b) => {
          if (a.user_id === currentUser?.id) return -1;
          if (b.user_id === currentUser?.id) return 1;
          return 0;
        });
      }
      
      html += `
        <div class="card card-hover game-card-expanded ${isBettingClosed ? 'opacity-70' : ''} ${isInternational ? 'game-card-international' : ''}"
             style="animation: fadeIn 0.4s ease-out ${gameIndex * 0.05}s both; --home-color: ${TEAM_COLORS[game.home_team_abbr] || 'var(--accent)'}; --away-color: ${TEAM_COLORS[game.away_team_abbr] || 'var(--accent)'};"
             data-testid="game-card-${game.id}">
          ${isInternational ? getInternationalBackdropHTML(game) + getInternationalBadgeHTML(game) : ''}

          <!-- Game Header - klickbar -->
          <div class="game-card-header" onclick="openGameDetail('${game.id}')">
            <!-- Top Row: Badge links, Countdown mittig, eigene Wette + Pfeil rechts (für Mobile) -->
            <div class="game-card-top-row">
              <div class="top-row-left">
                <div class="badge-lock-group">
                  <span class="badge ${badgeClass}">${badgeText}</span>
                  ${lockIconHTML}
                </div>
              </div>
              <div class="top-row-center">
                ${getBettingCountdownHTML(game)}
              </div>
              <div class="top-row-right">
                ${myBet ? `
                  <div class="my-bet-inline-mobile" data-testid="my-bet-mobile-${game.id}">
                    <span class="my-bet-inline-score">${scoreText(myBet.away_score_prediction)}:${scoreText(myBet.home_score_prediction)}</span>
                    ${game.status === 'finished' ? `<span class="my-bet-inline-pts ${myBet.points_earned > 0 ? 'earned' : ''}">${myBet.points_earned || 0}P</span>` : ''}
                  </div>
                ` : ''}
                <i class="fas fa-chevron-right game-arrow"></i>
              </div>
            </div>
            
            <!-- Desktop Badge (wird auf Mobile versteckt) -->
            <div class="desktop-only badge-lock-group">
              <span class="badge ${badgeClass}">${badgeText}</span>
              ${getBettingCountdownHTML(game)}
              ${lockIconHTML}
            </div>
            
            <!-- NFL-Konvention "Away at Home" (z.B. "Ravens at Cowboys"): das
                 Auswärtsteam steht links, das Heimteam rechts. .home/.away
                 an den beiden game-team-Boxen sind reine Positions-Klassen
                 (linke/rechte Box-Ausrichtung in games.css/mobile.css),
                 keine Team-Rollen-Markierung - deshalb hier bewusst die
                 away-Daten in der "home"-Box (=linke Box) und umgekehrt. -->
            <div class="game-teams">
              <div class="game-team home">
                <div class="team-info left">
                  <div class="team-abbr">${game.away_team_abbr}</div>
                  <div class="team-name">${game.away_team}</div>
                </div>
              </div>

              ${game.status === 'finished' || game.status === 'live' ? `
                <div class="game-score-with-logos">
                  ${getTeamLogoHTML(game.away_team_abbr, 48)}
                  <div class="game-score">
                    <span class="game-score-num">${game.away_score ?? '-'}</span>
                    <span class="game-score-sep">:</span>
                    <span class="game-score-num">${game.home_score ?? '-'}</span>
                  </div>
                  ${getTeamLogoHTML(game.home_team_abbr, 48)}
                </div>
              ` : `
                <div class="game-score-with-logos">
                  ${getTeamLogoHTML(game.away_team_abbr, 48)}
                  <div class="game-time">
                    <i class="fas fa-clock"></i>
                    <span>${formatTime(game.game_date)}</span>
                  </div>
                  ${getTeamLogoHTML(game.home_team_abbr, 48)}
                </div>
              `}

              <div class="game-team away">
                <div class="team-info right">
                  <div class="team-abbr">${game.home_team_abbr}</div>
                  <div class="team-name">${game.home_team}</div>
                </div>
              </div>
            </div>
            
            <!-- Rechter Bereich: Eigene Wette + Pfeil (Desktop) -->
            <div class="game-card-right desktop-only">
              ${myBet ? `
                <div class="my-bet-inline-desktop" data-testid="my-bet-desktop-${game.id}">
                  <div class="my-bet-inline-label">${t('my_pick')}</div>
                  <div class="my-bet-inline-score-desktop">${scoreText(myBet.away_score_prediction)} : ${scoreText(myBet.home_score_prediction)}</div>
                  ${game.status === 'finished' ? `<div class="my-bet-inline-pts-desktop ${myBet.points_earned > 0 ? 'earned' : ''}">${myBet.points_earned || 0} ${t('pts_short')}</div>` : ''}
                </div>
              ` : (!isBettingClosed && game.status === 'scheduled' ? `
                <div class="my-bet-inline-desktop no-bet">
                  <i class="fas fa-plus"></i>
                </div>
              ` : '')}
              <i class="fas fa-chevron-right game-arrow"></i>
            </div>
          </div>
          
          <!-- Gruppen-Wetten Bereich - nur wenn eine Gruppe ausgewählt ist -->
          ${userGroups.length > 0 && selectedGroupId && selectedGroupId !== 'none' ? `
            <div class="group-bets-section">
              ${displayGroupBets.length === 0 ? `
                <div class="no-group-bets">
                  <i class="fas fa-users"></i>
                  <span>${t('no_group_bets')}</span>
                </div>
              ` : `
                <div class="group-bets-list">
                  ${displayGroupBets.map(bet => `
                    <div class="group-bet-item ${bet.user_id === currentUser?.id ? 'own' : ''}" data-testid="group-bet-${escapeHtml(bet.id)}">
                      <div class="group-bet-user">
                        <div class="group-bet-avatar">
                          ${safePictureSrc(bet.profile_picture) ? `<img src="${escapeHtml(safePictureSrc(bet.profile_picture))}" alt="${escapeHtml(safeName(bet.username))}" class="group-bet-avatar-img" data-fallback-letter="${escapeHtml(safeName(bet.username).charAt(0).toUpperCase())}" onerror="this.style.display='none'; this.parentElement.textContent=this.dataset.fallbackLetter;">` : escapeHtml(safeName(bet.username).charAt(0).toUpperCase())}
                        </div>
                        <span class="group-bet-username">${bet.user_id === currentUser?.id ? t('you') : escapeHtml(safeName(bet.username))}</span>
                      </div>
                      <div class="group-bet-prediction">
                        ${scoreText(bet.away_score_prediction)} : ${scoreText(bet.home_score_prediction)}
                      </div>
                      ${game.status === 'finished' ? `
                        <div class="group-bet-points ${bet.points_earned > 0 ? 'earned' : ''}">
                          ${bet.points_earned || 0}
                        </div>
                      ` : ''}
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          ` : ''}
        </div>
      `;
      gameIndex++; // Increment for next animation delay
    });
    
    html += '</div></div>';
  });
  
  container.innerHTML = html;
}

// ==================== SPIEL-DETAIL ALS IN-PAGE-ANSICHT ====================
// Öffnet die Detail-Ansicht eines Spiels OHNE Seiten-Navigation (früher
// window.location.href='game-detail.html?id=...') - dadurch entfällt bei
// jedem Spiel-Öffnen/Zurückgehen der komplette Seiten-Reload samt erneuter
// Firebase-Initialisierung, was der Hauptgrund für die lange Ladezeit war.
// loadGameDetail() (in game-detail.js) nutzt gamesData/userBetsMap, die hier
// schon im Speicher sind, statt sie erneut von Firestore zu laden.
// Scroll-Position der Liste, gemerkt beim Öffnen eines Spiels - da Liste und
// Detail-Ansicht dieselbe Seite/denselben Fenster-Scroll teilen (kein
// eigener overflow-Container), würde ein reiner DOM-Wechsel allein die
// Position NICHT automatisch erhalten: window.scrollTo(0,0) beim Öffnen
// verschiebt den einzigen, gemeinsamen Scroll ohne ihn irgendwo zu merken.
let savedListScrollY = 0;

async function openGameDetail(gameId, { pushState = true } = {}) {
  const listView = document.getElementById('games-list-view');
  const detailView = document.getElementById('game-detail-view');
  if (!listView || !detailView) return;

  if (pushState) {
    history.pushState({ gameId }, '', `games.html?game=${encodeURIComponent(gameId)}`);
  }

  savedListScrollY = window.scrollY;

  stopSuperBowlFireworks();
  listView.classList.add('hidden');
  detailView.classList.remove('hidden');
  updateSuperBowlPageEffect();
  window.scrollTo(0, 0);

  document.getElementById('game-detail-container').innerHTML = `
    <div class="loading-container"><div class="spinner spinner-lg"></div></div>
  `;

  await loadGameDetail(gameId);
}

// Zurück zur Spiele-Liste - reiner DOM-Wechsel, kein Reload. Die Liste
// selbst wurde nie zerstört (Inhalt bleibt erhalten), die Scroll-Position
// muss aber explizit wiederhergestellt werden (siehe savedListScrollY oben).
function closeGameDetail({ pushState = true } = {}) {
  const listView = document.getElementById('games-list-view');
  const detailView = document.getElementById('game-detail-view');
  if (!listView || !detailView) return;

  if (pushState) {
    history.pushState({}, '', 'games.html');
  }

  stopSuperBowlFireworks();
  detailView.classList.add('hidden');
  listView.classList.remove('hidden');
  updateSuperBowlPageEffect();
  window.scrollTo(0, savedListScrollY);
}

// Reagiert auf Browser-/Android-Hardware-Zurück-Taste, wenn eine
// Detail-Ansicht per pushState geöffnet wurde
window.addEventListener('popstate', () => {
  const gameId = new URLSearchParams(window.location.search).get('game');
  if (gameId) {
    openGameDetail(gameId, { pushState: false });
  } else {
    closeGameDetail({ pushState: false });
  }
});

// Run on page load
document.addEventListener('DOMContentLoaded', async function() {
  await initPageWithLoader(initGamesPage);

  // Save scroll position before leaving the page
  window.addEventListener('beforeunload', saveFilterState);
  
  // Also save when clicking on game cards (navigation)
  document.addEventListener('click', function(e) {
    const gameCard = e.target.closest('.game-card-expanded');
    if (gameCard) {
      saveFilterState();
    }
  });
});
