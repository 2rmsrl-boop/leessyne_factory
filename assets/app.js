/* ============================================================
   LEESSY HUB — app.js
   · account mode : data/<account>.json 하나를 읽어 프로필 링크 페이지 렌더
   · hub mode     : data/accounts.json 순서대로 모든 계정 카드 렌더
   · 검색(통합) · 카테고리 필터 · 추천 검색어 · URL 쿼리(?q=, ?cat=) 직행
   · 최신 publishedAt 자동 NEW 배지 + 최신순 정렬
   · 공개 규칙: items[].status === "published" 인 항목만 공개 보드/검색/최신 목록에 노출
     (sample · ready 항목은 data/*.json에 남아 있지만 렌더링 단계에서 제외)
   ============================================================ */
(function () {
  'use strict';

  var body = document.body;
  var mode = body.dataset.mode || 'account';
  var base = body.dataset.base || './';
  var root = document.getElementById('app');

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[\s\u00b7.\-_/+|,·:;()\[\]]+/g, '');
  }
  function fetchJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' · ' + r.status);
      return r.json();
    });
  }
  function safeId(v) { return /^[a-z0-9_-]+$/i.test(String(v || '')) ? String(v) : null; }

  var SERIF = "'Noto Serif KR','Nanum Myeongjo',Georgia,serif";
  var SANS = "'Pretendard',-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR',sans-serif";

  /* ---------- 계정별 폰트 CDN (v2) ----------
     · 각 계정 HTML <head>에도 같은 <link>가 있다(빠른 로드).
     · account.html?a=<id> 처럼 동적 진입할 때는 여기서 주입한다.
     · Gmarket Sans(@cart)는 styles.css @font-face, Pretendard는 자체 호스팅. */
  var ACCOUNT_FONTS = {
    leessyne: ['https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap'],
    zipsooni: ['https://cdn.jsdelivr.net/gh/fonts-archive/MaruBuri/subsets/MaruBuri-dynamic-subset.css'],
    zipbab: ['https://fonts.googleapis.com/css2?family=Hahmlet:wght@500;600;700&display=swap'],
    oneroom: ['https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/variable/woff2/SUIT-Variable.css'],
    visizca: ['https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&display=swap'],
    cart: []
  };
  function ensureFonts(id) {
    (ACCOUNT_FONTS[id] || []).forEach(function (href) {
      var links = document.querySelectorAll('link[rel="stylesheet"]');
      for (var i = 0; i < links.length; i++) { if (links[i].href === href) return; }
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = href;
      document.head.appendChild(l);
    });
  }

  /* ---------- inline icons (stroke 1.4) ---------- */
  var ICONS = {
    droplet: '<path d="M12 3.5c3.2 4 6 6.6 6 10a6 6 0 0 1-12 0c0-3.4 2.8-6 6-10Z"/>',
    shirt: '<path d="M9 4.5 12 6l3-1.5 4.5 3-2 3-1.5-.8V19.5h-8V9.7L6.5 10.5l-2-3L9 4.5Z"/>',
    bath: '<path d="M5 11h14v3.5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V11Z"/><path d="M8 11V6.5a2 2 0 0 1 4 0"/><path d="M12 3.2v1.4"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.5 4.5 12 6l2.5-1.5M9.5 19.5 12 18l2.5 1.5"/>',
    lamp: '<path d="M12 4a6 6 0 0 1 6 6H6a6 6 0 0 1 6-6Z"/><path d="M12 10v8M9 20.5h6"/>',
    box: '<path d="M4.5 8.5 12 4.5l7.5 4v7L12 19.5l-7.5-4v-7Z"/><path d="M4.5 8.5 12 12.5l7.5-4M12 12.5v7"/>',
    sparkle: '<path d="M12 3.5c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7Z"/><path d="M18.5 16.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5Z"/>',
    grid: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.5h16M4 14.5h16M9.5 4v16M14.5 4v16"/>',
    doc: '<path d="M6.5 3.5h7l4 4v13h-11v-17Z"/><path d="M13.5 3.5v4h4M9 12h6M9 15.5h6"/>',
    tag: '<path d="M4 4h8l8 8-8 8-8-8V4Z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
    plate: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.2"/>',
    bag: '<path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    door: '<rect x="6" y="3.5" width="12" height="17" rx="1"/><circle cx="15" cy="12" r="1"/><path d="M4 20.5h16"/>',
    cup: '<path d="M5 6h11v10a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V6Z"/><path d="M16 9h1.8a2.7 2.7 0 0 1 0 5.4H16"/>',
    hair: '<path d="M5 7c3-2.5 5 2.5 8 0s5-2.5 6 0"/><path d="M5 12c3-2.5 5 2.5 8 0s5-2.5 6 0"/><path d="M5 17c3-2.5 5 2.5 8 0s5-2.5 6 0"/>',
    cart: '<circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/><path d="M3.5 5h2.2l2 10.5h9.6l1.7-7.5H6.3"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.2 4.2"/>',
    close: '<path d="M5 5l14 14M19 5 4.9 19"/>',
    check: '<path d="m5 12.6 4.3 4.3L19 7.2"/>',
    list: '<path d="M9 6.5h10.5M9 12h10.5M9 17.5h10.5"/><circle cx="4.7" cy="6.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="4.7" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="4.7" cy="17.5" r="1.1" fill="currentColor" stroke="none"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11.2v5.2"/><circle cx="12" cy="7.9" r="1" fill="currentColor" stroke="none"/>',
    download: '<path d="M12 4v10.5"/><path d="m7.8 10.7 4.2 4.2 4.2-4.2"/><path d="M5 19.5h14"/>',
    external: '<path d="M8.5 15.5 15.5 8.5"/><path d="M9.5 8.5h6v6"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    heart: '<path d="M12 20s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.7-7 10-7 10Z"/>',
    layers: '<path d="m12 4 8 4-8 4-8-4 8-4Z"/><path d="m4 12 8 4 8-4"/><path d="m4 16 8 4 8-4"/>'
  };
  function icon(name, cls) {
    var p = ICONS[name] || ICONS.sparkle;
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  /* ---------- theme ---------- */
  function applyTheme(t, onRoot) {
    t = t || {};
    var el = onRoot || document.documentElement;
    var map = {
      bg: '--bg', surface: '--surface', ink: '--ink', muted: '--muted', line: '--line',
      accent: '--accent', accentSoft: '--accent-soft', onAccent: '--on-accent',
      cta: '--cta', onCta: '--on-cta'
    };
    Object.keys(map).forEach(function (k) {
      if (t[k]) el.style.setProperty(map[k], t[k]);
    });
    el.style.setProperty('--font-display', t.display === 'sans' ? SANS : SERIF);
    el.style.setProperty('--font-body', SANS);
  }

  /* ---------- data prep ---------- */
  // 공개 규칙: status가 정확히 "published"인 항목만 노출. (필드 누락·sample·ready는 비노출)
  function isPublicItem(it) { return !!it && it.status === 'published'; }

  function prep(data) {
    var all = (data.items || []);
    var items = [];
    var hidden = 0;
    all.forEach(function (it, i) {
      if (!isPublicItem(it)) { hidden++; return; }
      var copy = {};
      Object.keys(it).forEach(function (k) { copy[k] = it[k]; });
      copy._i = i;
      copy._date = it.publishedAt || it.updatedAt || '';
      items.push(copy);
    });

    // 카테고리 칩은 공개 항목이 하나 이상 있는 카테고리만
    var used = {};
    items.forEach(function (it) { used[it.category] = true; });
    var cats = (data.categories || []).filter(function (c) { return !!used[c.id]; });
    var catMap = {};
    cats.forEach(function (c) { catMap[c.id] = c; });

    items.forEach(function (copy) {
      copy._cat = catMap[copy.category] || { id: copy.category || '', label: copy.category || '', icon: 'sparkle' };
      copy._hay = norm([
        copy.ep, copy.seriesNo, copy.title, copy.summary, copy.productName, copy.kind,
        copy._cat.label, copy._cat.id, (copy.keywords || []).join(' '),
        (copy.tags || []).join(' '), copy.searchExtra
      ].join(' '));
    });

    // 최신순 (publishedAt desc, 동률이면 원본 순서)
    items.sort(function (a, b) {
      if (a._date !== b._date) return String(b._date).localeCompare(String(a._date));
      return a._i - b._i;
    });
    var latest = items.length ? items[0]._date : '';
    items.forEach(function (it) { it._new = !!latest && it._date === latest; });
    return { cats: cats, catMap: catMap, items: items, latest: latest, hidden: hidden };
  }

  function matchesQuery(it, q) {
    if (!q) return true;
    var tokens = String(q).trim().split(/\s+/).map(norm).filter(Boolean);
    if (!tokens.length) return true;
    for (var i = 0; i < tokens.length; i++) {
      if (it._hay.indexOf(tokens[i]) === -1) return false;
    }
    return true;
  }

  function folioOf(it, idx) {
    var m = String(it.ep || '').match(/(\d{1,3})/);
    if (m) return ('0' + m[1]).slice(-2);
    return ('0' + (idx + 1)).slice(-2);
  }

  /* ============================================================
     ACCOUNT PAGE
     ============================================================ */
  function initAccount() {
    var params = new URLSearchParams(location.search);
    var id = safeId(body.dataset.account || params.get('a'));
    if (!id) return fatal('계정을 찾을 수 없어요', '주소의 계정 이름을 확인해 주세요.');

    // account.html?a=<id> 처럼 쿼리로 들어온 경우에도 계정별 타이포그래피(body[data-account])가 걸리도록
    if (body.dataset.account !== id) body.dataset.account = id;
    ensureFonts(id);
    fetchJSON(base + 'data/' + id + '.json').then(function (data) {
      var P = prep(data);
      applyTheme(data.theme);
      var serif = !(data.theme && data.theme.display === 'sans');
      document.title = data.name + ' · ' + data.handle;

      var state = {
        q: params.get('q') || '',
        cat: resolveCat(params.get('cat'), P)
      };

      buildShell(data, P, serif);
      if (P.items.length) wire(data, P, state, serif);
    }).catch(function (err) {
      fatal('데이터를 불러오지 못했어요', 'data/' + id + '.json 파일을 확인해 주세요. (' + err.message + ')');
    });
  }

  function resolveCat(raw, P) {
    if (!raw) return '';
    var n = norm(raw);
    if (!n || n === 'all' || n === '전체') return '';
    for (var i = 0; i < P.cats.length; i++) {
      var c = P.cats[i];
      if (norm(c.id) === n || norm(c.label) === n) return c.id;
    }
    for (var j = 0; j < P.cats.length; j++) {
      var c2 = P.cats[j];
      if (norm(c2.label).indexOf(n) !== -1 || n.indexOf(norm(c2.label)) !== -1) return c2.id;
    }
    return '';
  }

  function buildShell(data, P, serif) {
    var total = P.items.length;
    var quick = total ? (data.quickSearches || []).slice(0, 4) : [];
    var updated = total ? (P.latest || data.updatedAt || '') : '';
    var html = '';

    if (data.affiliateEnabled) {
      html += '<div class="notice" role="note">' +
        '<span>이 페이지의 일부 링크는 쿠팡 파트너스 활동의 일환으로,</span><br>' +
        '<span>이에 따른 일정액의 수수료를 제공받습니다.</span></div>';
    }

    html += '<main class="page">';

    html += '<nav class="topbar" aria-label="허브">' +
      '<span class="topbar__brand">Leessy Hub</span>' +
      '<a class="topbar__link" href="' + esc(base + 'index.html') + '">전체 허브</a>' +
      '</nav>';

    html += '<header class="hero">' +
      '<p class="hero__kicker">' + esc(data.kicker || ('@' + data.id)) + '</p>' +
      '<h1 class="hero__name">' + esc(data.name) + '</h1>' +
      '<p class="hero__handle">' + esc(data.handle) + '</p>' +
      (data.tagline ? '<p class="hero__tagline">' + esc(data.tagline) + '</p>' : '') +
      (data.moodBadges && data.moodBadges.length
        ? '<ul class="badges">' + data.moodBadges.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>'
        : '') +
      '<div class="hero__rule"></div>' +
      '<p class="hero__meta"><span>Collection <b>' + total + '</b></span><span>Updated <b>' + esc(fmtDate(updated)) + '</b></span></p>' +
      '</header>';

    if (data.affiliateEnabled === false && data.archiveModeNote) {
      html += '<div class="note"><i class="note__dot"></i><span>' + esc(data.archiveModeNote) + '</span></div>';
    } else if (data.disclosureNote) {
      html += '<div class="note"><i class="note__dot"></i><span>' + esc(data.disclosureNote) + '</span></div>';
    }

    if (total) {
      html += '<section class="search" aria-label="검색과 필터">' +
        '<label class="search__box">' +
          icon('search', 'search__icon') +
          '<input id="q" class="search__input" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" ' +
            'placeholder="번호·키워드·제품명으로 찾기" aria-label="번호, 키워드, 제목, 제품명, 카테고리, 태그 검색">' +
          '<button type="button" id="clear" class="search__clear" aria-label="검색어 지우기" hidden>' + icon('close') + '</button>' +
        '</label>' +
        '<div class="search__meta">' +
          '<span class="search__count" id="count" aria-live="polite"></span>' +
          '<span class="search__hint">EP.02 · 키워드 · 제품명</span>' +
        '</div>' +
        (quick.length
          ? '<div class="quick" aria-label="추천 검색어"><span class="quick__label">추천 검색</span>' +
              quick.map(function (t) { return '<button type="button" class="quick__chip" data-quick="' + esc(t) + '" aria-pressed="false">' + esc(t) + '</button>'; }).join('') +
            '</div>'
          : '') +
        '<div class="chips" id="chips" role="group" aria-label="카테고리 필터"></div>' +
        '</section>';

      html += '<section class="list" id="list" aria-live="polite"></section>';
    } else {
      html += '<section class="list" aria-live="polite"><div class="empty">' +
        '<div class="empty__mark">' + icon('sparkle') + '</div>' +
        '<h2>아직 공개된 기록이 없어요</h2>' +
        '<p>곧 첫 기록으로 찾아올게요. 다른 계정은 전체 허브에서 볼 수 있어요.</p>' +
        '<a class="cta" href="' + esc(base + 'index.html') + '">전체 허브로 <span>→</span></a>' +
        '</div></section>';
    }

    html += '<footer class="foot">' +
      '<span class="foot__brand">Leessy Hub</span>' +
      '<small>0원 정적 프로필 링크 · 데이터는 data/' + esc(data.id) + '.json 한 곳에서 관리합니다.</small>' +
      '<a href="' + esc(base + 'index.html') + '">전체 계정 허브 보기</a>' +
      '</footer>';

    html += '</main><div id="sheet-root"></div>';

    root.innerHTML = html;

    if (!total) return;

    // category chips
    var chips = document.getElementById('chips');
    var chipHtml = '<button type="button" class="chip" data-cat="" aria-pressed="false">전체 <small>' + total + '</small></button>';
    P.cats.forEach(function (c) {
      var n = P.items.filter(function (it) { return it.category === c.id; }).length;
      chipHtml += '<button type="button" class="chip" data-cat="' + esc(c.id) + '" aria-pressed="false">' + esc(c.label) + ' <small>' + n + '</small></button>';
    });
    chips.innerHTML = chipHtml;
  }

  function wire(data, P, state, serif) {
    var qEl = document.getElementById('q');
    var clearEl = document.getElementById('clear');
    var listEl = document.getElementById('list');
    var countEl = document.getElementById('count');
    var chipsEl = document.getElementById('chips');
    var quickEls = Array.prototype.slice.call(document.querySelectorAll('[data-quick]'));

    qEl.value = state.q || '';

    function filtered() {
      return P.items.filter(function (it) {
        if (state.cat && it.category !== state.cat) return false;
        return matchesQuery(it, state.q);
      });
    }

    function syncURL() {
      try {
        var u = new URL(location.href);
        if (state.q) u.searchParams.set('q', state.q); else u.searchParams.delete('q');
        if (state.cat) u.searchParams.set('cat', (P.catMap[state.cat] || {}).label || state.cat); else u.searchParams.delete('cat');
        history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
      } catch (e) { /* file:// 등 제한 환경 무시 */ }
    }

    function render() {
      var list = filtered();
      var total = P.items.length;
      var q = state.q.trim();
      var filtering = !!q || !!state.cat;

      // count
      if (filtering) {
        countEl.innerHTML = '전체 ' + total + '개 중 <b>' + list.length + '</b>개';
      } else {
        countEl.innerHTML = '<b>' + total + '</b>개 컬렉션';
      }
      clearEl.hidden = !state.q;
      qEl.setAttribute('aria-label', '검색');

      // chips
      Array.prototype.forEach.call(chipsEl.querySelectorAll('.chip'), function (c) {
        c.setAttribute('aria-pressed', String((c.dataset.cat || '') === state.cat));
      });
      quickEls.forEach(function (b) {
        b.setAttribute('aria-pressed', String(norm(b.dataset.quick) === norm(q) && !!q));
      });

      // list
      if (!list.length) {
        listEl.innerHTML = '<div class="empty">' +
          '<div class="empty__mark">' + icon('search') + '</div>' +
          '<h2>검색 결과가 없어요</h2>' +
          '<p>다른 키워드로 찾아보거나 검색어를 지워 보세요.</p>' +
          '<button type="button" class="cta" id="reset">검색어 지우기 <span>→</span></button>' +
          '</div>';
        var r = document.getElementById('reset');
        if (r) r.addEventListener('click', resetAll);
      } else {
        listEl.innerHTML = list.map(function (it, i) { return cardHTML(it, i, serif); }).join('');
      }

      syncURL();
    }

    function cardHTML(it, idx) {
      var c = it._cat;
      var cover;
      if (it.image) {
        cover = '<div class="cover cover--img"><img src="' + esc(base + it.image) + '" alt="' + esc(it.title) + '" loading="lazy"></div>';
      } else {
        var word = it.coverWord || (it.keywords && it.keywords[0]) || c.label;
        var compact = String(word).length > 6 ? ' cover__word--compact' : '';
        cover = '<div class="cover cover--type">' +
          '<span class="cover__folio">' + esc(folioOf(it, idx)) + '</span>' +
          '<div class="cover__eyebrow"><span>' + esc(c.en || c.label) + '</span><em>' + esc(it.ep || '') + '</em></div>' +
          '<div class="cover__motif">' +
            '<span class="cover__icon">' + icon(c.icon || 'sparkle') + '</span>' +
            '<span class="cover__word' + compact + '">' + esc(word) + '</span>' +
          '</div>' +
        '</div>';
      }

      var meta = '<div class="card__meta">' +
        (it._new ? '<span class="new">NEW</span>' : '') +
        (it.ep ? '<span class="ep">' + esc(it.ep) + '</span>' : '') +
        (it.kind ? '<span class="card__kind">' + esc(it.kind) + '</span>' : '') +
        '</div>';

      var cta = it.url
        ? '<a class="btn btn--primary btn--block card__cta" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer' + (it.affiliate ? ' sponsored nofollow' : '') + '"><span class="btn__label">' + esc(it.ctaLabel || '게시물 보기') + '</span>' + icon(isPdfUrl(it.url) ? 'download' : 'external', 'btn__ico') + '</a>'
        : '<button type="button" class="btn btn--primary btn--block card__cta" data-open="' + esc(it.id) + '"><span class="btn__label">' + esc(it.ctaLabel || '자세히 보기') + '</span>' + icon('arrowRight', 'btn__ico') + '</button>';

      var flags = (it.badges && it.badges.length)
        ? '<ul class="card__flags" aria-label="핵심 정보">' + it.badges.slice(0, 3).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>'
        : '';

      // 외부 링크가 있는 카드도 상세 내용을 볼 수 있게 '자세히 보기' 진입점을 함께 둔다.
      var more = it.url
        ? '<button type="button" class="card__more" data-open="' + esc(it.id) + '">자세히 보기' + icon('arrowRight') + '</button>'
        : '';

      return '<article class="card" data-id="' + esc(it.id) + '">' +
        cover +
        '<div class="card__body">' +
          meta +
          '<h3 class="card__title' + (serif ? '' : ' card__title--sans') + '">' + esc(it.title) + '</h3>' +
          (it.summary ? '<p class="card__summary">' + esc(it.summary) + '</p>' : '') +
          (it.productName ? '<p class="card__product"><span>제품</span>' + esc(it.productName) + '</p>' : '') +
          flags +
          '<div class="card__foot">' +
            '<div class="card__footrow">' +
              '<span class="state"><i class="state__dot"></i>' + esc(it.stateLabel || '예시 / 링크 연결 전') + '</span>' +
              more +
            '</div>' +
            cta +
          '</div>' +
        '</div>' +
      '</article>';
    }

    function resetAll() {
      state.q = ''; state.cat = '';
      qEl.value = '';
      render();
    }

    /* events */
    qEl.addEventListener('input', function () { state.q = qEl.value; render(); });
    clearEl.addEventListener('click', function () { state.q = ''; qEl.value = ''; qEl.focus(); render(); });
    chipsEl.addEventListener('click', function (e) {
      var c = e.target.closest('.chip');
      if (!c) return;
      state.cat = c.dataset.cat || '';
      render();
    });
    quickEls.forEach(function (b) {
      b.addEventListener('click', function () {
        var term = b.dataset.quick || '';
        if (norm(state.q) === norm(term) && state.q) { state.q = ''; }
        else { state.q = term; }
        state.cat = '';
        qEl.value = state.q;
        render();
      });
    });
    function doMore(term) {
      state.cat = '';
      state.q = term || '';
      qEl.value = state.q;
      render();
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (err) { window.scrollTo(0, 0); }
    }
    listEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-open]');
      if (!btn) return;
      var it = P.items.filter(function (x) { return x.id === btn.dataset.open; })[0];
      if (it) openSheet(it, doMore);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeSheet();
    });

    render();
    if (state.q || state.cat) {
      // 직행 링크로 들어온 경우 검색창 살짝 강조
      qEl.closest('.search__box').animate(
        [{ boxShadow: '0 0 0 4px ' + (data.theme && data.theme.accent ? data.theme.accent + '33' : 'rgba(0,0,0,.08)') }, { boxShadow: '0 0 0 0 transparent' }],
        { duration: 900, easing: 'ease-out' }
      );
    }
  }

  /* ---------- detail sheet (v3.1 · one-screen slim) ----------
     · 접힘(첫 화면): 뱃지(최대 3) · 제목 · 한 줄 요약 · 큰 CTA · '이런 분께 딱 좋아요' 3줄 · '자세한 구성 · 안내 보기' 토글
     · 펼침(<details class="sheet-more">): 리드문 · 안에 담긴 내용 · 바로 쓰는 방법 · 안내 사항 · 검색 태그 · 상태
     · 하단 고정 CTA(sheet__foot)는 상단 CTA와 중복이라 제거(Netlify 배지와 겹침도 함께 해소) ---------- */
  var sheetRoot = null;

  function isPdfUrl(u) { return /\.pdf(\?|#|$)/i.test(String(u || '')); }

  function primaryBtnHTML(it, extraCls) {
    var cls = 'btn btn--primary btn--xl btn--block' + (extraCls ? ' ' + extraCls : '');
    if (it.url) {
      return '<a class="' + cls + '" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer' + (it.affiliate ? ' sponsored nofollow' : '') + '">' +
        '<span class="btn__label">' + esc(it.ctaLabel || '게시물 보기') + '</span>' +
        icon(isPdfUrl(it.url) ? 'download' : 'external', 'btn__ico') + '</a>';
    }
    var term = String(it.moreQuery || (it.keywords && it.keywords[0]) || '').trim();
    if (term) {
      return '<button type="button" class="' + cls + '" data-more="' + esc(term) + '">' +
        '<span class="btn__label">같은 주제 더 보기</span>' + icon('arrowRight', 'btn__ico') + '</button>';
    }
    return '<button type="button" class="' + cls + '" data-close>' +
      '<span class="btn__label">목록으로 돌아가기</span>' + icon('arrowRight', 'btn__ico') + '</button>';
  }

  function sectionHTML(title, iconName, body, mod) {
    return '<section class="dsec' + (mod ? ' dsec--' + mod : '') + '">' +
      '<h3 class="dsec__title"><span class="dsec__ico">' + icon(iconName) + '</span>' + esc(title) + '</h3>' +
      body + '</section>';
  }

  function openSheet(it, moreHandler) {
    sheetRoot = document.getElementById('sheet-root');
    var c = it._cat || { label: '', en: '' };

    /* --- 첫 화면: 뱃지 최대 3개 --- */
    var badges = (it.badges && it.badges.length)
      ? '<ul class="sheet__badges">' + it.badges.slice(0, 3).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '';

    /* --- 첫 화면: 큰 기본 CTA (외부 링크가 없으면 같은 주제 더 보기) --- */
    var topCta = '<div class="sheet__cta-top">' + primaryBtnHTML(it, '') +
      (it.ctaNote ? '<p class="sheet__ctanote">' + esc(it.ctaNote) + '</p>' : '') + '</div>';

    /* --- 첫 화면: 핵심 3줄 (highlights 우선, 없으면 audience 앞 3개) --- */
    var hlSrc = (it.highlights && it.highlights.length) ? it.highlights : (it.audience || []);
    var hlItems = hlSrc.slice(0, 3);
    var highlight = hlItems.length
      ? '<section class="sheet__hl" aria-label="이런 분께 딱 좋아요">' +
          '<h3 class="sheet__hltitle"><span class="sheet__hlico">' + icon('heart') + '</span>이런 분께 딱 좋아요</h3>' +
          '<ul class="hlist">' + hlItems.map(function (t) {
            return '<li><span class="hlist__mark">' + icon('check') + '</span><span>' + esc(t) + '</span></li>';
          }).join('') + '</ul>' +
        '</section>'
      : '';

    /* --- 접힌 상세(<details class="sheet-more">) 안에 들어가는 긴 섹션들 --- */
    var more = '';
    if (it.detail) more += '<p class="sheet__detail">' + esc(it.detail) + '</p>';
    if (it.contents && it.contents.length) {
      more += sectionHTML('안에 담긴 내용', 'layers',
        '<ul class="clist">' + it.contents.map(function (row) {
          if (typeof row === 'string') row = { text: row };
          return '<li class="clist__item">' +
            (row.label ? '<p class="clist__label">' + esc(row.label) + '</p>' : '') +
            (row.text ? '<p class="clist__text">' + esc(row.text) + '</p>' : '') + '</li>';
        }).join('') + '</ul>', 'contents');
    }
    if (it.steps && it.steps.length) {
      more += sectionHTML('바로 쓰는 방법', 'arrowRight',
        '<ol class="steplist">' + it.steps.map(function (t, i) {
          return '<li><span class="steplist__no">' + (i + 1) + '</span><p class="steplist__text">' + esc(t) + '</p></li>';
        }).join('') + '</ol>', 'steps');
    }
    if (it.notes && it.notes.length) {
      more += sectionHTML('안내 사항', 'info',
        '<ul class="notelist">' + it.notes.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>', 'notes');
    }
    if (it.keywords && it.keywords.length) {
      more += '<div class="sheet__tagblock"><span class="sheet__taglabel">검색 태그</span>' +
        '<ul class="sheet__tags">' + it.keywords.map(function (k) { return '<li>#' + esc(k) + '</li>'; }).join('') + '</ul></div>';
    }
    more += '<div class="sheet__state">' +
      '<b>' + esc(it.stateLabel || '예시 / 링크 연결 전') + '</b> — ' +
      (it.url
        ? '원문 링크로 이동합니다. 가격·구성은 작성 시점 기준이며 달라질 수 있습니다.'
        : (it.status === 'published'
          ? '게시된 기록입니다. 원문 링크는 아직 연결되지 않았습니다. 발행일 ' + esc(fmtDate(it.publishedAt || '-')) + '.'
          : '아직 실제 링크가 연결되지 않은 시안용 예시 항목입니다. 발행일 ' + esc(fmtDate(it.publishedAt || '-')) + '.')) +
    '</div>';

    var detailsHTML = '<details class="sheet-more">' +
      '<summary class="sheet-more__sum"><span>자세한 구성 · 안내 보기</span><i class="sheet-more__chev" aria-hidden="true">▾</i></summary>' +
      '<div class="sheet-more__body">' + more + '</div>' +
    '</details>';

    var eyebrow = [ (c.en || c.label || ''), (it.kind || '') ].filter(Boolean).join(' · ');
    var metaRow = (it._new ? '<span class="new">NEW</span>' : '') +
      (it.ep ? '<span class="ep">' + esc(it.ep) + '</span>' : '');

    sheetRoot.innerHTML =
      '<div class="sheet-backdrop" data-close></div>' +
      '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">' +
        '<div class="sheet__head">' +
          '<div class="sheet__grab"></div>' +
          '<div class="sheet__headrow">' +
            '<span class="sheet__eyebrow">' + esc(eyebrow) + '</span>' +
            '<button type="button" class="sheet__close" data-close aria-label="닫기">' + icon('close') + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="sheet__scroll" id="sheet-scroll">' +
          '<div class="sheet__hero">' +
            (metaRow ? '<div class="sheet__meta">' + metaRow + '</div>' : '') +
            '<h2 class="sheet__title" id="sheet-title">' + esc(it.title) + '</h2>' +
            (it.summary ? '<p class="sheet__summary">' + esc(it.summary) + '</p>' : '') +
            badges +
            (it.productName ? '<p class="card__product"><span>제품</span>' + esc(it.productName) + '</p>' : '') +
            topCta +
          '</div>' +
          highlight +
          detailsHTML +
        '</div>' +
      '</div>';

    var bd = sheetRoot.querySelector('.sheet-backdrop');
    var sh = sheetRoot.querySelector('.sheet');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { bd.classList.add('is-open'); sh.classList.add('is-open'); });
    });
    document.body.style.overflow = 'hidden';
    sheetRoot.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', closeSheet); });
    var moreBtn = sheetRoot.querySelector('[data-more]');
    if (moreBtn) {
      moreBtn.addEventListener('click', function () {
        var term = moreBtn.dataset.more || '';
        closeSheet();
        if (typeof moreHandler === 'function') moreHandler(term);
      });
    }
    var det = sheetRoot.querySelector('.sheet-more');
    if (det) {
      det.addEventListener('toggle', function () {
        if (!det.open || !sheetRoot) return;
        var sc = sheetRoot.querySelector('.sheet__scroll');
        if (!sc) return;
        var top = det.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
        try { sc.scrollTo({ top: Math.max(0, top - 8), behavior: 'smooth' }); } catch (err) { sc.scrollTop = Math.max(0, top - 8); }
      });
    }
    var cb = sheetRoot.querySelector('.sheet__close');
    if (cb) cb.focus({ preventScroll: true });
  }

  function closeSheet() {
    if (!sheetRoot) return;
    var bd = sheetRoot.querySelector('.sheet-backdrop');
    var sh = sheetRoot.querySelector('.sheet');
    if (!sh) return;
    bd.classList.remove('is-open'); sh.classList.remove('is-open');
    document.body.style.overflow = '';
    var t = sheetRoot;
    sheetRoot = null;
    setTimeout(function () { if (t) t.innerHTML = ''; }, 320);
  }

  function fmtDate(s) {
    if (!s) return '—';
    var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? (m[1] + '.' + m[2] + '.' + m[3]) : s;
  }

  function fatal(title, msg) {
    root.innerHTML = '<main class="page"><div class="empty" style="margin-top:80px">' +
      '<div class="empty__mark">' + icon('search') + '</div>' +
      '<h2>' + esc(title) + '</h2><p>' + esc(msg) + '</p>' +
      '<a class="cta" href="' + esc(base + 'index.html') + '">전체 허브로 <span>→</span></a>' +
      '</div></main>';
  }

  /* ============================================================
     HUB PAGE
     ============================================================ */
  function initHub() {
    fetchJSON(base + 'data/accounts.json').then(function (idx) {
      return Promise.all((idx.order || []).map(function (id) {
        return fetchJSON(base + 'data/' + id + '.json').then(function (d) { d.id = d.id || id; return d; }).catch(function () { return null; });
      }));
    }).then(function (accounts) {
      accounts = accounts.filter(Boolean);
      var totalItems = 0;
      var html = accounts.map(function (a) {
        var P = prep(a);
        totalItems += P.items.length;
        var t = a.theme || {};
        var latest = P.items[0];
        var style = '--a-bg:' + (t.bg || '#F6F2EA') + ';--a-surface:' + (t.surface || '#FFFDF8') + ';' +
          '--a-ink:' + (t.ink || '#26221C') + ';--a-muted:' + (t.muted || '#7A7062') + ';' +
          '--a-line:' + (t.line || '#E4D9C6') + ';--a-accent:' + (t.accent || '#B05026') + ';' +
          '--a-soft:' + (t.accentSoft || '#F1E3D1') + ';--a-display:' + (t.display === 'sans' ? SANS : SERIF) + ';';
        return '<a class="acct" data-acct="' + esc(a.id) + '" href="' + esc(base + a.id + '/') + '" style="' + esc(style) + '">' +
          '<span class="acct__handle">' + esc(a.handle) + '</span>' +
          '<h2 class="acct__name">' + esc(a.name) + '</h2>' +
          '<p class="acct__tag">' + esc(a.tagline) + '</p>' +
          '<ul class="acct__badges">' + (a.moodBadges || []).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
          (latest
            ? '<div class="acct__latest"><b>NEW</b><span>' + esc((latest.ep ? latest.ep + ' · ' : '') + latest.title) + '</span></div>'
            : '<div class="acct__latest"><b>SOON</b><span>첫 항목 준비 중</span></div>') +
          '<div class="acct__foot"><span>컬렉션 ' + P.items.length + ' · 카테고리 ' + P.cats.length + '</span><span class="acct__go">열기</span></div>' +
          '</a>';
      }).join('');
      var grid = document.getElementById('grid');
      if (grid) grid.innerHTML = html;
      var cnt = document.getElementById('acct-count');
      if (cnt) cnt.textContent = accounts.length + ' Accounts';
      var facts = document.getElementById('fact-collections');
      if (facts) facts.textContent = accounts.length + '개 계정 · ' + totalItems + '개 컬렉션';
    }).catch(function (err) {
      var grid = document.getElementById('grid');
      if (grid) grid.innerHTML = '<div class="hub__note">허브 데이터를 불러오지 못했어요. 로컬 서버(예: <b>python3 -m http.server</b>)로 열었는지 확인해 주세요. (' + esc(err.message) + ')</div>';
    });
  }

  if (mode === 'hub') initHub(); else initAccount();
})();
