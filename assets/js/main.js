/* =========================================================================
   BEE Lab — shared scripts
   헤더/푸터 삽입, 네비게이션, 각 페이지 렌더링 함수
   ========================================================================= */

/* --- 로고 이미지 경로. 실제 파일을 넣은 뒤 경로만 바꾸세요. ------------
   비워두면(빈 문자열) 벌 모티프 텍스트 마크("B")가 대신 표시됩니다. */
const LOGO_SRC = "assets/img/logo.png";

const NAV_ITEMS = [
  { href: "index.html",        label: "Home" },
  { href: "research.html",     label: "Research" },
  { href: "pi.html",           label: "PI" },
  { href: "team.html",         label: "Team" },
  { href: "publications.html", label: "Publications" },
  { href: "news.html",         label: "News" },
  { href: "gallery.html",      label: "Gallery" },
];

/* --------------------------------------------------------- helpers */
function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
function initials(name) {
  const p = name.trim().split(/\s+/);
  return ((p[0]?.[0] || "") + (p[1]?.[0] || "")).toUpperCase();
}
function esc(s = "") {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* --------------------------------------------------- header + footer */
function buildHeader(active) {
  const logo = LOGO_SRC
    ? `<img src="${LOGO_SRC}" alt="BEE Lab logo" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'mark',textContent:'B'}))">`
    : `<div class="mark">B</div>`;

  const links = NAV_ITEMS.map(n =>
    `<a href="${n.href}"${n.href === active ? ' class="active" aria-current="page"' : ""}>${n.label}</a>`
  ).join("");

  const header = el(`
    <header class="site-header">
      <div class="wrap">
        <a class="brand" href="index.html" aria-label="BEE Lab home">
          ${logo}
          <span class="brand-text">
            <span class="brand-name">BEE Lab</span>
            <span class="brand-sub">Battery Energy Engineering · Sogang University</span>
          </span>
        </a>
        <button class="nav-toggle" aria-label="Menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
        <nav class="nav">${links}</nav>
      </div>
    </header>
  `);

  const btn = header.querySelector(".nav-toggle");
  const nav = header.querySelector(".nav");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  return header;
}

function buildFooter() {
  return el(`
    <footer class="site-footer">
      <div class="wrap">
        <div class="f-col">
          <div class="f-brand">BEE Laboratory</div>
          <p>Battery Energy Engineering Lab<br>
          Disruptive battery technologies by chemistry, materials, engineering.</p>
        </div>
        <div class="f-col">
          <h4>Contact</h4>
          <p>Dept. of Chemical &amp; Biomolecular Engineering<br>
          Sogang University, Seoul 04107, Korea<br>
          Office R517A · Lab RA306B<br>
          <a href="mailto:jryu@sogang.ac.kr">jryu@sogang.ac.kr</a></p>
        </div>
        <div class="f-col">
          <h4>Links</h4>
          <p>
            <a href="https://scholar.google.com/citations?user=4YCWJb8AAAAJ&hl=en">Google Scholar</a><br>
            <a href="https://orcid.org/0000-0002-5290-6192">ORCID</a><br>
            <a href="https://sites.google.com/view/jryugroup/home">Legacy site</a>
          </p>
        </div>
        <div class="f-col">
          <h4>Visitors</h4>
          <a class="f-visitors" href="https://info.flagcounter.com/HQhz" target="_blank" rel="noopener" title="방문자 통계 (국가별)">
            <img src="https://s05.flagcounter.com/count2/HQhz/bg_141922/txt_FFFFFF/border_2A3444/columns_4/maxflags_12/viewers_0/labels_0/pageviews_1/flags_0/percent_0/"
                 alt="Flag Counter — visitors by country" loading="lazy">
          </a>
        </div>
      </div>
    </footer>
  `);
}

/* Mount shared chrome. 각 페이지에서 data-active 속성으로 현재 페이지 지정. */
function mountChrome() {
  const active = document.body.dataset.active || "index.html";
  document.body.prepend(buildHeader(active));
  document.body.append(buildFooter());
}

/* --------------------------------------------------- render: NEWS */
function renderNews(mountId, { grouped = false, compact = false } = {}) {
  const mount = document.getElementById(mountId);
  if (!mount || typeof NEWS === "undefined") return;

  const tagLabel = { paper:"Paper", award:"Award", welcome:"Welcome", congrats:"News", misc:"Update" };

  const itemHTML = (n) => `
    <div class="news-item">
      <div class="date">${esc(n.date)}</div>
      <div class="body">
        <span class="tag ${n.type}">${tagLabel[n.type] || "News"}</span>
        <span class="text">${esc(n.text)}</span>
      </div>
    </div>`;

  if (compact) {
    // Home: 최신 5개만 간결하게 (자세히는 News 페이지)
    mount.innerHTML = `<div class="news-list compact">${NEWS.slice(0, 5).map(itemHTML).join("")}</div>`;
    return;
  }

  if (!grouped) {
    // 최신 8개 + 더보기
    const recent = NEWS.slice(0, 8);
    const rest = NEWS.slice(8);
    mount.innerHTML = `<div class="news-list">${recent.map(itemHTML).join("")}</div>`;
    if (rest.length) {
      const more = el(`<button class="news-toggle">Show earlier news (${rest.length})</button>`);
      const hidden = el(`<div class="news-list" style="display:none">${rest.map(itemHTML).join("")}</div>`);
      more.addEventListener("click", () => {
        const show = hidden.style.display === "none";
        hidden.style.display = show ? "grid" : "none";
        more.textContent = show ? "Show less" : `Show earlier news (${rest.length})`;
      });
      mount.append(hidden, more);
    }
    return;
  }

  // grouped by year
  const byYear = {};
  NEWS.forEach(n => { const y = n.date.slice(0,4); (byYear[y] ||= []).push(n); });
  const years = Object.keys(byYear).sort((a,b) => b-a);
  mount.innerHTML = years.map(y =>
    `<div class="news-year">${y}</div><div class="news-list">${byYear[y].map(itemHTML).join("")}</div>`
  ).join("");
}

/* --------------------------------------------------- render: TEAM */
function renderTeam(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount || typeof TEAM === "undefined") return;

  const photoBlock = (m) => m.photo
    ? `<div class="photo"><img src="${m.photo}" alt="${esc(m.name)}" onerror="this.parentElement.innerHTML='<div class=&quot;avatar&quot;>${initials(m.name)}</div>'"></div>`
    : `<div class="photo"><div class="avatar">${initials(m.name)}</div></div>`;

  const memberCard = (m) => {
    const tag = m.tag ? `<span class="m-tag">${esc(m.tag)}</span>` : "";
    const research = m.research ? `<div class="m-research">${esc(m.research)}</div>` : "";
    const email = m.email ? `<a class="m-email" href="mailto:${m.email}">${esc(m.email)}</a>` : "";
    const period = m.period ? `<div class="m-research">${esc(m.period)}</div>` : "";
    const current = m.current ? `<div class="m-current">Now at <b>${esc(m.current)}</b></div>` : "";
    return `
      <div class="member">
        ${photoBlock(m)}
        <div class="info">
          <div class="m-name">${esc(m.name)}${m.nameKo?`<span class="ko">${esc(m.nameKo)}</span>`:""}${tag}</div>
          ${period}${research}${email}${current}
        </div>
      </div>`;
  };

  // 현재 멤버: PI와 alumni를 제외한 전원을 구분 없이 하나의 그리드로.
  const members = TEAM.filter(m => m.role !== "pi" && m.role !== "alumni");
  const alumni  = TEAM.filter(m => m.role === "alumni");

  const chev = `<svg class="pg-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;

  let html = "";
  if (members.length) {
    html += `<div class="team-grid">${members.map(memberCard).join("")}</div>`;
  }
  if (alumni.length) {
    html += `
      <details class="team-alumni">
        <summary class="team-alumni-head">
          <span class="pg-title">Alumni</span>
          <span class="ta-count">(${alumni.length})</span>
          ${chev}
        </summary>
        <div class="team-grid alumni-grid">${alumni.map(memberCard).join("")}</div>
      </details>`;
  }
  mount.innerHTML = html;
}

/* --------------------------------------------------- render: RESEARCH */
function renderResearch(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount || typeof RESEARCH_AREAS === "undefined") return;
  mount.innerHTML = RESEARCH_AREAS.map(a => `
    <article class="research-area">
      <div class="ra-media">${a.image ? `<img src="${a.image}" alt="${esc(a.title)}">` : "Figure — add image"}</div>
      <div>
        <h3>${esc(a.title)}</h3>
        <div class="ra-sub">${esc(a.subtitle)}</div>
        <p class="ra-body">${esc(a.body)}</p>
        ${a.refs?.length ? `
        <div class="ra-refs">
          <div class="ra-refs-title">Relevant publications</div>
          <ul>${a.refs.map(r=>`<li>${esc(r)}</li>`).join("")}</ul>
        </div>` : ""}
      </div>
    </article>`).join("");
}

/* --------------------------------------------------- render: PUBLICATIONS */
function renderPublications(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount || typeof PUBLICATIONS === "undefined") return;

  const statusPill = (s) => {
    if (s === "revision")  return `<span class="pill status-revision">In revision</span>`;
    if (s === "submitted") return `<span class="pill status-submitted">Submitted</span>`;
    if (s === "inprep")    return `<span class="pill status-inprep">In preparation</span>`;
    return "";
  };
  // 교신/주저자(Jaegeon Ryu) 볼드 처리
  const boldPI = (s) => esc(s).replace(/Jaegeon Ryu([*†]*)/g, "<strong>Jaegeon Ryu$1</strong>");
  const linkIcon = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.5-1.5"/></svg>`;

  const pubHTML = (p) => {
    const hot = !!p.highProfile;               // admin에서 논문별로 선택 표시
    const titleHTML = p.doi
      ? `<a href="${p.doi}" target="_blank" rel="noopener">${esc(p.title)}</a>`
      : esc(p.title);
    const pills = [];
    if (hot) pills.push(`<span class="pill hot">★ High-profile</span>`);
    (p.tags||[]).forEach(t => pills.push(`<span class="pill cover">${esc(t)}</span>`));
    if (p.openAccess) pills.push(`<span class="pill oa">Open Access</span>`);
    const sp = statusPill(p.status); if (sp) pills.push(sp);

    const meta = [];
    const doiTxt = p.doi ? (/10\.\d{4,9}\/[^\s"']+/.exec(p.doi) || [""])[0] : "";
    const citeDoi = doiTxt.split(/[?#]/)[0].replace(/[).,;]+$/,"").toLowerCase();
    if (p.doi) {
      meta.push(`<a class="m-doi" href="${p.doi}" target="_blank" rel="noopener">${linkIcon}<span>DOI${doiTxt?`: ${esc(doiTxt)}`:""}</span></a>`);
    }
    if (p.impact) meta.push(`<span class="m-if">${esc(p.impact)}</span>`);
    if (p.press?.length) {
      meta.push(`<span class="m-press">Press: ${p.press.map(x=>`<a href="${x.url}" target="_blank" rel="noopener">${esc(x.name)}</a>`).join(" · ")}</span>`);
    }

    // 대표 이미지: 업로드한 toc 우선, 없으면 외부 URL(tocUrl). 로드 실패 시 조용히 숨김.
    const tocSrc = p.toc || p.tocUrl;
    const media = tocSrc
      ? `<a class="pub-media" href="${p.doi||'#'}" target="_blank" rel="noopener" title="${esc(p.title)}"><img src="${esc(tocSrc)}" alt="Graphical abstract" loading="lazy" decoding="async" onerror="var a=this.closest('.pub'); if(a) a.classList.remove('has-media'); var m=this.closest('.pub-media'); if(m) m.remove();"></a>`
      : "";

    return `
      <article class="pub${tocSrc?' has-media':''}${hot?' is-hot':''}" data-status="${p.status}">
        <div class="pub-idx">
          ${p.num ? `<span class="pub-hash">#${esc(p.num)}</span>` : ""}
          ${p.year ? `<span class="pub-yr${p.num?'':' solo'}">${esc(p.year)}</span>` : ""}
        </div>
        <div class="pub-body">
          ${pills.length?`<div class="pub-pills">${pills.join("")}</div>`:""}
          <h3 class="pub-title">${titleHTML}</h3>
          <div class="pub-authors">${boldPI(p.authors)}</div>
          <div class="pub-cite">${esc(p.venue)}</div>
          ${meta.length?`<div class="pub-meta"${citeDoi?` data-doi="${esc(citeDoi)}"`:""}>${meta.join(`<span class="m-sep">·</span>`)}</div>`:""}
        </div>
        ${media}
      </article>`;
  };

  // ── Journal Covers 쇼케이스 (목록 상단) ─────────────────────────────
  function coverTagOf(p) {
    const t = (p.tags||[]).find(x => /cover|frontispiece/i.test(x));
    return t || "Cover";
  }
  function renderCoverShowcase() {
    const fromPubs = PUBLICATIONS.filter(p => p.cover).map(p => ({
      num: p.num, img: p.cover, title: p.title, venue: p.venue,
      year: p.year, tag: coverTagOf(p), doi: p.doi
    }));
    const extra = (typeof COVERS !== "undefined" ? COVERS : []);
    const all = [...fromPubs, ...extra].sort((a,b) => (parseInt(b.num,10)||0) - (parseInt(a.num,10)||0));
    if (!all.length) return null;
    const cards = all.map(c => `
      <a class="cover-card" href="${c.doi||'#'}" target="_blank" rel="noopener" title="${esc(c.title)}">
        <div class="cover-img"><img src="${esc(c.img)}" alt="${esc(c.title)} — journal cover" loading="lazy" decoding="async"></div>
      </a>`).join("");
    return el(`<section class="cover-showcase">
      <div class="cover-showcase-head">
        <h2>Journal Covers</h2>
        <p>Featured front, inside, and supplementary covers from our work.</p>
      </div>
      <div class="cover-grid">${cards}</div>
    </section>`);
  }

  // 연도별 접이식 그룹 — In Progress + 각 연도(개수 표기), 최신 연도만 펼침
  const pipeline = PUBLICATIONS.filter(p => p.status !== "published");
  const published = PUBLICATIONS.filter(p => p.status === "published");
  const years = [...new Set(published.map(p => p.year))].sort((a,b) => b - a);

  const chev = `<svg class="pg-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;
  const group = (title, items, open) => `
    <details class="pub-group"${open ? " open" : ""}>
      <summary class="pub-group-head">
        <span class="pg-title">${title}</span>
        <span class="pg-count">(${items.length})</span>
        ${chev}
      </summary>
      <div class="pub-group-body">${items.map(pubHTML).join("")}</div>
    </details>`;

  let groupsHTML = "";
  if (pipeline.length) groupsHTML += group("In Progress", pipeline, false);
  years.forEach((y, i) => { groupsHTML += group(String(y), published.filter(p => p.year === y), i === 0); });
  const listWrap = el(`<div id="pub-list">${groupsHTML}</div>`);

  const showcase = renderCoverShowcase();
  if (showcase) mount.append(showcase);
  mount.append(listWrap);
  fetchCitations(mount);

  // Book chapters
  if (typeof BOOK_CHAPTERS !== "undefined" && BOOK_CHAPTERS.length) {
    const bc = el(`<div style="margin-top:40px">
      <div class="pub-year-head">Book Chapters</div>
      ${BOOK_CHAPTERS.map(c=>`
        <div class="chapter">
          <div class="c-title">${esc(c.title)}</div>
          <div class="c-meta">${esc(c.authors)} — <i>${esc(c.book)}</i>, ${esc(c.publisher)}</div>
        </div>`).join("")}
    </div>`);
    mount.append(bc);
  }
}

/* --------------------------------------------------- live citations (OpenAlex) */
async function fetchCitations(scope) {
  const root = scope || document;
  const metas = [...root.querySelectorAll(".pub-meta[data-doi]")].filter(m => m.dataset.doi);
  if (!metas.length) return;

  const CACHE_KEY = "bee_openalex_cites_v2";
  const MAX_AGE = 12 * 3600 * 1000;           // 12h: 즉시 표시용 캐시, 이후 백그라운드 갱신
  const ORCID = "0000-0002-5290-6192";        // Jaegeon Ryu (제목 폴백용)
  const MAILTO = "jryu@sogang.ac.kr";         // OpenAlex polite pool

  const normDoi = (s) => {
    const m = /10\.\d{4,9}\/[^\s"']+/.exec(s || "");
    return m ? m[0].split(/[?#]/)[0].replace(/[).,;]+$/, "").toLowerCase() : "";
  };
  const SUB = "₀₁₂₃₄₅₆₇₈₉", SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const normTitle = (s) => {
    s = (s || "").toLowerCase(); let o = "";
    for (const ch of s) { const a = SUB.indexOf(ch), b = SUP.indexOf(ch); o += a >= 0 ? String(a) : b >= 0 ? String(b) : ch; }
    return o.replace(/[^a-z0-9]/g, "");
  };
  const titleOf = (m) => { const c = m.closest(".pub"), t = c && c.querySelector(".pub-title"); return t ? normTitle(t.textContent) : ""; };

  const paint = (map) => {
    metas.forEach(m => {
      let n = map[m.dataset.doi];
      if (n == null) n = map["t:" + titleOf(m)];
      m.querySelectorAll(".cite-badge").forEach(e => e.remove());
      if (n == null) return;
      const sep = document.createElement("span"); sep.className = "m-sep cite-badge"; sep.textContent = "·";
      const b = document.createElement("span"); b.className = "m-cite cite-badge";
      b.innerHTML = `Cited by <strong>${n}</strong> <span class="mc-src">OpenAlex</span>`;
      m.append(sep, b);
    });
  };

  // 0) 캐시가 있으면 즉시 표시
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch (e) {}
  if (cached && cached.map) {
    paint(cached.map);
    if (cached.t && (Date.now() - cached.t) < MAX_AGE) return;   // 충분히 최신이면 재요청 생략
  }

  const map = {};
  try {
    // 1) 페이지의 DOI를 OpenAlex에 '배치'로 직접 조회 (ORCID 무관, 결정적 — 모든 DOI 논문 대상)
    const dois = [...new Set(metas.map(m => m.dataset.doi).filter(Boolean))];
    for (let i = 0; i < dois.length; i += 50) {
      const chunk = dois.slice(i, i + 50);
      const url = `https://api.openalex.org/works?filter=doi:${chunk.map(encodeURIComponent).join("|")}`
        + `&select=doi,cited_by_count&per-page=50&mailto=${encodeURIComponent(MAILTO)}`;
      const r = await fetch(url);
      if (!r.ok) continue;
      const j = await r.json();
      (j.results || []).forEach(w => { const d = normDoi(w.doi); if (d) map[d] = w.cited_by_count || 0; });
    }
    // 2) 그래도 못 찾은 논문은 저자(ORCID) 전체 목록에서 제목으로 보완 (안전망)
    if (metas.some(m => map[m.dataset.doi] == null)) {
      let cursor = "*";
      for (let i = 0; i < 4 && cursor; i++) {
        const url = `https://api.openalex.org/works?filter=author.orcid:${ORCID}`
          + `&select=doi,cited_by_count,title&per-page=200&cursor=${encodeURIComponent(cursor)}&mailto=${encodeURIComponent(MAILTO)}`;
        const r = await fetch(url);
        if (!r.ok) break;
        const j = await r.json();
        (j.results || []).forEach(w => {
          const d = normDoi(w.doi); if (d && map[d] == null) map[d] = w.cited_by_count || 0;
          const t = normTitle(w.title); if (t) map["t:" + t] = w.cited_by_count || 0;
        });
        cursor = j.meta && j.meta.next_cursor;
      }
    }
    if (Object.keys(map).length) {
      paint(map);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), map })); } catch (e) {}
    }
  } catch (e) { /* 오프라인/한도 초과: 캐시 유지 또는 배지 미표시 */ }
}

/* --------------------------------------------------- render: PI */
function renderPI(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount || !PI) return;

  // "연도 | 내용" 문자열 또는 [연도, 내용] 배열 모두 처리
  const split2 = (x) => Array.isArray(x) ? x : String(x).split("|").map(s => s.trim());
  const rows = (arr) => (arr || []).map(x => {
    const [y, d] = split2(x);
    return `<div class="cv-row"><div class="yr">${esc(y || "")}</div><div class="desc">${esc(d || "")}</div></div>`;
  }).join("");
  const links = PI.links || {};

  mount.innerHTML = `
    <div class="pi-header">
      <div class="pi-photo">${PI.photo?`<img src="${PI.photo}" alt="${esc(PI.name)}">`:"Photo — add image"}</div>
      <div>
        <h1>${esc(PI.name)}</h1>
        <div class="pi-role">${esc(PI.title)}</div>
        <div class="pi-contact">
          <div>${esc(PI.dept)}</div>
          <div>${esc(PI.institute)}, ${esc(PI.university)}</div>
          <div><b>Office</b> ${esc(PI.office)} · <b>Lab</b> ${esc(PI.lab)}</div>
          <div><b>Phone</b> ${esc(PI.phone)}</div>
          <div><b>Email</b> <a href="mailto:${PI.email}">${esc(PI.email)}</a></div>
          <div><b>Expertise</b> ${esc(PI.expertise)}</div>
        </div>
        <div class="pi-social">
          ${links.scholar?`<a href="${links.scholar}" target="_blank" rel="noopener">Google Scholar</a>`:""}
          ${links.linkedin?`<a href="${links.linkedin}" target="_blank" rel="noopener">LinkedIn</a>`:""}
          ${links.orcid?`<a href="${links.orcid}" target="_blank" rel="noopener">ORCID</a>`:""}
        </div>
      </div>
    </div>

    <div class="cv-block"><h2>Professional Appointments</h2>${rows(PI.appointments)}</div>
    <div class="cv-block"><h2>Education</h2>${rows(PI.education)}</div>
    <div class="cv-block"><h2>Honors &amp; Awards</h2>${rows(PI.awards)}</div>
    <div class="cv-block"><h2>Professional Activities</h2>${rows(PI.activities)}</div>
    <div class="cv-block"><h2>Teaching</h2>
      <ul class="cv-list">${(PI.teaching||[]).map(t=>`<li>${esc(t)}</li>`).join("")}</ul>
    </div>
    <div class="cv-block" style="border-bottom:none"><h2>Selected Publications</h2>
      ${(PI.selected||[]).map(x=>{const [t,v]=split2(x);return `<div class="sel-pub"><div class="sp-title">${esc(t||"")}</div><div class="sp-venue">${esc(v||"")}</div></div>`}).join("")}
    </div>`;
}

/* --------------------------------------------------- render: GALLERY */
function renderGallery(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount || typeof GALLERY === "undefined") return;

  if (!GALLERY.length) {
    mount.innerHTML = `
      <div class="gallery-empty">
        <p>사진이 아직 없습니다.</p>
        <p class="hint">사진 파일을 <code>assets/img/gallery/</code> 폴더에 넣고,
        <code>data/gallery.js</code>에 한 줄씩 추가하면 이 자리에 표시됩니다.</p>
      </div>`;
    return;
  }

  // 항목별 이미지 목록 정규화: images[] 우선, 없으면 단일 src (구버전 호환)
  const norm = GALLERY.map(g => {
    let imgs = Array.isArray(g.images) ? g.images.filter(Boolean) : [];
    if (!imgs.length && g.src) imgs = [g.src];
    return { imgs, caption: g.caption || "", date: g.date || "" };
  }).filter(g => g.imgs.length);

  // 라이트박스용 평탄화 리스트 (모든 항목의 모든 사진을 이어서 탐색)
  const FLAT = [];
  norm.forEach(g => {
    g.firstFlat = FLAT.length;
    g.imgs.forEach((src, k) => FLAT.push({ src, caption: g.caption, date: g.date, k, total: g.imgs.length }));
  });

  mount.innerHTML = `<div class="gallery-grid">${
    norm.map(g => `
      <figure class="gphoto" data-flat="${g.firstFlat}" tabindex="0" role="button" aria-label="${esc(g.caption||'photo')} 크게 보기">
        <div class="gphoto-img">
          <img src="${esc(g.imgs[0])}" alt="${esc(g.caption||'')}" loading="lazy" decoding="async"
            onerror="this.parentElement.innerHTML='<div class=&quot;gphoto-missing&quot;>이미지 없음</div>'">
          ${g.imgs.length>1 ? `<span class="gcount">▦ ${g.imgs.length}</span>` : ''}
        </div>
        ${(g.caption||g.date) ? `<figcaption>${esc(g.caption||'')}${g.date?` <span class="gdate">${esc(g.date)}</span>`:''}</figcaption>` : ''}
      </figure>`).join("")
  }</div>`;

  // Lightbox
  const lb = el(`
    <div class="lightbox" aria-hidden="true">
      <button class="lb-close" aria-label="Close">×</button>
      <button class="lb-prev" aria-label="Previous">‹</button>
      <img class="lb-img" src="" alt="">
      <button class="lb-next" aria-label="Next">›</button>
      <div class="lb-cap"></div>
    </div>`);
  document.body.append(lb);
  const lbImg = lb.querySelector(".lb-img");
  const lbCap = lb.querySelector(".lb-cap");
  let cur = 0;

  function open(i) {
    if (!FLAT.length) return;
    cur = (i + FLAT.length) % FLAT.length;
    const f = FLAT[cur];
    lbImg.src = f.src; lbImg.alt = f.caption || "";
    const pos = f.total > 1 ? ` (${f.k+1}/${f.total})` : "";
    lbCap.textContent = [f.caption, f.date].filter(Boolean).join(" · ") + pos;
    lb.classList.add("open"); lb.setAttribute("aria-hidden","false");
  }
  function close(){ lb.classList.remove("open"); lb.setAttribute("aria-hidden","true"); lbImg.src=""; }

  mount.querySelectorAll(".gphoto").forEach(fig => {
    const go = () => open(+fig.dataset.flat);
    fig.addEventListener("click", go);
    fig.addEventListener("keydown", e => { if (e.key==="Enter"||e.key===" ") { e.preventDefault(); go(); } });
  });
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-next").addEventListener("click", e => { e.stopPropagation(); open(cur+1); });
  lb.querySelector(".lb-prev").addEventListener("click", e => { e.stopPropagation(); open(cur-1); });
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") open(cur+1);
    if (e.key === "ArrowLeft") open(cur-1);
  });
}

