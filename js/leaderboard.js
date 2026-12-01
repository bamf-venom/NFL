// Leaderboard page logic

Object.assign(TRANSLATIONS.de, {
  leaderboard_title: 'Rangliste', leaderboard_subtitle: 'Die besten Tipper der Saison',
  showing_leaderboard_for: 'Zeige Rangliste für:',
  global: 'Global', error_loading_leaderboard: 'Die Rangliste konnte nicht geladen werden.',
  no_data_yet: 'Noch keine Daten', no_data_global: 'Die Rangliste wird gefüllt sobald Wetten ausgewertet werden.',
  no_data_group: 'Diese Gruppe hat noch keine ausgewerteten Wetten.'
});
Object.assign(TRANSLATIONS.en, {
  leaderboard_title: 'Leaderboard', leaderboard_subtitle: 'The best predictors of the season',
  showing_leaderboard_for: 'Showing leaderboard for:',
  global: 'Global', error_loading_leaderboard: 'The leaderboard could not be loaded.',
  no_data_yet: 'No data yet', no_data_global: 'The leaderboard will fill up once bets are scored.',
  no_data_group: 'This group has no scored bets yet.'
});

let leaderboardData = [];
let userGroups = [];
let selectedGroup = 'global';

// Initialize leaderboard page
async function initLeaderboardPage() {
  // Gruppen-Liste und globale Rangliste hängen nicht voneinander ab (Rangliste
  // startet immer mit "global") - parallel statt nacheinander laden
  await Promise.all([loadGroups(), loadLeaderboard()]);
  
  // Group filter change
  document.getElementById('group-filter').addEventListener('change', async function(e) {
    selectedGroup = e.target.value;
    updateGroupInfo();
    
    // Zeige Loading-Spinner während Daten geladen werden
    document.getElementById('leaderboard-container').innerHTML = `
      <div class="loading-container">
        <div class="spinner spinner-lg"></div>
      </div>
    `;
    
    await loadLeaderboard(true);
  });
}

// Load user groups from Firebase
async function loadGroups() {
  try {
    userGroups = await firebaseGetUserGroups();
    
    // Populate filter
    const filter = document.getElementById('group-filter');
    filter.innerHTML = `<option value="global">${t('global')}</option>`;
    
    userGroups.forEach(group => {
      const option = document.createElement('option');
      option.value = group.id;
      option.textContent = group.name;
      filter.appendChild(option);
    });
  } catch (error) {
    console.error('Error loading groups:', error);
  }
}

// Update group info display
function updateGroupInfo() {
  const infoEl = document.getElementById('group-info');
  const nameEl = document.getElementById('group-name');
  
  if (selectedGroup !== 'global') {
    const group = userGroups.find(g => g.id === selectedGroup);
    nameEl.textContent = group?.name || '';
    infoEl.classList.remove('hidden');
    infoEl.style.display = 'flex';
  } else {
    infoEl.classList.add('hidden');
    infoEl.style.display = 'none';
  }
}

// Load leaderboard data from Firebase
// forceRefresh: true wenn der Nutzer aktiv den Filter wechselt (dann frische Daten
// statt Cache) - beim normalen Seitenaufruf reicht der 60s-Cache und spart die
// teure Abfrage über ALLE Bets in der Datenbank
async function loadLeaderboard(forceRefresh = false, isRetry = false) {
  try {
    if (forceRefresh && typeof invalidateCache === 'function') {
      invalidateCache('leaderboard');
    }

    if (selectedGroup === 'global') {
      leaderboardData = await firebaseGetLeaderboard(!forceRefresh);
    } else {
      leaderboardData = await firebaseGetGroupLeaderboard(selectedGroup);
    }

    renderLeaderboard();
  } catch (error) {
    console.error('Error loading leaderboard:', error);
    // Siehe gleicher Kommentar bei loadGroups() in groups.js - direkt nach
    // dem Laden der Seite ist der Firebase-Auth-Token manchmal noch nicht
    // ganz beim Firestore-Backend angekommen, ein automatischer Retry fängt
    // das ab, bevor der Nutzer überhaupt eine Fehlermeldung sieht.
    if (!isRetry) {
      await new Promise(resolve => setTimeout(resolve, 800));
      return loadLeaderboard(forceRefresh, true);
    }
    document.getElementById('leaderboard-container').innerHTML = `
      <div class="card empty-state">
        <i class="fas fa-exclamation-triangle fa-3x empty-icon" style="color: var(--error);"></i>
        <h3 class="empty-title">${t('error_loading_title')}</h3>
        <p class="empty-text">${t('error_loading_leaderboard')}</p>
        <button class="btn btn-primary" onclick="loadLeaderboard()">${t('btn_retry')}</button>
      </div>
    `;
  }
}

// Get medal color
function getMedalColor(index) {
  switch (index) {
    case 0: return 'gold';
    case 1: return 'silver';
    case 2: return 'bronze';
    default: return null;
  }
}

// Render leaderboard
function renderLeaderboard() {
  const container = document.getElementById('leaderboard-container');
  
  if (leaderboardData.length === 0) {
    container.innerHTML = `
      <div class="card empty-state">
        <i class="fas fa-trophy fa-3x empty-icon"></i>
        <h3 class="empty-title">${t('no_data_yet')}</h3>
        <p class="empty-text">
          ${selectedGroup === 'global' ? t('no_data_global') : t('no_data_group')}
        </p>
      </div>
    `;
    return;
  }
  
  let html = '<div class="leaderboard-list">';
  
  leaderboardData.forEach((entry, index) => {
    const medalColor = getMedalColor(index);
    const isOwn = entry.user_id === currentUser?.id;
    
    html += `
      <div class="card leaderboard-entry ${isOwn ? 'own' : ''}" 
           style="animation: fadeIn 0.3s ease-out ${index * 0.05}s both;"
           data-testid="leaderboard-entry-${index}">
        <div class="leaderboard-rank">
          ${medalColor ? `
            <div class="leaderboard-medal ${medalColor}">
              <i class="fas fa-medal"></i>
            </div>
          ` : `
            <div class="leaderboard-rank-num">${index + 1}</div>
          `}
        </div>
        
        <div class="leaderboard-user">
          <div class="leaderboard-username">
            ${escapeHtml(entry.username)}
            ${isOwn ? `<span class="leaderboard-you">${t('you')}</span>` : ''}
          </div>
          <div class="leaderboard-stats">
            <span class="leaderboard-stat">
              <i class="fas fa-bullseye"></i>
              ${countValue(entry.total_bets)} ${t('stat_bets')}
            </span>
            <span class="leaderboard-stat">
              <i class="fas fa-chart-line"></i>
              ${countValue(entry.correct_winners)} ${t('stat_correct')}
            </span>
          </div>
        </div>

        <div class="leaderboard-points">
          <div class="leaderboard-points-num">${countValue(entry.total_points)}</div>
          <div class="leaderboard-points-label">${t('stat_points')}</div>
        </div>
      </div>
    `;
  });
  
  html += '</div>';
  container.innerHTML = html;
}

// Run on page load
document.addEventListener('DOMContentLoaded', async function() {
  await initPageWithLoader(initLeaderboardPage);
});
