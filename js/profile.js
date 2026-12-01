// Profile page logic

Object.assign(TRANSLATIONS.de, {
  crop_title: 'Bild anpassen', crop_subtitle: 'Verschiebe und zoome das Bild',
  avatar_title: 'Profilbild', avatar_subtitle: 'Wähle einen Avatar oder lade ein eigenes Foto hoch',
  avatar_upload: 'Eigenes Foto hochladen', avatar_remove: 'Bild entfernen', avatar_change: 'Profilbild ändern',
  avatar_close: 'Schließen',
  error_choose_image: 'Bitte wähle ein Bild aus (JPG, PNG, etc.)',
  error_image_too_large: 'Das Bild ist zu groß. Maximale Größe: 10MB',
  error_uploading_image: 'Fehler beim Hochladen des Bildes: {msg}',
  confirm_remove_picture: 'Profilbild wirklich entfernen?',
  error_removing_image: 'Fehler beim Entfernen des Bildes: {msg}',
  error_saving: 'Fehler beim Speichern', title_change_username: 'Benutzernamen ändern',
  title_remove_picture: 'Profilbild entfernen',
  my_groups: 'Meine Gruppen ({n})', no_groups_yet: 'Du bist noch in keiner Gruppe',
  btn_join_group: 'Gruppe beitreten',
  open_bets: 'Offene Wetten ({n})', no_open_bets: 'Keine offenen Wetten vorhanden',
  pick_label: 'Tipp: {away} : {home}', game_fallback: 'Spiel', status_live_short: 'Live', status_open: 'Offen',
  btn_reset_password: 'Passwort zurücksetzen', btn_delete_account: 'Account löschen',
  sending: 'Wird gesendet...', email_sent: 'E-Mail wurde an {email} gesendet. Prüfe dein Postfach.',
  error_sending_email: 'Fehler beim Senden der E-Mail', btn_send_email: 'E-Mail senden',
  delete_confirm_word: 'LÖSCHEN', error_confirm_delete: 'Bitte gib "{word}" ein um zu bestätigen',
  deleting: 'Wird gelöscht...', error_deleting_account: 'Fehler beim Löschen des Accounts',
  title_delete_account: 'Account löschen', delete_warning: 'Warnung: Diese Aktion kann nicht rückgängig gemacht werden. Alle deine Daten, Wetten und Gruppenmitgliedschaften werden gelöscht. Bist du Admin einer Gruppe, geht die Admin-Rolle an das Mitglied, das am längsten dabei ist; ohne weitere Mitglieder wird die Gruppe gelöscht.',
  delete_confirm_label: 'Gib <strong>{word}</strong> ein um zu bestätigen',
  title_reset_password: 'Passwort zurücksetzen', reset_password_text: 'Wir senden dir eine E-Mail mit einem Link zum Zurücksetzen deines Passworts.',
  btn_change_email: 'E-Mail-Adresse ändern', title_change_email: 'E-Mail-Adresse ändern',
  change_email_text: 'Wir senden einen Bestätigungslink an die neue Adresse. Deine E-Mail ändert sich erst, wenn du dort klickst.',
  label_new_email: 'Neue E-Mail-Adresse', label_current_password: 'Aktuelles Passwort',
  btn_send_confirmation: 'Bestätigungslink senden',
  change_email_sent: 'Bestätigungslink an {email} gesendet. Prüfe dein Postfach, um die Änderung abzuschließen.',
  error_changing_email: 'Fehler beim Ändern der E-Mail-Adresse',
  error_wrong_password: 'Falsches Passwort'
});
Object.assign(TRANSLATIONS.en, {
  crop_title: 'Adjust image', crop_subtitle: 'Move and zoom the image',
  avatar_title: 'Profile picture', avatar_subtitle: 'Choose an avatar or upload your own photo',
  avatar_upload: 'Upload your own photo', avatar_remove: 'Remove picture', avatar_change: 'Change profile picture',
  avatar_close: 'Close',
  error_choose_image: 'Please choose an image (JPG, PNG, etc.)',
  error_image_too_large: 'The image is too large. Maximum size: 10MB',
  error_uploading_image: 'Error uploading the image: {msg}',
  confirm_remove_picture: 'Really remove your profile picture?',
  error_removing_image: 'Error removing the image: {msg}',
  title_change_username: 'Change username',
  title_remove_picture: 'Remove profile picture',
  my_groups: 'My groups ({n})', no_groups_yet: "You're not in any group yet",
  btn_join_group: 'Join group',
  open_bets: 'Open bets ({n})', no_open_bets: 'No open bets',
  pick_label: 'Pick: {away} : {home}', game_fallback: 'Game', status_live_short: 'Live', status_open: 'Open',
  error_saving: 'Error saving', btn_reset_password: 'Reset password', btn_delete_account: 'Delete account',
  sending: 'Sending...', email_sent: 'Email sent to {email}. Check your inbox.',
  error_sending_email: 'Error sending the email', btn_send_email: 'Send email',
  delete_confirm_word: 'DELETE', error_confirm_delete: 'Please type "{word}" to confirm',
  deleting: 'Deleting...', error_deleting_account: 'Error deleting the account',
  title_delete_account: 'Delete account', delete_warning: 'Warning: this action cannot be undone. All your data, bets, and group memberships will be deleted. If you are the admin of a group, the admin role passes to the member who has been in it the longest; a group without other members is deleted.',
  delete_confirm_label: 'Type <strong>{word}</strong> to confirm',
  title_reset_password: 'Reset password', reset_password_text: "We'll send you an email with a link to reset your password.",
  btn_change_email: 'Change email address', title_change_email: 'Change email address',
  change_email_text: "We'll send a confirmation link to the new address. Your email only changes once you click it.",
  label_new_email: 'New email address', label_current_password: 'Current password',
  btn_send_confirmation: 'Send confirmation link',
  change_email_sent: 'Confirmation link sent to {email}. Check your inbox to complete the change.',
  error_changing_email: 'Error changing the email address',
  error_wrong_password: 'Incorrect password'
});

