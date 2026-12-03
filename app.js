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
let catVisibleCount = 8;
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
      catVisibleCount = 8;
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
  catVisibleCount = 8;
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
    frontEl.style.display = 'block';
    const topThree = [];
    const topCats = new Set();
    for (const a of allArticles) {
      if (!topCats.has(a.category)) {
        topThree.push(a);
        topCats.add(a.category);
      }
      if (topThree.length === 3) break;
    }
    const shownSlugs = new Set(topThree.map((a) => a.slug));

    frontEl.innerHTML = topThree
      .map((item, idx) => {
        const Heading = idx === 0 ? 'h1' : 'h2';
        return `
      <article class="trio-story">
        <a href="articles/${item.slug}.html">
          <span class="trio-badge">${item.category}${item.subcategory ? ` · ${item.subcategory}` : ''}</span>
          <${Heading}>${item.title}</${Heading}>
          <img src="${item.image}" alt="${item.title}" ${idx > 0 ? 'loading="lazy"' : ''} />
          <p class="trio-deck">${item.deck}</p>
        </a>
      </article>`;
      })
      .join('');

    if (catSecEl) catSecEl.style.display = 'none';
    if (homeSecEl) {
      homeSecEl.style.display = 'block';
      const byCat = (cat, n = 4) => {
        const picked = allArticles
          .filter((a) => a.category === cat && !shownSlugs.has(a.slug))
          .slice(0, n);
        picked.forEach((a) => shownSlugs.add(a.slug));
        return picked;
      };
      const secHead = (cat) => `
        <div class="section-head">
          <h2>${cat}</h2>
          <button class="read-more-btn" type="button" data-go-cat="${cat}">Read More →</button>
        </div>`;

      const pol = byCat('Politics', 4);
      const bus = byCat('Business', 4);
      const tech = byCat('Technology', 4);
      const sci = byCat('Science', 4);
      const spt = byCat('Sport', 4);
      const hlt = byCat('Health', 4);
      const edu = byCat('Education', 4);
      const wth = byCat('Weather', 4);
      const ent = byCat('Entertainment', 4);
      const opn = byCat('Opinion', 4);
      const blg = byCat('Blogs', 4);

      const dualCol = (cat, items) => {
        if (!items.length) return '';
        const [first, ...rest] = items;
        return `
          <div class="dual-col">
            ${secHead(cat)}
            <a class="dual-lead" href="articles/${first.slug}.html">
              <img src="${first.image}" alt="${first.title}" loading="lazy" />
              <h3>${first.title}</h3>
              <p>${first.deck}</p>
            </a>
            ${rest
              .map(
                (r) => `
              <a class="dual-list-item" href="articles/${r.slug}.html">
                <h4>${r.title}</h4>
              </a>`
              )
              .join('')}
          </div>`;
      };

      homeSecEl.innerHTML = `
        <section class="section-block" aria-label="Politics">
          ${secHead('Politics')}
          <div class="layout-bbc-feature">
            <a class="bbc-lead" href="articles/${pol[0].slug}.html">
              <img src="${pol[0].image}" alt="${pol[0].title}" loading="lazy" />
              <h3>${pol[0].title}</h3>
              <p>${pol[0].deck}</p>
            </a>
            <div class="bbc-side-list">
              ${pol
                .slice(1)
                .map(
                  (p) => `
                <a class="bbc-side-row" href="articles/${p.slug}.html">
                  <h4>${p.title}</h4>
                  <img src="${p.image}" alt="${p.title}" loading="lazy" />
                </a>`
                )
                .join('')}
            </div>
          </div>
        </section>

        <section class="section-block" aria-label="Business">
          ${secHead('Business')}
          <div class="layout-nyt-columns">
            <div class="nyt-col">
              <a href="articles/${bus[0].slug}.html">
                <img src="${bus[0].image}" alt="${bus[0].title}" loading="lazy" />
                <h3>${bus[0].title}</h3>
                <p>${bus[0].deck}</p>
              </a>
            </div>
            <div class="nyt-col">
              <a href="articles/${bus[1].slug}.html">
                <img src="${bus[1].image}" alt="${bus[1].title}" loading="lazy" />
                <h3>${bus[1].title}</h3>
                <p>${bus[1].deck}</p>
              </a>
            </div>
            <div class="nyt-col">
              ${bus
                .slice(2, 4)
                .map(
                  (b) => `
                <a class="nyt-brief" href="articles/${b.slug}.html">
                  <h4>${b.title}</h4>
                  <p>${b.deck}</p>
                </a>`
                )
                .join('')}
            </div>
          </div>
        </section>

        <section class="section-dark-band" aria-label="Technology">
          ${secHead('Technology')}
          <div class="story-grid">
            ${tech.map(cardHtml).join('')}
          </div>
        </section>

        <section class="section-block" aria-label="Sport">
          ${secHead('Sport')}
          <a class="layout-sport-hero" href="articles/${spt[0].slug}.html">
            <img src="${spt[0].image}" alt="${spt[0].title}" loading="lazy" />
            <div>
              <span class="cat-tag">${spt[0].subcategory || 'Sport'}</span>
              <h3>${spt[0].title}</h3>
              <p>${spt[0].deck}</p>
            </div>
          </a>
          <div class="layout-3col">
            ${spt.slice(1).map(cardHtml).join('')}
          </div>
        </section>

        <section class="layout-dual-pair" aria-label="Health and Education">
          ${dualCol('Health', hlt)}
          ${dualCol('Education', edu)}
        </section>

        <section class="section-block" aria-label="Science">
          ${secHead('Science')}
          <div class="story-grid">
            ${sci.map(cardHtml).join('')}
          </div>
        </section>

        <section class="section-block" aria-label="Weather">
          ${secHead('Weather')}
          <div class="layout-compact-2x2">
            ${wth
              .map(
                (w) => `
              <a class="compact-card" href="articles/${w.slug}.html">
                <img src="${w.image}" alt="${w.title}" loading="lazy" />
                <div>
                  <h3>${w.title}</h3>
                  <p>${w.deck}</p>
                </div>
              </a>`
              )
              .join('')}
          </div>
        </section>

        <section class="section-dark-band" aria-label="Entertainment">
          ${secHead('Entertainment')}
          <div class="story-grid">
            ${ent.map(cardHtml).join('')}
          </div>
        </section>

        <section class="layout-dual-pair" aria-label="Opinion and Blogs">
          ${dualCol('Opinion', opn)}
          ${dualCol('Blogs', blg)}
        </section>
      `;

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
  gridEl.innerHTML = filtered.slice(0, catVisibleCount).map(cardHtml).join('');
  const loadMoreWrap = document.getElementById('loadMoreWrap');
  if (loadMoreWrap) {
    loadMoreWrap.style.display = filtered.length > catVisibleCount ? 'block' : 'none';
  }
}

const loadMoreBtn = document.getElementById('loadMoreBtn');
const loadMoreWrapEl = document.getElementById('loadMoreWrap');
if (loadMoreBtn) {
  loadMoreBtn.onclick = () => {
    catVisibleCount += 8;
    renderNewsroom();
  };
}
if (loadMoreWrapEl && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting) && loadMoreWrapEl.style.display !== 'none') {
        catVisibleCount += 8;
        renderNewsroom();
      }
    },
    { rootMargin: '250px' }
  );
  observer.observe(loadMoreWrapEl);
}

const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.oninput = (e) => {
    query = e.target.value;
    catVisibleCount = 8;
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
      const hashCat = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
      if (HOME_CATEGORIES.includes(hashCat)) {
        selectCategory(hashCat);
      } else {
        renderNewsroom();
      }
    });
}
