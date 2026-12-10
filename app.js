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
const toCatSlug = (cat) => String(cat || 'news').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const articleHref = (a) => `news/${toCatSlug(a.category)}/${a.slug}.html`;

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

const escHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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
      <a href="${articleHref(a)}">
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
        <a href="${articleHref(item)}">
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
            <a class="dual-lead" href="${articleHref(first)}">
              <img src="${first.image}" alt="${first.title}" loading="lazy" />
              <h3>${first.title}</h3>
              <p>${first.deck}</p>
            </a>
            ${rest
              .map(
                (r) => `
              <a class="dual-list-item" href="${articleHref(r)}">
                <h4>${r.title}</h4>
              </a>`
              )
              .join('')}
          </div>`;
      };

      const secPol = pol.length ? `
        <section class="section-block" aria-label="Politics">
          ${secHead('Politics')}
          <div class="layout-bbc-feature">
            <a class="bbc-lead" href="${articleHref(pol[0])}">
              <img src="${pol[0].image}" alt="${pol[0].title}" loading="lazy" />
              <h3>${pol[0].title}</h3>
              <p>${pol[0].deck}</p>
            </a>
            ${pol.length > 1 ? `<div class="bbc-side-list">
              ${pol.slice(1).map((p) => `
                <a class="bbc-side-row" href="${articleHref(p)}">
                  <h4>${p.title}</h4>
                  <img src="${p.image}" alt="${p.title}" loading="lazy" />
                </a>`).join('')}
            </div>` : ''}
          </div>
        </section>` : '';

      const secBus = bus.length ? `
        <section class="section-block" aria-label="Business">
          ${secHead('Business')}
          <div class="layout-nyt-columns">
            <div class="nyt-col">
              <a href="${articleHref(bus[0])}">
                <img src="${bus[0].image}" alt="${bus[0].title}" loading="lazy" />
                <h3>${bus[0].title}</h3>
                <p>${bus[0].deck}</p>
              </a>
            </div>
            ${bus[1] ? `<div class="nyt-col">
              <a href="${articleHref(bus[1])}">
                <img src="${bus[1].image}" alt="${bus[1].title}" loading="lazy" />
                <h3>${bus[1].title}</h3>
                <p>${bus[1].deck}</p>
              </a>
            </div>` : ''}
            ${bus.length > 2 ? `<div class="nyt-col">
              ${bus.slice(2, 4).map((b) => `
                <a class="nyt-brief" href="${articleHref(b)}">
                  <h4>${b.title}</h4>
                  <p>${b.deck}</p>
                </a>`).join('')}
            </div>` : ''}
          </div>
        </section>` : '';

      const secTech = tech.length ? `
        <section class="section-dark-band" aria-label="Technology">
          ${secHead('Technology')}
          <div class="story-grid">
            ${tech.map(cardHtml).join('')}
          </div>
        </section>` : '';

      const secSport = spt.length ? `
        <section class="section-block" aria-label="Sport">
          ${secHead('Sport')}
          <a class="layout-sport-hero" href="${articleHref(spt[0])}">
            <img src="${spt[0].image}" alt="${spt[0].title}" loading="lazy" />
            <div>
              <span class="cat-tag">${spt[0].subcategory || 'Sport'}</span>
              <h3>${spt[0].title}</h3>
              <p>${spt[0].deck}</p>
            </div>
          </a>
          ${spt.length > 1 ? `<div class="layout-3col">
            ${spt.slice(1).map(cardHtml).join('')}
          </div>` : ''}
        </section>` : '';

      const secHealthEdu = (hlt.length || edu.length) ? `
        <section class="layout-dual-pair" aria-label="Health and Education">
          ${dualCol('Health', hlt)}
          ${dualCol('Education', edu)}
        </section>` : '';

      const secSci = sci.length ? `
        <section class="section-block" aria-label="Science">
          ${secHead('Science')}
          <div class="story-grid">
            ${sci.map(cardHtml).join('')}
          </div>
        </section>` : '';

      const secWeather = wth.length ? `
        <section class="section-block" aria-label="Weather">
          ${secHead('Weather')}
          <div class="layout-compact-2x2">
            ${wth.map((w) => `
              <a class="compact-card" href="${articleHref(w)}">
                <img src="${w.image}" alt="${w.title}" loading="lazy" />
                <div>
                  <h3>${w.title}</h3>
                  <p>${w.deck}</p>
                </div>
              </a>`).join('')}
          </div>
        </section>` : '';

      const secEnt = ent.length ? `
        <section class="section-dark-band" aria-label="Entertainment">
          ${secHead('Entertainment')}
          <div class="story-grid">
            ${ent.map(cardHtml).join('')}
          </div>
        </section>` : '';

      const secOpnBlg = (opn.length || blg.length) ? `
        <section class="layout-dual-pair" aria-label="Opinion and Blogs">
          ${dualCol('Opinion', opn)}
          ${dualCol('Blogs', blg)}
        </section>` : '';

      homeSecEl.innerHTML = secPol + secBus + secTech + secSport + secHealthEdu + secSci + secWeather + secEnt + secOpnBlg;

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
  const basePath = window.location.pathname.includes('/news/') ? '../../' : (window.location.pathname.includes('/category/') || window.location.pathname.includes('/articles/')) ? '../' : '';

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
          <a class="live-search-item" href="${basePath}${articleHref(h)}">
            <img src="${basePath}${escHtml(h.image)}" alt="" loading="lazy" />
            <div>
              <div class="live-search-item-title">${escHtml(h.title)}</div>
              <div class="live-search-item-meta">${escHtml(h.category)} · ${h.publishedAt ? escHtml(h.publishedAt.slice(0, 10)) : ''}</div>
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
              category: catName,
              cover: cs.cover
            });
          } else if (catArticles.length) {
            const lead = catArticles[0];
            categoryCards.push({
              slug: lead.slug,
              title: lead.title,
              category: lead.category,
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
              <button type="button" class="story-tile" data-story-idx="${idx}" aria-label="Open ${escHtml(st.category)} stories">
                <img src="${escHtml(st.cover)}" alt="${escHtml(st.title)}" loading="lazy" decoding="async" />
                <span class="story-tile-badge">${escHtml(st.category)}</span>
                <span class="story-tile-title">${escHtml(st.title)}</span>
              </button>`;
            const adTile = showStoryAds && (idx + 1) % 3 === 0
              ? `<div class="story-tile story-ad-tile" aria-label="Advertisement">${storyAdHtml}</div>`
              : '';
            return tile + adTile;
          })
          .join('');

        storiesEl.style.display = 'block';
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

        // Native In-Page Story Modal Viewer (1 slide per article, no AMP / no 3-slide duplication)
        let storyModal = document.getElementById('nopStoryModal');
        if (!storyModal) {
          storyModal = document.createElement('div');
          storyModal.id = 'nopStoryModal';
          storyModal.className = 'story-modal-overlay';
          storyModal.setAttribute('role', 'dialog');
          storyModal.setAttribute('aria-modal', 'true');
          storyModal.innerHTML = `
            <div class="story-modal-stage">
              <button type="button" class="story-modal-nav prev" id="storyModalPrev" aria-label="Previous story">‹</button>
              <div class="story-modal-card">
                <div class="story-modal-bars" id="storyModalBars"></div>
                <div class="story-modal-top">
                  <span class="story-modal-cat" id="storyModalCat"></span>
                  <button type="button" class="story-modal-close" id="storyModalClose" aria-label="Close story">✕</button>
                </div>
                <img class="story-modal-img" id="storyModalImg" alt="" />
                <div class="story-modal-ad" id="storyModalAd" style="display:none;"></div>
                <div class="story-modal-body" id="storyModalBody">
                  <h3 id="storyModalTitle"></h3>
                  <p id="storyModalDeck"></p>
                  <a class="story-modal-link" id="storyModalLink" href="#">Read Full Story →</a>
                </div>
              </div>
              <button type="button" class="story-modal-nav next" id="storyModalNext" aria-label="Next story">›</button>
            </div>`;
          document.body.appendChild(storyModal);
        }

        // Flatten all category stories + insert Sponsored Ad slide after every 3 story slides
        const allStorySlides = [];
        const storyStartIndex = [];
        let storyCount = 0;
        allStories.forEach((st, idx) => {
          storyStartIndex[idx] = allStorySlides.length;
          const catArts = articles.filter((a) => a.category === st.category).slice(0, 6);
          const items = catArts.length
            ? catArts.map((a) => ({
                category: a.category,
                title: a.title,
                text: a.deck || '',
                image: a.image,
                url: articleHref(a)
              }))
            : [{ category: st.category, title: st.title, text: '', image: st.cover, url: `news/${toCatSlug(st.category)}/${st.slug}.html` }];
          items.forEach((item) => {
            allStorySlides.push(item);
            storyCount++;
            if (showStoryAds && storyCount % 3 === 0) {
              allStorySlides.push({ isAd: true, category: 'Sponsored', adHtml: storyAdHtml });
            }
          });
        });

        let activeSlides = allStorySlides;
        let activeIdx = 0;
        const renderSlide = () => {
          const sl = activeSlides[activeIdx];
          if (!sl) return;
          document.getElementById('storyModalBars').innerHTML = activeSlides
            .map((_, i) => `<span class="${i === activeIdx ? 'active' : i < activeIdx ? 'done' : ''}"></span>`)
            .join('');
          document.getElementById('storyModalCat').textContent = sl.category;
          const imgEl = document.getElementById('storyModalImg');
          const adEl = document.getElementById('storyModalAd');
          const bodyEl = document.getElementById('storyModalBody');
          if (sl.isAd) {
            imgEl.style.display = 'none';
            bodyEl.style.display = 'none';
            adEl.style.display = 'flex';
            adEl.innerHTML = sl.adHtml;
          } else {
            adEl.style.display = 'none';
            imgEl.style.display = 'block';
            bodyEl.style.display = 'block';
            imgEl.src = sl.image;
            imgEl.alt = sl.title;
            document.getElementById('storyModalTitle').textContent = sl.title;
            document.getElementById('storyModalDeck').textContent = sl.text;
            const linkEl = document.getElementById('storyModalLink');
            linkEl.href = sl.url;
            linkEl.style.display = sl.url ? 'inline-block' : 'none';
          }
          document.getElementById('storyModalPrev').style.visibility = activeIdx > 0 ? 'visible' : 'hidden';
          document.getElementById('storyModalNext').style.visibility = activeIdx < activeSlides.length - 1 ? 'visible' : 'hidden';
        };
        const closeStoryModal = () => { storyModal.classList.remove('open'); };
        document.getElementById('storyModalClose').onclick = closeStoryModal;
        storyModal.onclick = (e) => { if (e.target === storyModal) closeStoryModal(); };
        document.getElementById('storyModalPrev').onclick = () => { if (activeIdx > 0) { activeIdx--; renderSlide(); } };
        document.getElementById('storyModalNext').onclick = () => { if (activeIdx < activeSlides.length - 1) { activeIdx++; renderSlide(); } };
        document.addEventListener('keydown', (e) => {
          if (!storyModal.classList.contains('open')) return;
          if (e.key === 'Escape') closeStoryModal();
          if (e.key === 'ArrowLeft' && activeIdx > 0) { activeIdx--; renderSlide(); }
          if (e.key === 'ArrowRight' && activeIdx < activeSlides.length - 1) { activeIdx++; renderSlide(); }
        });

        storiesEl.querySelectorAll('.story-tile[data-story-idx]').forEach((btn) => {
          btn.onclick = () => {
            const idx = Number(btn.dataset.storyIdx);
            if (isNaN(idx) || !allStorySlides.length) return;
            activeSlides = allStorySlides;
            activeIdx = storyStartIndex[idx] || 0;
            renderSlide();
            storyModal.classList.add('open');
          };
        });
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
  const base = window.location.pathname.includes('/news/') ? '../../' : (window.location.pathname.includes('/category/') || window.location.pathname.includes('/articles/')) ? '../' : '';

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
    <a class="mob-tab${!base ? ' active' : ''}" href="${base}index.html">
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
          <img src="${base}${escHtml(a.image)}" alt="" style="width:58px;height:42px;object-fit:cover;border-radius:4px;flex-shrink:0;" loading="lazy" />
          <div>
            <span class="cat-tag" style="margin-bottom:2px;">${escHtml(a.category)}</span><br/>
            <a href="${base}${articleHref(a)}">${escHtml(a.title)}</a>
            <div style="font-size:11px;color:var(--muted);margin-top:2px;">${a.publishedAt ? escHtml(a.publishedAt.slice(0, 10)) : ''}</div>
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

  // Compulsory Cookie & Privacy Consent Popup
  const COOKIE_KEY = 'nop_cookie_consent_v1';
  const readConsent = () => {
    try {
      const raw = localStorage.getItem(COOKIE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };
  const saveConsent = (prefs) => {
    const payload = {
      essential: true,
      analytics: !!prefs.analytics,
      ads: !!prefs.ads,
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(COOKIE_KEY, JSON.stringify(payload));
    } catch {}
    window.NOP_COOKIE_CONSENT = payload;
    window.dispatchEvent(new CustomEvent('nop:cookie-consent', { detail: payload }));
    banner.classList.remove('open');
  };

  const banner = document.createElement('section');
  banner.className = 'nop-cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-modal', 'false');
  banner.setAttribute('aria-label', 'Cookie and Privacy Preferences');
  banner.innerHTML = `
    <div class="nop-cookie-head">
      <h3 class="nop-cookie-title">We Value Your Privacy</h3>
    </div>
    <p class="nop-cookie-text">
      Nepal Online Patrika uses essential cookies to keep the site working, plus optional analytics and advertising cookies to improve our journalism. Read our
      <a href="${base}privacy-policy.html">Privacy Policy</a> &amp; <a href="${base}terms.html">Terms</a>.
    </p>
    <div class="nop-cookie-prefs" id="nopCookiePrefs">
      <label class="nop-cookie-opt">
        <div><strong>Essential Cookies</strong><span>Required for site navigation, saved stories, and security.</span></div>
        <input type="checkbox" checked disabled />
      </label>
      <label class="nop-cookie-opt">
        <div><strong>Analytics &amp; Performance</strong><span>Helps us understand which stories readers value most.</span></div>
        <input type="checkbox" id="nopCkAnalytics" checked />
      </label>
      <label class="nop-cookie-opt">
        <div><strong>Advertising &amp; Personalization</strong><span>Supports independent journalism with relevant ads.</span></div>
        <input type="checkbox" id="nopCkAds" checked />
      </label>
    </div>
    <div class="nop-cookie-actions">
      <button type="button" class="nop-cookie-btn primary" id="nopCkAcceptAll">Accept All</button>
      <button type="button" class="nop-cookie-btn" id="nopCkEssential">Essential Only</button>
      <button type="button" class="nop-cookie-btn" id="nopCkSavePrefs" style="display:none;">Save Preferences</button>
      <button type="button" class="nop-cookie-btn link" id="nopCkManage">Manage Preferences</button>
    </div>`;
  document.body.appendChild(banner);

  const prefsBox = document.getElementById('nopCookiePrefs');
  const savePrefsBtn = document.getElementById('nopCkSavePrefs');
  const manageBtn = document.getElementById('nopCkManage');

  const openCookieSettings = () => {
    const existing = readConsent();
    if (existing) {
      document.getElementById('nopCkAnalytics').checked = !!existing.analytics;
      document.getElementById('nopCkAds').checked = !!existing.ads;
    }
    banner.classList.add('open');
  };
  window.openCookieSettings = openCookieSettings;

  manageBtn.onclick = () => {
    const open = prefsBox.classList.toggle('open');
    savePrefsBtn.style.display = open ? 'inline-block' : 'none';
    manageBtn.textContent = open ? 'Hide Preferences' : 'Manage Preferences';
  };
  document.getElementById('nopCkAcceptAll').onclick = () => saveConsent({ analytics: true, ads: true });
  document.getElementById('nopCkEssential').onclick = () => saveConsent({ analytics: false, ads: false });
  savePrefsBtn.onclick = () =>
    saveConsent({
      analytics: document.getElementById('nopCkAnalytics').checked,
      ads: document.getElementById('nopCkAds').checked
    });

  // Add "Cookie Settings" & "Breaking News Alerts" buttons in footer
  const footerLinks = document.querySelector('.footer-inline-links');
  if (footerLinks && !footerLinks.querySelector('.footer-cookie-btn')) {
    const ckBtn = document.createElement('button');
    ckBtn.type = 'button';
    ckBtn.className = 'footer-cookie-btn';
    ckBtn.textContent = 'Cookie Settings';
    ckBtn.onclick = openCookieSettings;
    footerLinks.appendChild(ckBtn);

    const pushBtn = document.createElement('button');
    pushBtn.type = 'button';
    pushBtn.className = 'footer-cookie-btn footer-alerts-btn';
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const isGranted = typeof Notification !== 'undefined' && Notification.permission === 'granted' && localStorage.getItem('nop_push_enabled') === '1';
    pushBtn.textContent = isGranted ? '🔔 Alerts Active' : '🔔 Breaking News Alerts';
    pushBtn.onclick = async () => {
      if (isIos && !isStandalone && typeof Notification === 'undefined') {
        alert('On iPhone: tap Share (↑) → "Add to Home Screen", then open Nepal Online Patrika from your Home Screen to enable Breaking News Alerts.');
        return;
      }
      pushBtn.disabled = true;
      pushBtn.textContent = 'Enabling...';
      try {
        const res = await window.nopSubscribePush();
        if (res && res.ok) {
          localStorage.setItem('nop_push_enabled', '1');
          pushBtn.textContent = '🔔 Alerts Active';
        } else {
          pushBtn.textContent = res && res.reason === 'denied' ? '🔕 Alerts Blocked' : '🔔 Breaking News Alerts';
        }
      } catch {
        pushBtn.textContent = '🔔 Breaking News Alerts';
      } finally {
        pushBtn.disabled = false;
      }
    };
    footerLinks.appendChild(pushBtn);
  }

  const savedConsent = readConsent();
  if (savedConsent) {
    window.NOP_COOKIE_CONSENT = savedConsent;
  } else {
    banner.classList.add('open');
  }
})();

