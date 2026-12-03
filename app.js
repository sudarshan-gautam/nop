const savedTheme = localStorage.getItem('nop_theme');
if (savedTheme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');

const themeBtn = document.getElementById('themeToggle');
if (themeBtn) {
  themeBtn.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? 'Light Mode' : 'Dark Mode';
  themeBtn.onclick = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('nop_theme', 'light');
      themeBtn.textContent = 'Dark Mode';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('nop_theme', 'dark');
      themeBtn.textContent = 'Light Mode';
    }
  };
}

const dateEl = document.getElementById('editionDate');
if (dateEl) {
  dateEl.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

let allArticles = [];
let activeCategory = 'All';
let activeSubcategory = 'All';
let query = '';

const SUBCATEGORIES = {
  Sport: ['Cricket', 'Football', 'Athletics', 'Volleyball'],
  Technology: ['AI & Cloud', 'Fintech', 'Cybersecurity', 'Gadgets']
};

function renderSubNav() {
  const subEl = document.getElementById('subNav');
  if (!subEl) return;
  const subs = SUBCATEGORIES[activeCategory];
  if (!subs) {
    subEl.style.display = 'none';
    subEl.innerHTML = '';
    return;
  }
  subEl.style.display = 'flex';
  subEl.innerHTML = ['All', ...subs]
    .map(
      (s) =>
        `<button class="sub-btn${activeSubcategory === s ? ' active' : ''}" data-sub="${s}">${
          s === 'All' ? `All ${activeCategory}` : s
        }</button>`
    )
    .join('');
  subEl.querySelectorAll('[data-sub]').forEach((b) => {
    b.onclick = () => {
      activeSubcategory = b.dataset.sub;
      renderSubNav();
      renderNewsroom();
    };
  });
}

function renderNewsroom() {
  const frontEl = document.getElementById('frontPage');
  const gridEl = document.getElementById('storyGrid');
  const titleEl = document.getElementById('sectionTitle');
  if (!frontEl || !gridEl) return;

  const q = query.trim().toLowerCase();
  const filtered = allArticles.filter((a) => {
    if (activeCategory !== 'All' && a.category !== activeCategory) return false;
    if (activeSubcategory !== 'All' && a.subcategory !== activeSubcategory) return false;
    if (
      q &&
      !a.title.toLowerCase().includes(q) &&
      !a.deck.toLowerCase().includes(q) &&
      !a.category.toLowerCase().includes(q) &&
      !(a.subcategory || '').toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    frontEl.style.display = 'none';
    titleEl.textContent = 'No matching stories found';
    gridEl.innerHTML = '<p style="color:var(--muted);">Try another keyword or category.</p>';
    return;
  }

  const showFront = activeCategory === 'All' && !q && filtered.length >= 4;
  let rest = filtered;

  if (showFront) {
    frontEl.style.display = 'grid';
    const lead = filtered.find((a) => a.featured) || filtered[0];
    const side = filtered.filter((a) => a.slug !== lead.slug).slice(0, 4);
    const usedSlugs = new Set([lead.slug, ...side.map((s) => s.slug)]);
    rest = filtered.filter((a) => !usedSlugs.has(a.slug));

    frontEl.innerHTML = `
      <article class="lead-card">
        <a href="articles/${lead.slug}.html">
          <img src="${lead.image}" alt="${lead.title}" />
          <span class="cat-tag">${lead.category}</span>
          <h1>${lead.title}</h1>
          <p class="lead-deck">${lead.deck}</p>
        </a>
      </article>
      <div class="side-stack">
        ${side
          .map(
            (s) => `
          <a class="side-item" href="articles/${s.slug}.html">
            <div>
              <span class="cat-tag">${s.category}</span>
              <h4>${s.title}</h4>
            </div>
            <img src="${s.image}" alt="${s.title}" loading="lazy" />
          </a>`
          )
          .join('')}
      </div>`;
    titleEl.textContent = 'Latest Stories & Analysis';
  } else {
    frontEl.style.display = 'none';
    titleEl.textContent = q ? `Search: "${query}"` : `${activeCategory} News`;
  }

  const cardsToShow = showFront ? rest.slice(0, 12) : (rest.length > 0 ? rest : filtered);
  gridEl.innerHTML = cardsToShow
    .map(
      (a) => `
    <article class="story-card">
      <a href="articles/${a.slug}.html">
        <img src="${a.image}" alt="${a.title}" loading="lazy" />
        <span class="cat-tag">${a.category}${a.subcategory ? ` · ${a.subcategory}` : ''}</span>
        <h3>${a.title}</h3>
        <p>${a.deck}</p>
      </a>
    </article>`
    )
    .join('');
}

const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.oninput = (e) => {
    query = e.target.value;
    renderNewsroom();
  };
}

document.querySelectorAll('[data-cat]').forEach((btn) => {
  btn.onclick = () => {
    activeCategory = btn.dataset.cat;
    activeSubcategory = 'All';
    document.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('active', b === btn));
    renderSubNav();
    renderNewsroom();
  };
});

if (document.getElementById('frontPage')) {
  fetch('data/articles.json')
    .then((r) => r.json())
    .then((data) => {
      allArticles = data.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
      const ticker = document.getElementById('tickerLink');
      const breaking = allArticles.find((a) => a.breaking) || allArticles[0];
      if (ticker && breaking) {
        ticker.textContent = breaking.title;
        ticker.href = `articles/${breaking.slug}.html`;
      }
      renderNewsroom();
    });
}
