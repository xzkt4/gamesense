let allGames = [];
let popularLoaded = 0;
let currentCategory = "";
let categoryLoaded = 0;

fetch('https://www.freetogame.com/api/games?sort-by=popularity')
    .then(res => res.json())
    .then(data => {
        allGames = data;
        loadPopularGames();
        loadCategories();
    })
    .catch(err => {
        console.log("Ошибка загрузки игр:", err);
    });

function loadPopularGames() {
    const container = document.getElementById('popularContainer');
    
    for (let i = popularLoaded; i < popularLoaded + 8; i++) {
        if (i >= allGames.length) break;
        createGameCard(allGames[i], container);
    }
    popularLoaded += 8;

    if (popularLoaded >= allGames.length) {
        document.getElementById('loadMorePopular').style.display = 'none';
    }
}

function loadCategories() {
    const select = document.getElementById('categorySelect');
    let categories = [];

    allGames.forEach(game => {
        if (!categories.includes(game.genre)) categories.push(game.genre);
    });

    categories.sort().forEach(cat => {
        let opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        select.appendChild(opt);
    });

    select.addEventListener('change', () => {
        loadGamesByCategory(select.value);
    });
}

function loadGamesByCategory(category) {
    currentCategory = category;
    categoryLoaded = 0;
    document.getElementById('categoryContainer').innerHTML = '';
    document.getElementById('loadMoreCategory').style.display = 'none';
    
    if (category) showCategoryGames();
}

function showCategoryGames() {
    const container = document.getElementById('categoryContainer');
    const filtered = allGames.filter(g => g.genre === currentCategory);

    for (let i = categoryLoaded; i < categoryLoaded + 8; i++) {
        if (i >= filtered.length) break;
        createGameCard(filtered[i], container);
    }
    categoryLoaded += 8;

    document.getElementById('loadMoreCategory').style.display =
        categoryLoaded >= filtered.length ? 'none' : 'block';
}

function createGameCard(game, container) {
    const card = document.createElement('div');
    card.className = 'game-card';
    card.innerHTML = `
        <img src="${game.thumbnail}" alt="${game.title}" loading="lazy">
        <div class="game-card-content">
            <h3>${game.title}</h3>
            <p class="game-genre">${game.genre}</p>
            <p class="game-platform">${game.platform}</p>
        </div>
    `;
    card.addEventListener('click', () => showGameModal(game.id));
    container.appendChild(card);
}

function showGameModal(id) {
    fetch(`https://www.freetogame.com/api/game?id=${id}`)
        .then(res => res.json())
        .then(game => {
            document.getElementById('modalImage').src = game.thumbnail;
            document.getElementById('modalTitle').textContent = game.title;
            document.getElementById('modalGenre').textContent = '🎮 ' + game.genre;
            document.getElementById('modalPlatform').textContent = '💻 ' + game.platform;
            document.getElementById('modalDescription').textContent = game.short_description || 'Описание пока недоступно.';

            let rating = (3.5 + (id % 15) / 10).toFixed(1);
            let stars = '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
            document.getElementById('modalStars').textContent = stars;
            document.getElementById('modalRatingText').textContent = '(' + rating + ')';

            document.getElementById('modalLink').href = game.game_url || '#';

            document.getElementById('gameModal').classList.add('is-open');
            document.body.style.overflow = 'hidden';
        })
        .catch(() => alert('Не удалось загрузить данные об игре.'));
}

function closeModal() {
    document.getElementById('gameModal').classList.remove('is-open');
    document.body.style.overflow = '';
}

document.querySelector('.close-btn').addEventListener('click', closeModal);
document.getElementById('gameModal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('gameModal')) closeModal();
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});

document.getElementById('loadMorePopular').addEventListener('click', loadPopularGames);
document.getElementById('loadMoreCategory').addEventListener('click', showCategoryGames);

const themeToggle = document.getElementById('themeToggle');
if (localStorage.getItem('theme') === 'light') {
    document.body.classList.add('light-theme');
    themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-theme');
    themeToggle.textContent = isLight ? '☀️' : '🌙';
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
});

function loadNews() {
    const container = document.getElementById('newsContainer');
    container.innerHTML = '<p style="text-align:center;color:#888">Загружаем новости...</p>';

    fetch('https://www.gamerpower.com/api/giveaways?platform=pc&type=game&sort-by=date')
        .then(res => res.json())
        .then(data => {
            container.innerHTML = '';
            const items = data.slice(0, 6);

            items.forEach(item => {
                const card = document.createElement('div');
                card.className = 'news-card';
                card.innerHTML = `
                    <img src="${item.thumbnail}" alt="${item.title}" loading="lazy">
                    <div class="news-card-content">
                        <h3>${item.title}</h3>
                        <p>${item.description ? item.description.slice(0, 100) + '...' : 'Бесплатная раздача'}</p>
                        ${item.open_giveaway_url ? `<a href="${item.open_giveaway_url}" target="_blank" class="news-link">Забрать бесплатно →</a>` : ''}
                    </div>
                `;
                container.appendChild(card);
            });
        })
        .catch(() => {
            container.innerHTML = '<p style="text-align:center;color:#888">Не удалось загрузить новости</p>';
        });
}

document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const success = document.getElementById('formSuccess');
    success.style.display = 'block';
    e.target.reset();
    setTimeout(() => success.style.display = 'none', 4000);
});

window.onload = loadNews;