// Firebase Cloud Messaging (FCM) Web Push Helper for nop.com.np
window.NOP_FCM_VAPID_KEY = 'BDpTxj3QWRIJ-v8VEA93qx-NQvX0XCoZ00s4-_cleca5fqdKpyLSXfWYxYzae59n8MgLflZzq3TOk-mLyI2jKpA';
window.nopSubscribePush = async function nopSubscribePush(vapidKey) {
  const key = vapidKey || window.NOP_FCM_VAPID_KEY || '';
  if (!key) return { ok: false, reason: 'missing_vapid_key' };
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    return { ok: false, reason: 'unsupported' };
  }
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return { ok: false, reason: 'denied' };
  await navigator.serviceWorker.register('/firebase-messaging-sw.js');
  const reg = await navigator.serviceWorker.ready;
  const [{ initializeApp }, { getMessaging, getToken }, { getFirestore, doc, setDoc, serverTimestamp }] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/11.4.0/firebase-messaging.js'),
    import('https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js')
  ]);
  const fbApp = initializeApp({
    apiKey: 'AIzaSyCM6Kq5o5-PX75R0Eo5jCZU21YtvDhxlmo',
    authDomain: 'nop-newsroom.firebaseapp.com',
    projectId: 'nop-newsroom',
    storageBucket: 'nop-newsroom.firebasestorage.app',
    messagingSenderId: '1067153092460',
    appId: '1:1067153092460:web:40ca47e95e101c6d390d49'
  }, 'nop-push');
  const messaging = getMessaging(fbApp);
  const token = await getToken(messaging, { vapidKey: key, serviceWorkerRegistration: reg });
  if (!token) return { ok: false, reason: 'no_token' };
  const db = getFirestore(fbApp, 'nop-db');
  const docId = token.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  await setDoc(doc(db, 'fcm_tokens', docId), {
    token,
    topics: ['breaking'],
    updatedAt: serverTimestamp()
  });
  return { ok: true, token };
};