let myBets = [];
let gamesData = [];
let userGroups = [];
let isEditingUsername = false;
let profileRendered = false;

// Image cropper state
let cropperState = {
  file: null,
  image: null,
  scale: 1,
  minScale: 1,
  maxScale: 3,
  posX: 0,
  posY: 0,
  isDragging: false,
  startX: 0,
  startY: 0,
  startPosX: 0,
  startPosY: 0,
  imageWidth: 0,
  imageHeight: 0,
  cropSize: 260 // Size of the circular crop area
};

// Initialize profile page
async function initProfilePage() {
  profileRendered = false;
  // Alle drei sind unabhängig voneinander - parallel statt nacheinander laden
  await Promise.all([
    loadProfile(),
    loadMyBets(),
    loadUserGroups()
  ]);
  renderProfile();
  initCropper();
}

// Initialize cropper event listeners
function initCropper() {
  const cropArea = document.getElementById('crop-area');
  const zoomSlider = document.getElementById('crop-zoom');
  
  if (!cropArea || !zoomSlider) return;
  
  // Mouse events
  cropArea.addEventListener('mousedown', startDrag);
  document.addEventListener('mousemove', onDrag);
  document.addEventListener('mouseup', endDrag);
  
  // Touch events for mobile
  cropArea.addEventListener('touchstart', startDrag, { passive: false });
  document.addEventListener('touchmove', onDrag, { passive: false });
  document.addEventListener('touchend', endDrag);
  
  // Mouse wheel zoom
  cropArea.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    adjustZoom(delta);
  }, { passive: false });
  
  // Zoom slider - always zoom to center
  zoomSlider.addEventListener('input', (e) => {
    const oldScale = cropperState.scale;
    const newScale = parseFloat(e.target.value);
    
    // Calculate zoom to center
    const cropSize = cropperState.cropSize;
    const centerX = cropSize / 2;
    const centerY = cropSize / 2;
    
    // Current image center position
    const oldImageCenterX = (centerX - cropperState.posX) / oldScale;
    const oldImageCenterY = (centerY - cropperState.posY) / oldScale;
    
    cropperState.scale = newScale;
    
    // Adjust position to keep the same image center point
    cropperState.posX = centerX - (oldImageCenterX * newScale);
    cropperState.posY = centerY - (oldImageCenterY * newScale);
    
    constrainPosition();
    updateCropImage();
  });
}

// Adjust zoom by delta - always zoom to center
function adjustZoom(delta) {
  const zoomSlider = document.getElementById('crop-zoom');
  if (!zoomSlider) return;
  
  const oldScale = cropperState.scale;
  const newValue = Math.max(cropperState.minScale, Math.min(cropperState.maxScale, cropperState.scale + delta));
  cropperState.scale = newValue;
  zoomSlider.value = newValue;
  
  // Calculate zoom to center
  const cropSize = cropperState.cropSize;
  const centerX = cropSize / 2;
  const centerY = cropSize / 2;
  
  // Current image center position
  const oldImageCenterX = (centerX - cropperState.posX) / oldScale;
  const oldImageCenterY = (centerY - cropperState.posY) / oldScale;
  
  // Adjust position to keep the same image center point
  cropperState.posX = centerX - (oldImageCenterX * newValue);
  cropperState.posY = centerY - (oldImageCenterY * newValue);
  
  constrainPosition();
  updateCropImage();
}

function startDrag(e) {
  e.preventDefault();
  cropperState.isDragging = true;
  
  const pos = getEventPosition(e);
  cropperState.startX = pos.x;
  cropperState.startY = pos.y;
  cropperState.startPosX = cropperState.posX;
  cropperState.startPosY = cropperState.posY;
}

function onDrag(e) {
  if (!cropperState.isDragging) return;
  e.preventDefault();
  
  const pos = getEventPosition(e);
  const deltaX = pos.x - cropperState.startX;
  const deltaY = pos.y - cropperState.startY;
  
  cropperState.posX = cropperState.startPosX + deltaX;
  cropperState.posY = cropperState.startPosY + deltaY;
  
  constrainPosition();
  updateCropImage();
}