/* --------------------------------------------------- render: HERO CAROUSEL */
function renderHeroCarousel(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount || typeof GALLERY === "undefined") return;

  // 갤러리 전체 사진을 최신순(GALLERY 순서)으로 평탄화
  const slides = [];
  GALLERY.forEach(g => {
    let imgs = Array.isArray(g.images) ? g.images.filter(Boolean) : [];
    if (!imgs.length && g.src) imgs = [g.src];
    imgs.forEach(src => slides.push({ src, caption: g.caption || "", date: g.date || "" }));
  });
  const MAX = 14;
  const list = slides.slice(0, MAX);

  if (!list.length) {
    mount.innerHTML = `<div class="hc-empty">갤러리 사진이 아직 없습니다.</div>`;
    return;
  }

  mount.innerHTML = `
    ${list.map((s, i) => `
      <div class="hc-slide${i === 0 ? " active" : ""}">
        <img src="${esc(s.src)}" alt="${esc(s.caption || "Lab gallery")}" ${i === 0 ? "" : 'loading="lazy"'} decoding="async">
        ${(s.caption || s.date) ? `<div class="hc-cap">${esc(s.caption || "")}${s.date ? `<span class="hc-date">${esc(s.date)}</span>` : ""}</div>` : ""}
      </div>`).join("")}
    <a class="hc-link" href="gallery.html">Gallery →</a>
    <button class="hc-nav hc-prev" aria-label="Previous photo">‹</button>
    <button class="hc-nav hc-next" aria-label="Next photo">›</button>
    <div class="hc-dots">${list.map((_, i) => `<button class="hc-dot${i === 0 ? " active" : ""}" aria-label="Photo ${i + 1}"></button>`).join("")}</div>`;

  const slideEls = [...mount.querySelectorAll(".hc-slide")];
  const dotEls = [...mount.querySelectorAll(".hc-dot")];
  let cur = 0, timer = null;

  const show = (i) => {
    cur = (i + slideEls.length) % slideEls.length;
    slideEls.forEach((el, k) => el.classList.toggle("active", k === cur));
    dotEls.forEach((el, k) => el.classList.toggle("active", k === cur));
  };
  const next = () => show(cur + 1);
  const start = () => { if (slideEls.length > 1 && !timer) timer = setInterval(next, 3800); };
  const stop = () => { clearInterval(timer); timer = null; };

  mount.querySelector(".hc-next").addEventListener("click", () => { show(cur + 1); stop(); start(); });
  mount.querySelector(".hc-prev").addEventListener("click", () => { show(cur - 1); stop(); start(); });
  dotEls.forEach((d, i) => d.addEventListener("click", () => { show(i); stop(); start(); }));
  mount.addEventListener("mouseenter", stop);
  mount.addEventListener("mouseleave", start);
  start();
}

