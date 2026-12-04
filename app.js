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
  const searchBox = searchInput.closest('.search-box');
  let dd = null;
  if (searchBox) {
    const ico = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ico.setAttribute('viewBox', '0 0 24 24');
    ico.setAttribute('fill', 'none');
    ico.setAttribute('stroke', 'currentColor');
    ico.setAttribute('stroke-width', '2');
    ico.setAttribute('class', 'search-box-icon');
    ico.setAttribute('aria-hidden', 'true');
    ico.innerHTML = '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>';
    searchBox.prepend(ico);

    dd = document.createElement('div');
    dd.className = 'live-search-dd';
    dd.id = 'liveSearchDropdown';
    searchBox.appendChild(dd);
    document.addEventListener('click', (e) => {
      if (!searchBox.contains(e.target)) dd.classList.remove('open');
    });
  }

  let cachedPosts = null;
  const isNestedPage = window.location.pathname.includes('/articles/') || window.location.pathname.includes('/category/');
  const basePath = isNestedPage ? '../' : '';

  const renderLivePostResults = (qVal) => {
    if (!dd) return;
    const term = qVal.trim().toLowerCase();
    if (!term) {
      dd.classList.remove('open');
      dd.innerHTML = '';
      return;
    }
    const source = allArticles.length ? allArticles : (cachedPosts || []);
    const hits = source
      .filter((a) =>
        a.title.toLowerCase().includes(term) ||
        (a.deck && a.deck.toLowerCase().includes(term)) ||
        (a.author && a.author.toLowerCase().includes(term)) ||
        (Array.isArray(a.tags) && a.tags.some((t) => t.toLowerCase().includes(term)))
      )
      .slice(0, 8);
    dd.innerHTML = hits.length
      ? hits
          .map(
            (h) => `
          <a class="live-search-item" href="${basePath}articles/${h.slug}.html">
            <img src="${basePath}${h.image}" alt="" loading="lazy" />
            <div>
              <div class="live-search-item-title">${h.title}</div>
              <div class="live-search-item-meta">${h.category} · ${h.publishedAt ? h.publishedAt.slice(0, 10) : ''}</div>
            </div>
          </a>`
          )
          .join('')
      : '<div style="padding:12px;font-size:13px;color:var(--muted);">No matching posts found.</div>';
    dd.classList.add('open');
  };

  searchInput.oninput = (e) => {
    query = e.target.value;
    catVisibleCount = 8;
    if (document.getElementById('frontPage')) renderNewsroom();
    if (!allArticles.length && !cachedPosts) {
      fetch(`${basePath}data/published.json`)
        .then((r) => r.json())
        .then((data) => {
          cachedPosts = data.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
          renderLivePostResults(e.target.value);
        })
        .catch(() => {});
    } else {
      renderLivePostResults(e.target.value);
    }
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

// App-Like Mobile/Tablet/Desktop Bottom Bar, Sticky Nav Logo, Categories, Recent & Trending
(function initAppShell() {
  const isNested = window.location.pathname.includes('/articles/') || window.location.pathname.includes('/category/');
  const base = isNested ? '../' : '';

  // Inject compact logo into sticky header nav when scrolling
  const navInner = document.querySelector('.nav-inner');
  if (navInner && !navInner.querySelector('.sticky-nav-logo')) {
    const logoLink = document.createElement('a');
    logoLink.className = 'sticky-nav-logo';
    logoLink.href = `${base}index.html`;
    logoLink.setAttribute('aria-label', 'Nepal Online Patrika Home');
    logoLink.innerHTML = `
      <span class="nop-logo">
        <span class="nop-tiles"><span>N</span><span>E</span><span>P</span><span>A</span><span>L</span></span>
        <span class="nop-online">ONLINE</span>
        <span class="nop-sep" aria-hidden="true">|</span>
        <span class="nop-patrika">पत्रिका</span>
      </span>`;
    navInner.prepend(logoLink);
    const syncSticky = () => {
      document.body.classList.toggle('is-scrolled', window.scrollY > 65);
      const footer = document.querySelector('.site-footer');
      const rails = document.querySelectorAll('.sticky-ad-rail');
      if (footer && rails.length) {
        const footerTop = footer.getBoundingClientRect().top;
        const railBottom = rails[0].getBoundingClientRect().bottom;
        const hideRails = railBottom + 12 > footerTop;
        rails.forEach((r) => r.classList.toggle('ad-hidden', hideRails));
      }
    };
    window.addEventListener('scroll', syncSticky, { passive: true });
    window.addEventListener('resize', syncSticky, { passive: true });
    syncSticky();
  }

  // Inject Mobile Hamburger Button before Home + 100%-height Slide-Out Drawer
  if (navInner && !document.getElementById('mobHamBtn')) {
    const hamBtn = document.createElement('button');
    hamBtn.type = 'button';
    hamBtn.id = 'mobHamBtn';
    hamBtn.className = 'mob-ham-btn';
    hamBtn.setAttribute('aria-label', 'Open navigation menu');
    hamBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
    const firstNavLink = navInner.querySelector('.nav-btn');
    if (firstNavLink) navInner.insertBefore(hamBtn, firstNavLink);
    else navInner.appendChild(hamBtn);

    const hamOverlay = document.createElement('div');
    hamOverlay.className = 'mob-ham-overlay';
    hamOverlay.innerHTML = `
      <aside class="mob-ham-drawer" role="dialog" aria-modal="true" aria-label="Mobile menu">
        <div class="mob-ham-head">
          <a href="${base}index.html" class="nop-logo" aria-label="Nepal Online Patrika Home">
            <span class="nop-tiles"><span>N</span><span>E</span><span>P</span><span>A</span><span>L</span></span>
            <span class="nop-online">ONLINE</span>
            <span class="nop-sep" aria-hidden="true">|</span>
            <span class="nop-patrika">पत्रिका</span>
          </a>
          <button type="button" id="mobHamClose" class="mob-ham-close" aria-label="Close menu">✕</button>
        </div>
        <nav class="mob-ham-links">
          <a href="${base}index.html">Home</a>
          ${HOME_CATEGORIES.map((c) => {
            const slug = c.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            return `<a href="${base}category/${slug}.html">${c}</a>`;
          }).join('')}
          <div class="mob-ham-sep"></div>
          <a href="${base}about.html">About Us</a>
          <a href="${base}editorial-team.html">Editorial Team</a>
          <a href="${base}contact.html">Contact Us</a>
        </nav>
      </aside>
    `;
    document.body.appendChild(hamOverlay);

    const closeHam = () => hamOverlay.classList.remove('open');
    hamBtn.onclick = () => hamOverlay.classList.add('open');
    document.getElementById('mobHamClose').onclick = closeHam;
    hamOverlay.onclick = (e) => { if (e.target === hamOverlay) closeHam(); };
  }

  // Inject Bottom App Bar with monochrome off-white icons (Home, Categories, Recent, Trending)
  const bar = document.createElement('nav');
  bar.className = 'mob-app-bar';
  bar.setAttribute('aria-label', 'App navigation');
  bar.innerHTML = `
    <a class="mob-tab${!isNested ? ' active' : ''}" href="${base}index.html">
      <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 10v10h14V10"/></svg></span>
      <span>Home</span>
    </a>
    <button class="mob-tab" id="mobCategoriesBtn" type="button">
      <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg></span>
      <span>Categories</span>
    </button>
    <button class="mob-tab" id="mobRecentBtn" type="button">
      <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg></span>
      <span>Recent</span>
    </button>
    <button class="mob-tab" id="mobTrendingBtn" type="button">
      <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg></span>
      <span>Trending</span>
    </button>
  `;
  document.body.appendChild(bar);

  const drawerBg = document.createElement('div');
  drawerBg.className = 'app-drawer-bg';
  drawerBg.innerHTML = `
    <div class="app-drawer" role="dialog" aria-modal="true">
      <div class="app-drawer-head">
        <strong id="appDrawerTitle" style="font-size:18px;">Categories</strong>
        <button id="appDrawerClose" type="button" style="background:transparent;border:none;font-size:20px;cursor:pointer;color:var(--text);">✕</button>
      </div>
      <div id="appDrawerBody"></div>
    </div>
  `;
  document.body.appendChild(drawerBg);

  const closeDrawer = () => drawerBg.classList.remove('open');
  drawerBg.onclick = (e) => { if (e.target === drawerBg) closeDrawer(); };
  document.getElementById('appDrawerClose').onclick = closeDrawer;

  const getPosts = async () => {
    if (allArticles.length) return allArticles;
    const data = await fetch(`${base}data/published.json`).then((r) => r.json());
    return data.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  };

  const renderDrawerPosts = (list) =>
    list
      .map(
        (a) => `
      <div class="saved-row" style="align-items:center;">
        <div style="display:flex;gap:10px;align-items:center;">
          <img src="${base}${a.image}" alt="" style="width:58px;height:42px;object-fit:cover;border-radius:4px;flex-shrink:0;" loading="lazy" />
          <div>
            <span class="cat-tag" style="margin-bottom:2px;">${a.category}</span><br/>
            <a href="${base}articles/${a.slug}.html">${a.title}</a>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">${a.publishedAt ? a.publishedAt.slice(0, 10) : ''}</div>
          </div>
        </div>
      </div>`
      )
      .join('');

  document.getElementById('mobCategoriesBtn').onclick = () => {
    document.getElementById('appDrawerTitle').textContent = 'Categories';
    document.getElementById('appDrawerBody').innerHTML = `
      <div class="app-drawer-grid">
        ${HOME_CATEGORIES.map((c) => {
          const slug = c.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          return `<a class="drawer-cat-link" href="${base}category/${slug}.html">${c}</a>`;
        }).join('')}
      </div>`;
    drawerBg.classList.add('open');
  };

  document.getElementById('mobRecentBtn').onclick = async () => {
    document.getElementById('appDrawerTitle').textContent = 'Recent Posts';
    document.getElementById('appDrawerBody').innerHTML = '<p style="color:var(--muted);">Loading recent posts...</p>';
    drawerBg.classList.add('open');
    const posts = await getPosts();
    document.getElementById('appDrawerBody').innerHTML = renderDrawerPosts(posts.slice(0, 20));
  };

  document.getElementById('mobTrendingBtn').onclick = async () => {
    document.getElementById('appDrawerTitle').textContent = 'Trending News';
    document.getElementById('appDrawerBody').innerHTML = '<p style="color:var(--muted);">Loading trending news...</p>';
    drawerBg.classList.add('open');
    const posts = await getPosts();
    // Pick top diverse trending stories across categories
    const seenCats = new Set();
    const trending = [];
    for (const p of posts) {
      if (!seenCats.has(p.category)) {
        seenCats.add(p.category);
        trending.push(p);
      }
      if (trending.length >= 11) break;
    }
    document.getElementById('appDrawerBody').innerHTML = renderDrawerPosts(trending);
  };
})();
