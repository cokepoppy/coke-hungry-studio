const gamesUrl = new URL('./release-games.json', import.meta.url);
const cards = document.querySelector('#game-grid');
const emptyState = document.querySelector('#empty-state');
const count = document.querySelector('#screen-count');

try {
  const response = await fetch(gamesUrl);
  if (!response.ok) throw new Error(`Release catalog returned ${response.status}`);
  const games = await response.json();
  const released = Array.isArray(games) ? games.filter(isValidRelease) : [];

  count.textContent = `READY ${String(released.length).padStart(2, '0')}`;
  emptyState.hidden = released.length > 0;
  cards.replaceChildren(...released.map(createCard));
} catch (error) {
  count.textContent = 'CATALOG ERROR';
  emptyState.hidden = false;
  emptyState.querySelector('.empty-title').textContent = 'CARTRIDGE LIST UNAVAILABLE';
  emptyState.querySelector('.empty-copy').textContent = '请稍后再试，卡带目录暂时无法读取。';
  console.error('Could not load the release catalog:', error);
}

function isValidRelease(game) {
  return game && /^[a-z0-9-]+$/.test(game.slug) &&
    typeof game.title === 'string' && typeof game.href === 'string' &&
    game.href === `./games/${game.slug}/index.html`;
}

function createCard(game, index) {
  const link = document.createElement('a');
  link.className = 'game-card';
  link.href = game.href;
  link.style.setProperty('--accent', game.accent || '#c68e50');
  link.setAttribute('aria-label', `Play ${game.title}`);

  const meta = document.createElement('span');
  meta.className = 'game-meta';
  const number = document.createElement('span');
  number.className = 'game-number';
  number.textContent = `NO.${String(index + 1).padStart(2, '0')}`;
  const icon = document.createElement('span');
  icon.className = 'game-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = game.icon || '🕹️';
  meta.append(number, icon);

  const title = document.createElement('span');
  title.className = 'game-name';
  title.textContent = game.title;
  const tag = document.createElement('span');
  tag.className = 'game-tag';
  tag.textContent = game.tagline || 'PRESS START';
  link.append(meta, title, tag);
  return link;
}