function endDrag() {
  cropperState.isDragging = false;
}

function getEventPosition(e) {
  if (e.touches && e.touches.length > 0) {
    return { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
  return { x: e.clientX, y: e.clientY };
}

function constrainPosition() {
  const cropSize = cropperState.cropSize;
  const scaledWidth = cropperState.imageWidth * cropperState.scale;
  const scaledHeight = cropperState.imageHeight * cropperState.scale;
  
  // Keep image covering the entire crop area
  const minX = cropSize - scaledWidth;
  const maxX = 0;
  const minY = cropSize - scaledHeight;
  const maxY = 0;
  
  cropperState.posX = Math.min(maxX, Math.max(minX, cropperState.posX));
  cropperState.posY = Math.min(maxY, Math.max(minY, cropperState.posY));
}

function updateCropImage() {
  const img = document.getElementById('crop-image');
  if (!img) return;
  
  const scaledWidth = cropperState.imageWidth * cropperState.scale;
  const scaledHeight = cropperState.imageHeight * cropperState.scale;
  
  img.style.width = scaledWidth + 'px';
  img.style.height = scaledHeight + 'px';
  img.style.left = cropperState.posX + 'px';
  img.style.top = cropperState.posY + 'px';
}

// Load profile data from Firebase
async function loadProfile() {
  try {
    gamesData = await firebaseGetGames();
  } catch (error) {
    console.error('Error loading games:', error);
    gamesData = [];
  }
}

// Load user groups
async function loadUserGroups() {
  try {
    userGroups = await firebaseGetUserGroups();
    return userGroups;
  } catch (error) {
    console.error('Error loading groups:', error);
    userGroups = [];
    return [];
  }
}

// Load user bets from Firebase
async function loadMyBets() {
  try {
    myBets = await firebaseGetUserBets(currentUser.id);
    return myBets;
  } catch (error) {
    console.error('Error loading bets:', error);
    myBets = [];
    return [];
  }
}

// Handle profile picture upload - open cropper
async function handleProfilePictureUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  // Validate file type
  if (!file.type.startsWith('image/')) {
    alert(t('error_choose_image'));
    return;
  }

  // Validate file size (max 10MB original)
  if (file.size > 10 * 1024 * 1024) {
    alert(t('error_image_too_large'));
    return;
  }
  
  // Store file and open cropper
  cropperState.file = file;
  openCropModal(file);
  
  // Reset input so same file can be selected again
  event.target.value = '';
}

// Open crop modal with image
function openCropModal(file) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const cropSize = cropperState.cropSize;
      
      // Calculate minimum scale so image covers crop area
      const scaleToFitWidth = cropSize / img.width;
      const scaleToFitHeight = cropSize / img.height;
      const minScale = Math.max(scaleToFitWidth, scaleToFitHeight);
      
      cropperState.imageWidth = img.width;
      cropperState.imageHeight = img.height;
      cropperState.minScale = minScale;
      cropperState.maxScale = minScale * 3;
      cropperState.scale = minScale;
      
      // Center the image
      const scaledWidth = img.width * minScale;
      const scaledHeight = img.height * minScale;
      cropperState.posX = (cropSize - scaledWidth) / 2;
      cropperState.posY = (cropSize - scaledHeight) / 2;
      
      // Set image source
      const cropImg = document.getElementById('crop-image');
      cropImg.src = e.target.result;
      cropperState.image = e.target.result;
      
      // Update zoom slider
      const zoomSlider = document.getElementById('crop-zoom');
      zoomSlider.min = minScale;
      zoomSlider.max = cropperState.maxScale;
      zoomSlider.value = minScale;
      
      updateCropImage();
      
      // Show modal
      document.getElementById('crop-modal').classList.add('active');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// Close crop modal
function closeCropModal() {
  document.getElementById('crop-modal').classList.remove('active');
  cropperState.file = null;
  cropperState.image = null;
}

// Apply crop and upload
async function applyCrop() {
  const cropSize = cropperState.cropSize;
  const outputSize = 200; // Final image size
  
  // Create canvas for cropping
  const canvas = document.createElement('canvas');
  canvas.width = outputSize;
  canvas.height = outputSize;
  const ctx = canvas.getContext('2d');
  
  // Load the original image
  const img = new Image();
  img.onload = async function() {
    // Calculate source coordinates in original image
    const srcX = -cropperState.posX / cropperState.scale;
    const srcY = -cropperState.posY / cropperState.scale;
    const srcSize = cropSize / cropperState.scale;
    
    // Draw cropped area to canvas
    ctx.drawImage(
      img,
      srcX, srcY, srcSize, srcSize,
      0, 0, outputSize, outputSize
    );
    
    // Convert to base64
    const base64Image = canvas.toDataURL('image/jpeg', 0.9);
    
    // Close modal and show loading
    closeCropModal();
    
    const avatarEl = document.querySelector('.profile-avatar');
    if (avatarEl) {
      avatarEl.innerHTML = '<i class="fas fa-spinner fa-spin fa-2x"></i>';
    }
    
    try {
      // Save to Firestore
      await firebaseUpdateProfilePicture(base64Image);
      
      // Update local user data
      currentUser.profile_picture = base64Image;
      localStorage.setItem('user', JSON.stringify(currentUser));
      invalidateCache('currentUser');

      // Re-render profile and navbar
      renderProfile();
      updateNavbarAvatar();
      
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      alert(t('error_uploading_image', { msg: error.message }));
      renderProfile();
    }
  };
  img.src = cropperState.image;
}

// Remove profile picture
async function removeProfilePicture() {
  if (!confirm(t('confirm_remove_picture'))) return;
  closeAvatarModal();
  
  // Show loading state
  const avatarEl = document.querySelector('.profile-avatar');
  if (avatarEl) {
    avatarEl.innerHTML = '<i class="fas fa-spinner fa-spin fa-2x"></i>';
  }
  
  try {
    await firebaseRemoveProfilePicture();
    
    // Update local user data
    delete currentUser.profile_picture;
    localStorage.setItem('user', JSON.stringify(currentUser));
    invalidateCache('currentUser');

    // Re-render profile and navbar
    renderProfile();
    updateNavbarAvatar();
    
  } catch (error) {
    console.error('Error removing profile picture:', error);
    alert(t('error_removing_image', { msg: error.message }));
    renderProfile();
  }
}

// ==================== AVATAR-AUSWAHL ====================
// Auswahlfenster mit der Avatar-Bibliothek (js/avatars.js) und der Möglichkeit, ein eigenes Foto
// hochzuladen. Ein Avatar wird als "avatar:<id>" am Nutzer gespeichert (siehe safePictureSrc in main.js).
let avatarSaving = false;

function currentAvatarId() {
  const value = currentUser && currentUser.profile_picture;
  return typeof value === 'string' && value.startsWith(AVATAR_PREFIX) ? value.slice(AVATAR_PREFIX.length) : null;
}

function renderAvatarGrid() {
  const grid = document.getElementById('avatar-grid');
  if (!grid) return;
  const lang = getCurrentLanguage();
  const selected = currentAvatarId();
  grid.innerHTML = AVATAR_LIBRARY.map(avatar => {
    const label = escapeHtml(avatar[lang] || avatar.en);
    const isSelected = avatar.id === selected;
    return `
      <button type="button" class="avatar-option${isSelected ? ' is-selected' : ''}" data-avatar="${avatar.id}"
              onclick="selectAvatar('${avatar.id}')" aria-pressed="${isSelected}" aria-label="${label}" title="${label}"
              data-testid="avatar-${avatar.id}">
        <img src="${escapeHtml(avatarFileURL(avatar.id))}" alt="" draggable="false">
        <span class="avatar-check"><i class="fas fa-check"></i></span>
        <span class="avatar-saving"><i class="fas fa-spinner fa-spin"></i></span>
      </button>`;
  }).join('');
  const removeBtn = document.getElementById('avatar-remove-btn');
  if (removeBtn) removeBtn.hidden = !safePictureSrc(currentUser && currentUser.profile_picture);
}

let avatarModalOpener = null;

function openAvatarModal() {
  renderAvatarGrid();
  avatarModalOpener = document.activeElement;
  document.getElementById('avatar-modal').classList.add('active');
  // Tastatur: Fokus auf den gewählten Avatar (sonst auf den ersten), damit Tab/Enter sofort funktionieren
  const start = document.querySelector('.avatar-option.is-selected') || document.querySelector('.avatar-option');
  if (start) start.focus({ preventScroll: true });
  if (start && start.classList.contains('is-selected')) start.scrollIntoView({ block: 'nearest' });
}

function closeAvatarModal() {
  const modal = document.getElementById('avatar-modal');
  if (!modal || !modal.classList.contains('active')) return;
  modal.classList.remove('active');
  // Fokus zurück an die Stelle, von der das Fenster geöffnet wurde (falls es sie noch gibt)
  if (avatarModalOpener && avatarModalOpener.isConnected && typeof avatarModalOpener.focus === 'function') {
    avatarModalOpener.focus({ preventScroll: true });
  }
  avatarModalOpener = null;
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeAvatarModal();
});

