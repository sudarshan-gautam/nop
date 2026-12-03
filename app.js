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

const HOME_CATEGORIES = [
  'Politics',
  'Business',
  'Technology',
  'Science',
  'Sport',
  'Health',
  'Education',
  'Weather',
  'Entertainment',
  'Opinion',
  'Blogs'
];

function cardHtml(a) {
  return `
    <article class="story-card">
      <a href="articles/${a.slug}.html">
        <img src="${a.image}" alt="${a.title}" loading="lazy" />
        <span class="cat-tag">${a.category}${a.subcategory ? ` · ${a.subcategory}` : ''}</span>
        <h3>${a.title}</h3>
        <p>${a.deck}</p>
      </a>
    </article>`;
}

function selectCategory(cat, scrollToTop = false) {
  activeCategory = cat;
  activeSubcategory = 'All';
  document.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('active', b.dataset.cat === cat));
  if (cat === 'All') {
    history.replaceState(null, '', window.location.pathname);
  } else {
    history.replaceState(null, '', `#${encodeURIComponent(cat)}`);
  }
  renderSubNav();
  renderNewsroom();
  if (scrollToTop) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderNewsroom() {
  const frontEl = document.getElementById('frontPage');
  const homeSecEl = document.getElementById('homeSections');
  const catSecEl = document.getElementById('categorySection');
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
    if (homeSecEl) homeSecEl.style.display = 'none';
    if (catSecEl) catSecEl.style.display = 'block';
    titleEl.textContent = 'No matching stories found';
    gridEl.innerHTML = '<p style="color:var(--muted);">Try another keyword or category.</p>';
    return;
  }

  const showFront = activeCategory === 'All' && !q && filtered.length >= 4;

  if (showFront) {
    frontEl.style.display = 'grid';
    const lead = filtered.find((a) => a.featured) || filtered[0];
    const side = filtered.filter((a) => a.slug !== lead.slug).slice(0, 4);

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

    if (catSecEl) catSecEl.style.display = 'none';
    if (homeSecEl) {
      homeSecEl.style.display = 'block';
      homeSecEl.innerHTML = HOME_CATEGORIES.map((cat) => {
        const items = allArticles.filter((a) => a.category === cat).slice(0, 4);
        if (items.length === 0) return '';
        return `
          <section class="section-block" aria-label="${cat}">
            <div class="section-head">
              <h2>${cat}</h2>
              <button class="read-more-btn" type="button" data-go-cat="${cat}">Read More →</button>
            </div>
            <div class="story-grid">
              ${items.map(cardHtml).join('')}
            </div>
          </section>`;
      }).join('');

      homeSecEl.querySelectorAll('[data-go-cat]').forEach((btn) => {
        btn.onclick = () => selectCategory(btn.dataset.goCat, true);
      });
    }
    return;
  }

  frontEl.style.display = 'none';
  if (homeSecEl) homeSecEl.style.display = 'none';
  if (catSecEl) catSecEl.style.display = 'block';
  titleEl.textContent = q
    ? `Search: "${query}"`
    : activeSubcategory !== 'All'
      ? `${activeCategory} · ${activeSubcategory}`
      : activeCategory;
  gridEl.innerHTML = filtered.map(cardHtml).join('');
}

const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.oninput = (e) => {
    query = e.target.value;
    renderNewsroom();
  };
}

document.querySelectorAll('[data-cat]').forEach((btn) => {
  btn.onclick = () => selectCategory(btn.dataset.cat);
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
      const hashCat = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
      if (HOME_CATEGORIES.includes(hashCat)) {
        selectCategory(hashCat);
      } else {
        renderNewsroom();
      }
    });
}
