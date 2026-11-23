const searchForm = document.getElementById('searchForm');
const usernameInput = document.getElementById('usernameInput');
const submitBtn = document.getElementById('submitBtn');
const statusBox = document.getElementById('statusBox');
const profileCard = document.getElementById('profileCard');

const avatarEl = document.getElementById('avatar');
const nameEl = document.getElementById('name');
const loginEl = document.getElementById('login');
const bioEl = document.getElementById('bio');
const reposEl = document.getElementById('repos');
const profileLinkEl = document.getElementById('profileLink');
const repoListEl = document.getElementById('repoList');

function showLoading() {
  profileCard.classList.remove('show');
  statusBox.className = 'status-box show';
  statusBox.innerHTML = `
    <div class="spinner"></div>
    <p>Memuat data profil...</p>
  `;
  submitBtn.disabled = true;
}

function showError(message) {
  profileCard.classList.remove('show');
  statusBox.className = 'status-box show error';
  statusBox.textContent = message;
}

function hideStatus() {
  statusBox.className = 'status-box';
  statusBox.innerHTML = '';
}

function renderRepos(repos) {
  repoListEl.innerHTML = '';

  if (!Array.isArray(repos) || repos.length === 0) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'repo-empty';
    emptyItem.textContent = 'Belum ada repositori publik.';
    repoListEl.appendChild(emptyItem);
    return;
  }

  repos.forEach((repo) => {
    const li = document.createElement('li');
    li.className = 'repo-item';

    const link = document.createElement('a');
    link.href = repo.html_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = repo.name;

    const meta = document.createElement('span');
    meta.className = 'repo-meta';
    const lang = repo.language ? repo.language : 'Lainnya';
    meta.textContent = `${lang} • ★ ${repo.stargazers_count}`;

    li.appendChild(link);
    li.appendChild(meta);
    repoListEl.appendChild(li);
  });
}

function renderProfile(user, repos) {
  hideStatus();

  const displayName = user.name || user.login;
  avatarEl.src = user.avatar_url;
  avatarEl.alt = `Avatar ${displayName}`;
  nameEl.textContent = displayName;
  loginEl.textContent = `@${user.login}`;
  bioEl.textContent = user.bio || 'Pengguna ini belum menambahkan bio.';
  reposEl.textContent = `Repositori Publik: ${user.public_repos}`;
  profileLinkEl.href = user.html_url;

  renderRepos(repos);
  profileCard.classList.add('show');
}

async function fetchGitHubUser(username) {
  showLoading();

  try {
    const encodedUser = encodeURIComponent(username);
    const userResponse = await fetch(`https://api.github.com/users/${encodedUser}`);

    if (userResponse.status === 404) {
      showError('User tidak ditemukan');
      return;
    }

    if (!userResponse.ok) {
      throw new Error(`Gagal mengambil data profil (Status: ${userResponse.status})`);
    }

    const userData = await userResponse.json();

    // Mengambil 5 repositori publik terbaru
    const reposResponse = await fetch(
      `https://api.github.com/users/${encodedUser}/repos?sort=updated&per_page=5`
    );
    const reposData = reposResponse.ok ? await reposResponse.json() : [];

    renderProfile(userData, reposData);
  } catch (error) {
    showError(`Terjadi kesalahan jaringan: ${error.message}`);
  } finally {
    submitBtn.disabled = false;
  }
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const username = usernameInput.value.trim();

  if (!username) {
    showError('Silakan masukkan username GitHub terlebih dahulu.');
    return;
  }

  fetchGitHubUser(username);
});