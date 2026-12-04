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
        <img src="${a.image}" alt="${a.imageAlt || a.title}" title="${a.imageAlt || a.title}" loading="lazy" decoding="async" />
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
      const catSlug = (cat) => cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const secHead = (cat) => `
        <div class="section-head">
          <h2><a href="category/${catSlug(cat)}.html">${cat}</a></h2>
          <a class="read-more-btn" href="category/${catSlug(cat)}.html">Read More →</a>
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
if (loadMoreBtn) {
  loadMoreBtn.onclick = () => {
    catVisibleCount += 8;
    renderNewsroom();
  };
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
  const storiesEl = document.getElementById('storiesStrip');
  const adsPromise = fetch('data/ads.json')
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  const catsPromise = fetch('data/categories.json')
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  const customStoriesPromise = fetch('data/stories.json')
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []);
  const publishedPromise = fetch('data/published.json')
    .then((r) => r.json());

  Promise.all([customStoriesPromise, publishedPromise, catsPromise, adsPromise])
    .then(([customStories, articles, catsData, adsCfg]) => {
      // Populate sticky side rails on homepage from customizable ads.json
      const leftRail = document.querySelector('.sticky-ad-left');
      const rightRail = document.querySelector('.sticky-ad-right');
      if (adsCfg) {
        if (adsCfg.enabled === false) {
          if (leftRail) leftRail.style.display = 'none';
          if (rightRail) rightRail.style.display = 'none';
        } else {
          if (leftRail && adsCfg.leftRailHtml) leftRail.innerHTML = adsCfg.leftRailHtml;
          if (rightRail && adsCfg.rightRailHtml) rightRail.innerHTML = adsCfg.rightRailHtml;
        }
      }

      if (storiesEl) {
        const catNames = Array.isArray(catsData) && catsData.length
          ? catsData.map((c) => c.name)
          : ['Politics', 'Business', 'Technology', 'Science', 'Sport', 'Health', 'Education', 'Weather', 'Entertainment', 'Opinion', 'Blogs'];
        const customByCat = new Map();
        const extraCustom = [];
        for (const cs of (customStories || [])) {
          if (catNames.includes(cs.category) && !customByCat.has(cs.category)) {
            customByCat.set(cs.category, cs);
          } else if (!catNames.includes(cs.category)) {
            extraCustom.push(cs);
          }
        }
        const categoryCards = [];
        for (const catName of catNames) {
          const catArticles = articles.filter((a) => a.category === catName).slice(0, 6);
          const cs = customByCat.get(catName);
          if (cs) {
            categoryCards.push({
              slug: cs.slug,
              title: cs.title,
              category: `${catName} · ${catArticles.length || 1}`,
              cover: cs.cover
            });
          } else if (catArticles.length) {
            const lead = catArticles[0];
            categoryCards.push({
              slug: lead.slug,
              title: lead.title,
              category: `${lead.category} · ${catArticles.length}`,
              cover: lead.image
            });
          }
        }
        const allStories = [...extraCustom, ...categoryCards];
        const showStoryAds = !adsCfg || adsCfg.enabled !== false;
        const storyAdHtml = (adsCfg && adsCfg.storyAdHtml)
          || '<div class="story-ad-inner"><span class="story-ad-badge">Sponsored</span><strong>Advertisement</strong><small>Google AdSense / Paid Ad</small></div>';

        const tilesHtml = allStories
          .map((st, idx) => {
            const tile = `
              <a class="story-tile" href="stories/${st.slug}.html">
                <img src="${st.cover}" alt="${st.title}" loading="lazy" decoding="async" />
                <span class="story-tile-badge">${st.category}</span>
                <span class="story-tile-title">${st.title}</span>
              </a>`;
            const adTile = showStoryAds && (idx + 1) % 3 === 0
              ? `<div class="story-tile story-ad-tile" aria-label="Advertisement">${storyAdHtml}</div>`
              : '';
            return tile + adTile;
          })
          .join('');

        storiesEl.innerHTML = `
          <div class="stories-head">
            <h2>Stories</h2>
            <div class="stories-controls">
              <button type="button" class="stories-scroll-btn" id="storiesPrevBtn" aria-label="Scroll stories left">‹</button>
              <button type="button" class="stories-scroll-btn" id="storiesNextBtn" aria-label="Scroll stories right">›</button>
            </div>
          </div>
          <div class="stories-track" id="storiesTrack">${tilesHtml}</div>`;

        const track = document.getElementById('storiesTrack');
        const prevBtn = document.getElementById('storiesPrevBtn');
        const nextBtn = document.getElementById('storiesNextBtn');
        if (track && prevBtn && nextBtn) {
          prevBtn.addEventListener('click', () => { track.scrollBy({ left: -516, behavior: 'smooth' }); });
          nextBtn.addEventListener('click', () => { track.scrollBy({ left: 516, behavior: 'smooth' }); });
        }
      }
      allArticles = articles.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
      const hashCat = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
      if (HOME_CATEGORIES.includes(hashCat)) {
        selectCategory(hashCat);
      } else {
        renderNewsroom();
      }
    })
    .catch((err) => {
      console.error('Failed loading frontpage:', err);
      if (storiesEl) storiesEl.style.display = 'none';
    });
}

// App-Like Mobile/Tablet Bottom Bar, Sections Drawer & Saved Stories (No PWA)
(function initAppShell() {
  const isNested = window.location.pathname.includes('/articles/') || window.location.pathname.includes('/category/');
  const base = isNested ? '../' : '';
  const SAVED_KEY = 'nop_saved_articles';

  function getSaved() {
    try { return JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'); } catch { return []; }
  }
  function setSaved(list) {
    localStorage.setItem(SAVED_KEY, JSON.stringify(list));
  }

  // Article Save Bookmark Button
  const saveBtn = document.getElementById('saveArticleBtn');
  if (saveBtn) {
    const slug = saveBtn.dataset.slug;
    const syncSaveBtn = () => {
      const exists = getSaved().some((x) => x.slug === slug);
      saveBtn.classList.toggle('saved', exists);
      saveBtn.textContent = exists ? '★ Saved' : '☆ Save';
    };
    syncSaveBtn();
    saveBtn.onclick = () => {
      const list = getSaved();
      const idx = list.findIndex((x) => x.slug === slug);
      if (idx >= 0) list.splice(idx, 1);
      else list.unshift({ slug, title: saveBtn.dataset.title, category: saveBtn.dataset.category });
      setSaved(list);
      syncSaveBtn();
    };
  }

  // Inject Mobile/Tablet Bottom App Bar & Drawer
  const bar = document.createElement('nav');
  bar.className = 'mob-app-bar';
  bar.setAttribute('aria-label', 'Mobile navigation');
  bar.innerHTML = `
    <a class="mob-tab${!isNested ? ' active' : ''}" href="${base}index.html"><span class="ico">🏠</span><span>Home</span></a>
    <button class="mob-tab" id="mobSectionsBtn" type="button"><span class="ico">🗂️</span><span>Sections</span></button>
    <button class="mob-tab" id="mobSearchBtn" type="button"><span class="ico">🔍</span><span>Search</span></button>
    <button class="mob-tab" id="mobSavedBtn" type="button"><span class="ico">🔖</span><span>Saved</span></button>
  `;
  document.body.appendChild(bar);

  const drawerBg = document.createElement('div');
  drawerBg.className = 'app-drawer-bg';
  drawerBg.innerHTML = `
    <div class="app-drawer" role="dialog" aria-modal="true">
      <div class="app-drawer-head">
        <strong id="appDrawerTitle" style="font-size:18px;">Sections</strong>
        <button id="appDrawerClose" type="button" style="background:transparent;border:none;font-size:20px;cursor:pointer;color:var(--text);">✕</button>
      </div>
      <div id="appDrawerBody"></div>
    </div>
  `;
  document.body.appendChild(drawerBg);

  const closeDrawer = () => drawerBg.classList.remove('open');
  drawerBg.onclick = (e) => { if (e.target === drawerBg) closeDrawer(); };
  document.getElementById('appDrawerClose').onclick = closeDrawer;

  document.getElementById('mobSectionsBtn').onclick = () => {
    document.getElementById('appDrawerTitle').textContent = 'News Sections';
    document.getElementById('appDrawerBody').innerHTML = `
      <div class="app-drawer-grid">
        ${HOME_CATEGORIES.map((c) => {
          const slug = c.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          return `<a class="drawer-cat-link" href="${base}category/${slug}.html">${c}</a>`;
        }).join('')}
      </div>`;
    drawerBg.classList.add('open');
  };

  document.getElementById('mobSavedBtn').onclick = () => {
    document.getElementById('appDrawerTitle').textContent = 'Saved Articles';
    const renderSaved = () => {
      const list = getSaved();
      document.getElementById('appDrawerBody').innerHTML = list.length
        ? list.map((s) => `
          <div class="saved-row">
            <div>
              <span class="cat-tag" style="margin-bottom:2px;">${s.category || 'News'}</span><br/>
              <a href="${base}articles/${s.slug}.html">${s.title}</a>
            </div>
            <button class="save-story-btn" type="button" data-rm="${s.slug}">Remove</button>
          </div>`).join('')
        : '<p style="color:var(--muted);font-size:15px;">No saved stories yet. Tap <strong>☆ Save</strong> on any article to bookmark it here.</p>';
      document.querySelectorAll('[data-rm]').forEach((b) => {
        b.onclick = () => {
          setSaved(getSaved().filter((x) => x.slug !== b.dataset.rm));
          renderSaved();
        };
      });
    };
    renderSaved();
    drawerBg.classList.add('open');
  };

  document.getElementById('mobSearchBtn').onclick = () => {
    const deskSearch = document.getElementById('searchInput');
    if (deskSearch && !isNested) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => deskSearch.focus(), 250);
      return;
    }
    document.getElementById('appDrawerTitle').textContent = 'Search Nepal Online Patrika';
    document.getElementById('appDrawerBody').innerHTML = `
      <input id="mobSearchInput" type="search" placeholder="Type keyword (e.g. Kathmandu, Cricket, AI)..." style="width:100%;padding:10px 12px;font-size:15px;border:1px solid var(--border);border-radius:6px;background:var(--bg-alt);color:var(--text);margin-bottom:12px;" />
      <div id="mobSearchResults"></div>
    `;
    drawerBg.classList.add('open');
    const inp = document.getElementById('mobSearchInput');
    inp.focus();
    fetch(`${base}data/published.json`).then((r) => r.json()).then((data) => {
      inp.oninput = () => {
        const q = inp.value.trim().toLowerCase();
        if (!q) { document.getElementById('mobSearchResults').innerHTML = ''; return; }
        const hits = data.filter((a) => a.title.toLowerCase().includes(q) || a.deck.toLowerCase().includes(q)).slice(0, 8);
        document.getElementById('mobSearchResults').innerHTML = hits.length
          ? hits.map((h) => `<div class="saved-row"><a href="${base}articles/${h.slug}.html">${h.title}</a></div>`).join('')
          : '<p style="color:var(--muted);">No matching stories found.</p>';
      };
    });
  };
})();