async function selectAvatar(id) {
  if (avatarSaving || !AVATAR_LIBRARY.some(avatar => avatar.id === id)) return;
  if (currentAvatarId() === id) { closeAvatarModal(); return; }
  avatarSaving = true;
  const option = document.querySelector('.avatar-option[data-avatar="' + id + '"]');
  if (option) option.classList.add('is-saving');
  try {
    const value = AVATAR_PREFIX + id;
    await firebaseUpdateProfilePicture(value);

    currentUser.profile_picture = value;
    localStorage.setItem('user', JSON.stringify(currentUser));
    invalidateCache('currentUser');

    closeAvatarModal();
    renderProfile();
    updateNavbarAvatar();
  } catch (error) {
    console.error('Error saving avatar:', error);
    alert(t('error_uploading_image', { msg: error.message }));
    if (option) option.classList.remove('is-saving');
  } finally {
    avatarSaving = false;
  }
}

// "Eigenes Foto hochladen": Fenster schließen, die Dateiauswahl öffnen (danach der bekannte Zuschnitt)
function chooseOwnPhoto() {
  closeAvatarModal();
  const input = document.getElementById('profile-picture-input');
  if (input) input.click();
}

// Update navbar avatar after picture change
function updateNavbarAvatar() {
  // Desktop-Menü (.user-avatar) und Kopfzeile am Handy (.mobile-profile-avatar)
  const navbarAvatars = document.querySelectorAll('.user-avatar, .mobile-profile-avatar');
  const avatarSrc = safePictureSrc(currentUser.profile_picture);
  navbarAvatars.forEach(avatar => {
    if (avatarSrc) {
      avatar.innerHTML = `<img src="${escapeHtml(avatarSrc)}" alt="Avatar" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
    } else {
      avatar.innerHTML = '<i class="fas fa-user"></i>';
    }
  });
}

// Toggle username edit mode
function toggleUsernameEdit() {
  isEditingUsername = !isEditingUsername;
  renderProfile();
  
  if (isEditingUsername) {
    const input = document.getElementById('username-edit-input');
    if (input) {
      input.focus();
      input.select();
    }
  }
}

// Save new username
async function saveUsername() {
  const input = document.getElementById('username-edit-input');
  const newUsername = input.value.trim();
  const errorEl = document.getElementById('username-error');
  const saveBtn = document.getElementById('save-username-btn');
  
  // Validate
  if (!newUsername || newUsername.length < 2) {
    errorEl.textContent = t('error_username_too_short');
    errorEl.classList.remove('hidden');
    return;
  }
  
  if (newUsername === currentUser.username) {
    isEditingUsername = false;
    renderProfile();
    return;
  }
  
  // Show loading
  saveBtn.disabled = true;
  saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
  errorEl.classList.add('hidden');
  
  try {
    await firebaseUpdateUsername(newUsername);
    
    // Update local user data
    currentUser.username = newUsername;
    localStorage.setItem('user', JSON.stringify(currentUser));
    invalidateCache('currentUser');

    isEditingUsername = false;
    renderProfile();
  } catch (error) {
    console.error('Error updating username:', error);
    errorEl.textContent = error.message || t('error_saving');
    errorEl.classList.remove('hidden');
    saveBtn.disabled = false;
    saveBtn.innerHTML = '<i class="fas fa-check"></i>';
  }
}

// Karte "Offene Wetten" ein-/ausklappen. Der Zustand liegt nur im Browser dieses Geräts
// (reine Anzeige-Vorliebe); Standard: aufgeklappt.
const OPEN_BETS_COLLAPSED_KEY = 'nflpoints_open_bets_collapsed';

function readOpenBetsCollapsed() {
  try { return localStorage.getItem(OPEN_BETS_COLLAPSED_KEY) === '1'; } catch (e) { return false; }
}

function toggleOpenBets() {
  const card = document.getElementById('open-bets-card');
  if (!card) return;
  const collapsed = card.classList.toggle('is-collapsed');
  const head = card.querySelector('.collapse-head');
  if (head) head.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  try { localStorage.setItem(OPEN_BETS_COLLAPSED_KEY, collapsed ? '1' : '0'); } catch (e) {}
}

// Render profile
function renderProfile() {
  const container = document.getElementById('profile-container');
  const user = currentUser;
  const shouldAnimate = !profileRendered; // Animate beim ersten Render
  profileRendered = true;
  
  // Calculate stats
  const totalPoints = myBets.reduce((sum, bet) => sum + (bet.points_earned || 0), 0);
  const correctWinners = myBets.filter(bet => bet.points_earned > 0).length;
  const correctScores = myBets.filter(bet => bet.points_earned >= 3).length;
  
  // Nur offene Wetten (Spiele die noch nicht beendet sind)
  const openBets = myBets.filter(bet => {
    const game = gamesData.find(g => g.id === bet.game_id);
    return game && game.status !== 'finished';
  });
  
  const openBetsCollapsed = readOpenBetsCollapsed();

  // Die E-Mail-Adresse kommt aus Firebase Authentication - im Nutzer-Dokument
  // wird sie nicht gespeichert (siehe firebaseRegister()).
  const userEmail = auth.currentUser?.email || '';

  // Profile picture HTML
  const avatarSrc = safePictureSrc(user.profile_picture);
  const hasProfilePicture = !!avatarSrc;
  const avatarContent = hasProfilePicture
    ? `<img src="${escapeHtml(avatarSrc)}" alt="Profilbild" class="profile-avatar-img">`
    : '<i class="fas fa-user fa-2x"></i>';
  
  let html = `
    <!-- Profile Header -->
    <div class="card profile-header${shouldAnimate ? ' animate' : ''}">
      <div class="profile-avatar-container">
        <div class="profile-avatar" data-testid="profile-avatar">
          ${avatarContent}
        </div>
        <div class="profile-avatar-overlay" onclick="openAvatarModal()" data-testid="change-avatar-btn">
          <i class="fas fa-camera"></i>
        </div>
        <input 
          type="file" 
          id="profile-picture-input" 
          accept="image/*" 
          style="display: none;" 
          onchange="handleProfilePictureUpload(event)"
          data-testid="profile-picture-input"
        >
        ${hasProfilePicture ? `
          <button class="profile-avatar-remove" onclick="removeProfilePicture()" title="${t('title_remove_picture')}" data-testid="remove-avatar-btn">
            <i class="fas fa-times"></i>
          </button>
        ` : ''}
      </div>

      <button type="button" class="profile-avatar-change" onclick="openAvatarModal()" data-testid="change-avatar-link">
        <i class="fas fa-image"></i> ${t('avatar_change')}
      </button>

      ${isEditingUsername ? `
        <!-- Username Edit Mode -->
        <div class="username-edit-container" data-testid="username-edit-container">
          <input 
            type="text" 
            id="username-edit-input"
            class="form-input username-input"
            value="${escapeHtml(user.username)}"
            maxlength="30"
            data-testid="username-edit-input"
            onkeydown="if(event.key === 'Enter') saveUsername(); if(event.key === 'Escape') toggleUsernameEdit();"
          >
          <div id="username-error" class="error-message hidden"></div>
          <div class="username-edit-buttons">
            <button class="btn btn-secondary btn-sm" onclick="toggleUsernameEdit()" data-testid="cancel-username-btn">
              <i class="fas fa-times"></i> ${t('btn_cancel')}
            </button>
            <button id="save-username-btn" class="btn btn-primary btn-sm" onclick="saveUsername()" data-testid="save-username-btn">
              <i class="fas fa-check"></i> ${t('btn_save')}
            </button>
          </div>
        </div>
      ` : `
        <!-- Username Display Mode -->
        <div class="username-display-container" data-testid="username-display-container">
          <h1 class="profile-username" data-testid="profile-username">${escapeHtml(user.username)}</h1>
          <button class="btn-edit-username" onclick="toggleUsernameEdit()" data-testid="edit-username-btn" title="${t('title_change_username')}">
            <i class="fas fa-pencil"></i>
          </button>
        </div>
      `}
      
      <p class="profile-email">${escapeHtml(userEmail)}</p>
      ${user.is_admin ? `<span class="profile-badge">${t('admin_badge')}</span>` : ''}
    </div>

    <!-- Stats -->
    <div class="stats-grid${shouldAnimate ? ' animate' : ''}">
      <div class="card stat-card">
        <i class="fas fa-trophy fa-lg stat-icon"></i>
        <div class="stat-value" data-testid="total-points">${totalPoints}</div>
        <div class="stat-label">${t('stat_points')}</div>
      </div>

      <div class="card stat-card">
        <i class="fas fa-bullseye fa-lg stat-icon"></i>
        <div class="stat-value" data-testid="total-bets">${myBets.length}</div>
        <div class="stat-label">${t('stat_bets')}</div>
      </div>

      <div class="card stat-card">
        <i class="fas fa-calendar-check fa-lg stat-icon"></i>
        <div class="stat-value" data-testid="correct-winners">${correctWinners}</div>
        <div class="stat-label">${t('stat_correct')}</div>
      </div>
    </div>
    
    <!-- Einstellungen und Saison-Statistik -->
    <div class="card link-card${shouldAnimate ? ' animate-fade-in' : ''}" style="margin-top: 24px;${shouldAnimate ? ' animation-delay: 0.72s;' : ''}">
      <a href="settings.html" class="link-row" data-testid="profile-settings-link">
        <span class="link-row-icon"><i class="fas fa-cog"></i></span>
        <span class="link-row-text">
          <span class="link-row-title">${t('nav_settings')}</span>
          <span class="link-row-sub">${t('link_settings_sub')}</span>
        </span>
        <i class="fas fa-chevron-right link-row-chevron"></i>
      </a>
      <a href="saison-stats.html" class="link-row" data-testid="profile-season-stats-link">
        <span class="link-row-icon"><i class="fas fa-chart-column"></i></span>
        <span class="link-row-text">
          <span class="link-row-title">${t('link_stats_title')}</span>
          <span class="link-row-sub">${t('link_stats_sub')}</span>
        </span>
        <i class="fas fa-chevron-right link-row-chevron"></i>
      </a>
    </div>

    <!-- User Groups -->
    <div class="card${shouldAnimate ? ' animate-fade-in' : ''}" style="margin-top: 24px;${shouldAnimate ? ' animation-delay: 0.78s;' : ''}">
      <h3 style="font-size: 18px; font-weight: 600; margin-bottom: 16px;">
        <i class="fas fa-users" style="margin-right: 8px; color: var(--accent);"></i>
        ${t('my_groups', { n: userGroups.length })}
      </h3>

      ${userGroups.length === 0 ? `
        <p style="text-align: center; color: var(--muted); padding: 24px 0;">
          ${t('no_groups_yet')}
        </p>
        <div style="display: flex; justify-content: center;">
          <a href="groups.html" class="btn btn-secondary btn-sm">
            <i class="fas fa-plus"></i> ${t('btn_join_group')}
          </a>
        </div>
      ` : `
        <div class="groups-list" style="display: flex; flex-direction: column; gap: 10px;">
          ${userGroups.map(group => {
            const isAdmin = group.admin_id === user.id;
            const memberCount = group.members?.length || group.member_ids?.length || 1;
            return `
              <a href="group-detail.html?id=${escapeHtml(encodeURIComponent(group.id))}" class="group-item" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: rgba(var(--white-rgb), 0.03); border-radius: 10px; text-decoration: none; color: inherit; transition: all 0.2s ease;" data-testid="profile-group-${escapeHtml(group.id)}">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 36px; height: 36px; border-radius: 8px; background: linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%); display: flex; align-items: center; justify-content: center;">
                    <i class="fas fa-users" style="font-size: 14px;"></i>
                  </div>
                  <div>
                    <div style="font-weight: 600;">${escapeHtml(group.name)}</div>
                    <div style="font-size: 12px; color: var(--muted);">
                      ${memberCount} ${memberCount !== 1 ? t('members') : t('member')}
                      ${isAdmin ? ` • ${t('admin_badge')}` : ''}
                    </div>
                  </div>
                </div>
                <i class="fas fa-chevron-right" style="color: var(--muted); font-size: 12px;"></i>
              </a>
            `;
          }).join('')}
        </div>
      `}
    </div>
    
    <!-- Open Bets Only (einklappbar, der Zustand bleibt auf dem Gerät gespeichert) -->
    <div id="open-bets-card" class="card collapsible${openBetsCollapsed ? ' is-collapsed' : ''}${shouldAnimate ? ' animate-fade-in' : ''}" style="margin-top: 24px;${shouldAnimate ? ' animation-delay: 0.85s;' : ''}">
      <button type="button" class="collapse-head" onclick="toggleOpenBets()" aria-expanded="${openBetsCollapsed ? 'false' : 'true'}" aria-controls="open-bets-body" data-testid="open-bets-toggle">
        <span class="collapse-title">
          <i class="fas fa-clock" style="color: var(--warning);"></i>
          ${t('open_bets', { n: openBets.length })}
        </span>
        <i class="fas fa-chevron-down collapse-chevron"></i>
      </button>

      <div id="open-bets-body" class="collapse-body">
        <div class="collapse-inner">
          ${openBets.length === 0 ? `
            <p style="text-align: center; color: var(--muted); padding: 16px 0;">
              ${t('no_open_bets')}
            </p>
          ` : `
            <div class="bets-list">
              ${openBets.map(bet => {
                const game = gamesData.find(g => g.id === bet.game_id);

                return `
                  <div class="bet-item"
                       onclick="window.location.href='games.html?game=${jsAttrSafe(bet.game_id)}'"
                       style="cursor: pointer;"
                       data-testid="my-bet-${escapeHtml(bet.id)}">
                    <div>
                      <div style="font-weight: 500;">
                        ${game ? `${game.away_team_abbr} vs ${game.home_team_abbr}` : t('game_fallback')}
                      </div>
                      <div style="font-size: 12px; color: var(--muted); margin-top: 4px;">
                        ${t('pick_label', { home: scoreText(bet.home_score_prediction), away: scoreText(bet.away_score_prediction) })}
                      </div>
                      ${game ? `
                        <div style="font-size: 11px; color: var(--muted); margin-top: 2px;">
                          ${formatDate(game.game_date)}
                        </div>
                      ` : ''}
                    </div>
                    <div class="bet-earned" style="background: rgba(245, 158, 11, 0.15); color: var(--warning);">
                      ${game?.status === 'live' ? t('status_live_short') : t('status_open')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>
    </div>
    
    <!-- Action Buttons -->
    <div${shouldAnimate ? ' class="animate-fade-in"' : ''} style="margin-top: 24px; display: flex; flex-direction: column; gap: 12px;${shouldAnimate ? ' animation-delay: 0.95s;' : ''}">
      <button class="btn btn-secondary btn-full" onclick="openChangeEmailModal()" data-testid="change-email-button">
        <i class="fas fa-envelope"></i>
        ${t('btn_change_email')}
      </button>

      <button class="btn btn-secondary btn-full" onclick="openPasswordResetModal()" data-testid="reset-password-button">
        <i class="fas fa-key"></i>
        ${t('btn_reset_password')}
      </button>

      <button class="btn btn-secondary btn-full" onclick="logout()" data-testid="logout-button">
        <i class="fas fa-sign-out-alt"></i>
        ${t('nav_logout')}
      </button>

      <button class="btn btn-danger btn-full" onclick="openDeleteModal()" data-testid="delete-account-button">
        <i class="fas fa-trash"></i>
        ${t('btn_delete_account')}
      </button>
    </div>
  `;
  
  container.innerHTML = html;
}

// Open delete modal
function openDeleteModal() {
  const confirmWord = t('delete_confirm_word');
  document.getElementById('delete-confirm-label').innerHTML = t('delete_confirm_label', { word: confirmWord });
  document.getElementById('delete-confirm-input').placeholder = confirmWord;
  document.getElementById('delete-modal').classList.add('active');
  document.getElementById('delete-confirm-input').value = '';
  document.getElementById('delete-error').classList.add('hidden');
}

// Close delete modal
function closeDeleteModal() {
  document.getElementById('delete-modal').classList.remove('active');
}

// Open change-email modal
function openChangeEmailModal() {
  document.getElementById('change-email-modal').classList.add('active');
  document.getElementById('change-email-new').value = '';
  document.getElementById('change-email-password').value = '';
  document.getElementById('change-email-error').classList.add('hidden');
  document.getElementById('change-email-success').classList.add('hidden');
}

// Close change-email modal
function closeChangeEmailModal() {
  document.getElementById('change-email-modal').classList.remove('active');
}

// Send email change confirmation link
async function submitChangeEmail() {
  const newEmail = document.getElementById('change-email-new').value.trim();
  const currentPassword = document.getElementById('change-email-password').value;
  const errorEl = document.getElementById('change-email-error');
  const successEl = document.getElementById('change-email-success');
  const submitBtn = document.querySelector('#change-email-modal .btn-primary');

  errorEl.classList.add('hidden');
  successEl.classList.add('hidden');

  if (!newEmail || !currentPassword) {
    errorEl.textContent = t('error_saving');
    errorEl.classList.remove('hidden');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${t('sending')}`;

  try {
    await firebaseChangeEmail(newEmail, currentPassword);
    successEl.innerHTML = `<i class="fas fa-check-circle"></i> ${t('change_email_sent', { email: `<strong>${escapeHtml(newEmail)}</strong>` })}`;
    successEl.classList.remove('hidden');
    document.getElementById('change-email-password').value = '';

    setTimeout(() => {
      closeChangeEmailModal();
    }, 6000);
  } catch (error) {
    console.error('Error changing email:', error);
    let errorMessage = error.message || t('error_changing_email');
    if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
      errorMessage = t('error_wrong_password');
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = t('error_invalid_email');
    } else if (error.code === 'auth/email-already-in-use') {
      errorMessage = t('error_email_in_use');
    }
    errorEl.textContent = errorMessage;
    errorEl.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> ${t('btn_send_confirmation')}`;
  }
}

// Open password reset modal
function openPasswordResetModal() {
  document.getElementById('password-reset-modal').classList.add('active');
  document.getElementById('password-reset-error').classList.add('hidden');
  document.getElementById('password-reset-success').classList.add('hidden');
}

// Close password reset modal
function closePasswordResetModal() {
  document.getElementById('password-reset-modal').classList.remove('active');
}

// Send password reset email
async function sendPasswordReset() {
  const errorEl = document.getElementById('password-reset-error');
  const successEl = document.getElementById('password-reset-success');
  const submitBtn = document.querySelector('#password-reset-modal .btn-primary');
  
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${t('sending')}`;
  errorEl.classList.add('hidden');
  successEl.classList.add('hidden');

  try {
    const email = await firebaseSendPasswordReset();
    successEl.innerHTML = `<i class="fas fa-check-circle"></i> ${t('email_sent', { email: `<strong>${escapeHtml(email)}</strong>` })}`;
    successEl.classList.remove('hidden');

    // Auto-close after 5 seconds
    setTimeout(() => {
      closePasswordResetModal();
    }, 5000);
  } catch (error) {
    console.error('Error sending password reset:', error);
    errorEl.textContent = error.message || t('error_sending_email');
    errorEl.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> ${t('btn_send_email')}`;
  }
}

// Confirm delete account
async function confirmDeleteAccount() {
  const confirmInput = document.getElementById('delete-confirm-input').value.toUpperCase();
  const errorEl = document.getElementById('delete-error');
  const submitBtn = document.querySelector('#delete-modal button.btn-danger');
  
  const confirmWord = t('delete_confirm_word');
  if (confirmInput !== confirmWord) {
    errorEl.textContent = t('error_confirm_delete', { word: confirmWord });
    errorEl.classList.remove('hidden');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${t('deleting')}`;

  try {
    await firebaseDeleteAccount();
    logout();
  } catch (error) {
    console.error('Error deleting account:', error);
    errorEl.textContent = error.message || t('error_deleting_account');
    errorEl.classList.remove('hidden');
    submitBtn.disabled = false;
    submitBtn.innerHTML = t('btn_delete_account');
  }
}

// Run on page load
document.addEventListener('DOMContentLoaded', async function() {
  await initPageWithLoader(initProfilePage);
});
