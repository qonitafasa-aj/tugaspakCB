const searchForm = document.getElementById('search-form');
const usernameInput = document.getElementById('username-input');
const searchBtn = document.getElementById('search-btn');
const statusEl = document.getElementById('status');
const profileCard = document.getElementById('profile-card');

const avatarEl = document.getElementById('avatar');
const nameEl = document.getElementById('name');
const usernameEl = document.getElementById('username');
const bioEl = document.getElementById('bio');
const repoCountEl = document.getElementById('repo-count');
const profileLinkEl = document.getElementById('profile-link');

function setStatus(message, type = '') {
  statusEl.textContent = message;
  statusEl.className = type ? `status ${type}` : 'status';
}

function showProfile(user) {
  const displayName = user.name || user.login;

  avatarEl.src = user.avatar_url;
  avatarEl.alt = `Avatar ${displayName}`;
  nameEl.textContent = displayName;
  usernameEl.textContent = `@${user.login}`;
  bioEl.textContent = user.bio || 'Tidak ada bio.';
  repoCountEl.textContent = user.public_repos;
  profileLinkEl.href = user.html_url;

  profileCard.classList.remove('hidden');
}

function hideProfile() {
  profileCard.classList.add('hidden');
}

async function cariProfilGitHub(username) {
  hideProfile();
  setStatus('Memuat data profil...', 'loading');
  searchBtn.disabled = true;

  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`);

    if (response.status === 404) {
      setStatus('User tidak ditemukan', 'error');
      return;
    }

    if (!response.ok) {
      throw new Error(`Gagal memuat data (HTTP ${response.status})`);
    }

    const data = await response.json();
    setStatus('');
    showProfile(data);
  } catch (error) {
    setStatus(`Terjadi kesalahan: ${error.message}`, 'error');
  } finally {
    searchBtn.disabled = false;
  }
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const username = usernameInput.value.trim();

  if (!username) {
    setStatus('Username tidak boleh kosong.', 'error');
    return;
  }

  cariProfilGitHub(username);
});