/* --------------------------------------------------- data loading */
// 데이터는 data/json/*.json 에서 불러옵니다. (/admin 편집 화면이 이 파일들을 수정)
// 온라인(웹서버/Netlify)에서 동작합니다. 로컬에서 미리보려면 웹서버로 여세요:
//   python3 -m http.server 8000  →  http://localhost:8000
let NEWS = [], TEAM = [], PUBLICATIONS = [], BOOK_CHAPTERS = [], COVERS = [],
    RESEARCH_AREAS = [], PI = null, GALLERY = [], STATS = [];

async function loadJSON(path) {
  try {
    // cache:"no-cache" → 매번 서버에 변경 여부만 확인(ETag). 안 바뀌었으면 304(초경량)로
    // 캐시 재사용 → 배포 후 최신 데이터는 그대로 반영되면서 로딩은 훨씬 빨라짐.
    const r = await fetch(path, { cache: "no-cache" });
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) {
    console.warn("데이터 로드 실패:", path, e.message);
    return null;
  }
}

async function loadData() {
  const [news, team, pubs, research, pi, gallery, stats] = await Promise.all([
    loadJSON("data/json/news.json"),
    loadJSON("data/json/team.json"),
    loadJSON("data/json/publications.json"),
    loadJSON("data/json/research.json"),
    loadJSON("data/json/pi.json"),
    loadJSON("data/json/gallery.json"),
    loadJSON("data/json/stats.json"),
  ]);
  // news/team/research/gallery/stats 는 { "items": [...] } 구조. (구버전 배열도 호환)
  const arr = (x) => Array.isArray(x) ? x : (x && Array.isArray(x.items) ? x.items : []);
  NEWS = arr(news);
  TEAM = arr(team);
  if (pubs) { PUBLICATIONS = pubs.publications || []; BOOK_CHAPTERS = pubs.book_chapters || []; COVERS = pubs.covers || []; }
  RESEARCH_AREAS = arr(research);
  if (pi) PI = pi;
  GALLERY = arr(gallery);
  STATS = arr(stats);
}

/* --------------------------------------------------- render: STATS (hero) */
function renderStats(mountId) {
  const mount = document.getElementById(mountId);
  if (!mount || !STATS.length) return;
  mount.innerHTML = STATS.map(s => `
    <div class="stat">
      <div class="num"><span class="count" data-target="${esc(String(s.value))}">0</span><span class="suffix">${esc(s.suffix||"")}</span></div>
      <div class="label">${esc(s.label||"")}</div>
    </div>`).join("");

  // 숫자가 화면에 보일 때 0 → 목표값으로 카운트업
  const nums = mount.querySelectorAll(".count");
  const animate = (el) => {
    const target = parseInt(el.dataset.target, 10);
    if (isNaN(target)) { el.textContent = el.dataset.target; return; }
    const dur = 1400, t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out
      el.textContent = Math.round(target * eased).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    nums.forEach(n => io.observe(n));
  } else {
    nums.forEach(animate);
  }
}

/* --------------------------------------------------- boot */
document.addEventListener("DOMContentLoaded", async () => {
  mountChrome();
  await loadData();
  // 각 페이지 스크립트에서 필요한 렌더 함수를 호출합니다.
  if (window.__PAGE_INIT__) window.__PAGE_INIT__();
});