// Gentle Breaking News Alerts prompt for new visitors on nop.com.np
(function initPushPrompt() {
  if (typeof Notification === 'undefined' || !('serviceWorker' in navigator)) return;
  if (Notification.permission === 'granted' && localStorage.getItem('nop_push_enabled') !== '1') {
    window.nopSubscribePush().then((r) => {
      if (r && r.ok) {
        localStorage.setItem('nop_push_enabled', '1');
        const fb = document.querySelector('.footer-alerts-btn');
        if (fb) fb.textContent = '🔔 Alerts Active';
      }
    }).catch((e) => console.error('[NOP Push]', e));
    return;
  }
  if (Notification.permission !== 'default') return;
  const dismissedAt = Number(localStorage.getItem('nop_push_prompt_dismissed') || '0');
  if (dismissedAt && Date.now() - dismissedAt < 7 * 24 * 60 * 60 * 1000) return;

  const box = document.createElement('aside');
  box.className = 'nop-push-prompt';
  box.setAttribute('aria-label', 'Breaking News Alerts');
  box.innerHTML = `
    <div class="nop-push-prompt-title">🔔 Breaking News Alerts</div>
    <div class="nop-push-prompt-desc">Get instant Nepal Online Patrika updates for major breaking news.</div>
    <div class="nop-push-prompt-actions">
      <button type="button" class="nop-push-btn-later">Not Now</button>
      <button type="button" class="nop-push-btn-allow">Allow Alerts</button>
    </div>
  `;
  document.body.appendChild(box);

  const allowBtn = box.querySelector('.nop-push-btn-allow');
  const laterBtn = box.querySelector('.nop-push-btn-later');
  laterBtn.onclick = () => {
    localStorage.setItem('nop_push_prompt_dismissed', String(Date.now()));
    box.classList.remove('open');
  };
  allowBtn.onclick = async () => {
    allowBtn.disabled = true;
    allowBtn.textContent = 'Enabling...';
    try {
      const res = await window.nopSubscribePush();
      if (res && res.ok) {
        localStorage.setItem('nop_push_enabled', '1');
        const footerBtn = document.querySelector('.footer-alerts-btn');
        if (footerBtn) footerBtn.textContent = '🔔 Alerts Active';
      } else {
        localStorage.setItem('nop_push_prompt_dismissed', String(Date.now()));
      }
    } catch (err) {
      console.error('[NOP Push]', err);
    }
    box.classList.remove('open');
  };

  setTimeout(() => {
    if (Notification.permission === 'default') box.classList.add('open');
  }, 4000);
})();
