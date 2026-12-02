// ============================================================
//  Sanjay Project Hub – Client Application Logic
//  Author: Sanjay G L (Shivamogga, Karnataka, India)
//  Portfolio: https://sanjaygl.vercel.app/
//  Contact: WhatsApp +91 8123981877 | sanjaygl3006@gmail.com
// ============================================================

const WHATSAPP_NUMBER = '918123981877';
const CONTACT_EMAIL   = 'sanjaygl3006@gmail.com';
const PORTFOLIO_URL   = 'https://sanjaygl.vercel.app/';
const PAGE_SIZE       = 10;

// Auto-detect API base:
//   file://                 -> local Express on :3000
//   :3000 / Vercel          -> same-origin ''
//   Other static dev ports  -> null (use isomorphic PROJECTS_DATA without 404 console noise)
function getApiBase() {
  if (typeof location === 'undefined') return 'http://localhost:3000';
  if (location.protocol === 'file:') return 'http://localhost:3000';
  const port = location.port;
  if (port === '3000' || port === '' || port === '80' || port === '443') return '';
  return null;
}

const API = getApiBase();

let allProjects   = [];
let currentFilter = 'all';
let currentQuery  = '';
let currentSort   = 'id-asc';
let currentPage   = 1;
let currentView   = 'grid';

// ── Utility: Escape HTML to prevent XSS ──────────────────────
function escapeHtml(text = '') {
  const d = document.createElement('div');
  d.textContent = String(text ?? '');
  return d.innerHTML;
}

function isSpecified(val) {
  return Boolean(val && !/^(n\/a|none|not specified|not applicable)$/i.test(String(val).trim()));
}

// ── Fetch Helper ──────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

// ── Category Definitions ──────────────────────────────────────
const catLabels = {
  fullstack: '💻 Full-Stack',
  ai:        '🤖 AI/ML',
  cyber:     '🛡️ Cyber',
  c:         '⚡ C / Systems',
  react:     '⚛️ React/TS',
  python:    '🐍 Python',
  mobile:    '📱 Desktop/Mobile',
  business:  '💼 Business',
  tools:     '🛠️ Tool'
};

function getProjectCategory(p) {
  const text  = `${p.name} ${p.description} ${p.frontend} ${p.backend} ${p.db_used}`.toLowerCase();
  const cats  = [];
  const fe    = (p.frontend || '').trim();
  const be    = (p.backend || '').trim();
  const hasFe = isSpecified(fe);
  const hasBe = isSpecified(be) && !be.toLowerCase().includes('client-side only');

  if ((hasFe && hasBe) || /\b(full-stack|fullstack|rest api|mern|crud|portal|dashboard|platform|billing|marketplace|management system|e-commerce|conferencing|application|library|blog|chat)\b/i.test(text)) {
    cats.push('fullstack');
  }
  if (/\b(ai|ml|yolo|cnn|ocr|deep learning|machine learning|model|classifier|classification|detection|recognition|nlp|vision|fraud|scikit|prediction|predictor|recommendation|chatbot|spam|voice|text-to-image|agentic|rag|gemini)\b/i.test(text)) {
    cats.push('ai');
  }
  if (/\b(cyber|threat|soc|forensics|phish|malicious|malware|vault|auth|otp|security|scanner|scanning|keylogger|encryption|steganography|crypto|filecrypt|license)\b/i.test(text)) {
    cats.push('cyber');
  }
  if (/\b(c99|c11|winsock|embedded c|c backend|c program|memory management|c\/system|operating system)\b/i.test(text) ||
      /\b(c|c\+\+|c99)\b/i.test(be) ||
      /^(c|c\+\+|c99)$/i.test(fe)) {
    cats.push('c');
  }
  if (/\b(react|typescript|next\.js|vite)\b/i.test(text)) {
    cats.push('react');
  }
  if (/\b(python|flask|fastapi|django|playwright)\b/i.test(text)) {
    cats.push('python');
  }
  if (/\b(flutter|dart|mobile|android|ios|electron)\b/i.test(text)) {
    cats.push('mobile');
  }
  if (/\b(billing|invoice|crm|ecommerce|e-commerce|business|scrap|inventory|rental|store|shop|property|dash|manager|crop|saree|automation|monetization|seo|attendance|parking|desk|placement|expense)\b/i.test(text)) {
    cats.push('business');
  }
  if (cats.length === 0 || /\b(tool|utility|converter|generator|calculator|editor|scanner|svg|qr|notes|todo|to-do|tester|explorer|weather|analyzer|clock|resizing|game)\b/i.test(text)) {
    cats.push('tools');
  }

  return Array.from(new Set(cats));
}

// ── Derive Language, Framework & Database Metadata ────────────
function extractTechMeta(p) {
  const combined = `${p.frontend || ''} ${p.backend || ''}`;

  let language = 'Multi-Stack';
  if (/winsock|c\/system/i.test(combined)) language = 'C / Systems';
  else if (/php/i.test(combined)) language = 'PHP';
  else if (/typescript/i.test(combined)) language = 'TypeScript';
  else if (/python|flask|fastapi|playwright|yolov8/i.test(combined)) language = 'Python';
  else if (/javascript|electron|react|vanilla js/i.test(combined)) language = 'JavaScript';
  else if (/html/i.test(combined)) language = 'HTML / CSS';
  else if (/ml backend|ai backend|deep learning|tensorflow/i.test(combined)) language = 'Python / AI';

  let framework = 'Custom Stack';
  if (/fastapi/i.test(combined)) framework = /react/i.test(combined) ? 'React + FastAPI' : 'FastAPI';
  else if (/flask/i.test(combined)) framework = /react/i.test(combined) ? 'React + Flask' : 'Flask';
  else if (/react/i.test(combined)) framework = /vite/i.test(combined) ? 'React + Vite' : 'React';
  else if (/electron/i.test(combined)) framework = 'Electron.js';
  else if (/playwright/i.test(combined)) framework = 'Playwright';
  else if (/yolov8/i.test(combined)) framework = 'YOLOv8';
  else if (/tensorflow|keras/i.test(combined)) framework = 'TensorFlow / Keras';
  else if (/scikit/i.test(combined)) framework = 'Scikit-Learn';
  else if (/tkinter/i.test(combined)) framework = 'Tkinter GUI';
  else if (/winsock/i.test(combined)) framework = 'C (Winsock)';
  else if (/c\/system/i.test(combined)) framework = 'System OS';
  else if (/deep learning/i.test(combined)) framework = 'Deep Learning';
  else if (/ai backend/i.test(combined)) framework = 'AI Pipeline';
  else if (/ml backend/i.test(combined)) framework = 'ML Pipeline';
  else if (/php/i.test(combined)) framework = 'PHP';
  else if (/javascript server/i.test(combined)) framework = 'Node.js / JS';

  const rawDb = (p.db_used || 'Not Specified').trim();
  let database = rawDb;
  if (/^not applicable$/i.test(rawDb)) database = 'Not Applicable';
  else if (/folder name suggests sqlite/i.test(rawDb)) database = 'SQLite (Suggested)';
  else if (/folder suggests mysql/i.test(rawDb)) database = 'MySQL (Suggested)';

  return { language, framework, database };
}

function getCategorySvgIcon(cats) {
  if (cats.includes('ai')) {
    return {
      cls: 'theme-ai',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2a4 4 0 0 1 4 4v2h2a2 2 0 0 1 2 2v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-6a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4z"/><circle cx="9.5" cy="13.5" r="1"/><circle cx="14.5" cy="13.5" r="1"/></svg>'
    };
  }
  if (cats.includes('cyber')) {
    return {
      cls: 'theme-cyber',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>'
    };
  }
  if (cats.includes('c')) {
    return {
      cls: 'theme-c',
      svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/></svg>'
    };
  }
  return {
    cls: 'theme-default',
    svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
  };
}

// ── Build Card HTML ───────────────────────────────────────────
function renderProjectCard(p, hiddenOnPage = false) {
  const cats      = getProjectCategory(p);
  const meta      = extractTechMeta(p);
  const thumb     = getCategorySvgIcon(cats);
  const catBadges = cats.map(c => `<span class="cat-pill cat-${c}">${catLabels[c] || c}</span>`).join(' ');
  const safeName  = escapeHtml(p.name);
  const hasFe     = isSpecified(p.frontend);
  const hasBe     = isSpecified(p.backend) && !p.backend.toLowerCase().includes('client-side only');
  const hasDb     = isSpecified(p.db_used);

  return `
    <article class="card" data-id="${p.id}"${hiddenOnPage ? ' data-page-hidden="true"' : ''} tabindex="0">
      <div class="card-top">
        <div class="card-identity">
          <div class="card-thumb ${thumb.cls}" aria-hidden="true">${thumb.svg}</div>
          <span class="card-id">#${String(p.id).padStart(2, '0')}</span>
        </div>
        <button class="btn-copy-card" onclick="copyProjectDetails(${p.id}, this)" title="Copy project details" aria-label="Copy details for ${safeName}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          <span class="copy-lbl">Copy</span>
        </button>
      </div>

      <div class="card-categories" aria-label="Project categories">
        ${catBadges}
      </div>

      <h3 class="card-title">${safeName}</h3>
      <p class="card-desc">${escapeHtml(p.description)}</p>

      <div class="card-specs" aria-label="Technical specifications">
        <div class="spec-item">
          <span class="spec-lbl">Language</span>
          <span class="spec-val" title="${escapeHtml(meta.language)}">${escapeHtml(meta.language)}</span>
        </div>
        <div class="spec-item">
          <span class="spec-lbl">Framework</span>
          <span class="spec-val" title="${escapeHtml(meta.framework)}">${escapeHtml(meta.framework)}</span>
        </div>
        <div class="spec-item">
          <span class="spec-lbl">Database</span>
          <span class="spec-val" title="${escapeHtml(meta.database)}">${escapeHtml(meta.database)}</span>
        </div>
      </div>

      <div class="tech-badges" aria-label="Technology stack">
        ${p.source ? `<span class="badge-pill" title="Storage: ${escapeHtml(p.source)}">${escapeHtml(p.source)}</span>` : ''}
        ${hasFe ? `<span class="badge-pill" title="Frontend: ${escapeHtml(p.frontend)}">Frontend: ${escapeHtml(p.frontend)}</span>` : ''}
        ${hasBe ? `<span class="badge-pill" title="Backend: ${escapeHtml(p.backend)}">Backend: ${escapeHtml(p.backend)}</span>` : ''}
        ${hasDb ? `<span class="badge-pill" title="Database: ${escapeHtml(p.db_used)}">DB: ${escapeHtml(p.db_used)}</span>` : ''}
      </div>

      <div class="card-actions">
        <button class="btn-action btn-card-wa" onclick="contactWhatsApp(${p.id}, '${safeName}')" title="Inquire via WhatsApp" aria-label="Inquire via WhatsApp for ${safeName}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.031 2C6.495 2 2 6.495 2 12.031c0 1.831.498 3.548 1.365 5.027L2 22l5.085-1.334a10.007 10.007 0 0 0 4.946 1.365c5.536 0 10.031-4.495 10.031-10.031C22.062 6.495 17.567 2 12.031 2zm5.733 14.156c-.238.673-1.18 1.258-1.636 1.306-.437.046-.99.072-3.14-.817-2.748-1.135-4.52-3.92-4.656-4.103-.136-.183-1.113-1.482-1.113-2.827 0-1.345.703-2.008.953-2.28.24-.263.535-.33.714-.33.178 0 .357.002.513.01.166.009.387-.063.606.463.226.541.77 1.88.837 2.018.067.137.112.3.022.48-.09.18-.135.292-.268.45-.134.156-.282.35-.403.47-.134.135-.274.281-.118.549.157.268.697 1.15 1.494 1.86 1.025.914 1.89 1.198 2.158 1.332.268.134.425.112.582-.068.157-.18.67-.78.849-1.048.179-.268.357-.223.603-.134.246.09 1.562.736 1.83.87.268.134.446.201.513.313.067.112.067.647-.171 1.32z"/></svg>
          <span>WhatsApp</span>
        </button>
        <button class="btn-action btn-card-em" onclick="contactEmail(${p.id}, '${safeName}')" title="Inquire via Email" aria-label="Inquire via Email for ${safeName}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
          <span>Email</span>
        </button>
      </div>
    </article>
  `;
}

// ── Update Dynamic Category Counts ────────────────────────────
function updateCategoryCounts() {
  const counts = {
    all: allProjects.length,
    fullstack: 0,
    ai: 0,
    cyber: 0,
    c: 0,
    react: 0,
    python: 0,
    mobile: 0,
    business: 0,
    tools: 0
  };

  allProjects.forEach(p => {
    getProjectCategory(p).forEach(cat => {
      if (counts[cat] !== undefined) counts[cat]++;
    });
  });

  document.querySelectorAll('.filter-btn').forEach(btn => {
    const key = btn.dataset.filter;
    const badge = btn.querySelector('.filter-count');
    if (badge && counts[key] !== undefined) {
      badge.textContent = counts[key];
    }
  });
}

// ── Render Filtered, Sorted & Paginated Projects ──────────────
function applyFiltersAndRender(scrollIntoView = false) {
  const box        = document.getElementById('projectList');
  const countEl    = document.getElementById('projectCount');
  const resetBtn   = document.getElementById('resetFilters');
  const clearInput = document.getElementById('clearSearchInput');
  const pagBar     = document.getElementById('paginationBar');
  if (!box) return;

  const trimmedQuery = currentQuery.trim();
  const isFiltered   = currentFilter !== 'all' || trimmedQuery.length > 0 || currentSort !== 'id-asc';
  if (resetBtn) resetBtn.style.display = isFiltered ? 'inline-flex' : 'none';
  if (clearInput) clearInput.classList.toggle('visible', trimmedQuery.length > 0);

  const filtered = allProjects.filter(p => {
    const cats = getProjectCategory(p);
    if (currentFilter !== 'all' && !cats.includes(currentFilter)) {
      return false;
    }
    if (trimmedQuery) {
      const q = trimmedQuery.toLowerCase();
      const catText = cats.map(c => catLabels[c] || c).join(' ').toLowerCase();
      const match =
        String(p.id) === q ||
        `#${p.id}` === q ||
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.frontend && p.frontend.toLowerCase().includes(q)) ||
        (p.backend && p.backend.toLowerCase().includes(q)) ||
        (p.db_used && p.db_used.toLowerCase().includes(q)) ||
        (p.source && p.source.toLowerCase().includes(q)) ||
        (p.visibility && p.visibility.toLowerCase().includes(q)) ||
        catText.includes(q);
      if (!match) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (currentSort === 'name-asc')  return a.name.localeCompare(b.name);
    if (currentSort === 'name-desc') return b.name.localeCompare(a.name);
    if (currentSort === 'id-desc')   return b.id - a.id;
    return a.id - b.id;
  });

  const totalMatches = filtered.length;
  const totalPages   = Math.max(1, Math.ceil(totalMatches / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  const startIdx  = (currentPage - 1) * PAGE_SIZE;
  const endIdx    = Math.min(startIdx + PAGE_SIZE, totalMatches);
  const pageItems = filtered.slice(startIdx, endIdx);

  if (countEl) {
    if (totalMatches === 0) {
      countEl.textContent = `Showing 0 of ${allProjects.length} projects`;
    } else {
      countEl.textContent = `Showing ${startIdx + 1}–${endIdx} of ${totalMatches} matching projects (Total: ${allProjects.length})`;
    }
  }

  box.classList.add('is-transitioning');

  if (totalMatches === 0) {
    box.innerHTML = `
      <div class="empty-state" role="status">
        <div class="empty-icon" aria-hidden="true">🔍</div>
        <h3 class="empty-title">No matching projects found</h3>
        <p class="empty-desc">No software projects matched "${escapeHtml(trimmedQuery)}". Try another keyword, tech stack, or clear your filters.</p>
        <button class="btn-primary" type="button" onclick="resetAllFilters()">Clear All Filters</button>
      </div>
    `;
    if (pagBar) pagBar.style.display = 'none';
  } else {
    box.innerHTML = pageItems.map(p => renderProjectCard(p, false)).join('');
    renderPagination(totalMatches, totalPages, startIdx + 1, endIdx);
  }

  requestAnimationFrame(() => {
    box.classList.remove('is-transitioning');
  });

  if (scrollIntoView) {
    const anchor = document.getElementById('projects');
    if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ── Pagination Renderer ───────────────────────────────────────
function renderPagination(totalMatches, totalPages, startNum, endNum) {
  const pagBar  = document.getElementById('paginationBar');
  const pagInfo = document.getElementById('paginationInfo');
  const pagCtrl = document.getElementById('paginationControls');
  if (!pagBar || !pagInfo || !pagCtrl) return;

  pagBar.style.display = 'flex';
  pagInfo.innerHTML = `Page <strong>${currentPage}</strong> of <strong>${totalPages}</strong> · Showing <strong>${startNum}–${endNum}</strong> of <strong>${totalMatches}</strong> projects`;

  const pages = buildPageNumbers(currentPage, totalPages);
  let html = `
    <button type="button" class="page-btn" onclick="goToPage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''} aria-label="Previous page">
      ← Prev
    </button>
  `;

  pages.forEach(item => {
    if (item === '...') {
      html += `<span class="page-ellipsis" aria-hidden="true">…</span>`;
    } else {
      const active = item === currentPage;
      html += `
        <button type="button" class="page-btn ${active ? 'active' : ''}" onclick="goToPage(${item})" ${active ? 'aria-current="page"' : ''} aria-label="Page ${item}">
          ${item}
        </button>
      `;
    }
  });

  html += `
    <button type="button" class="page-btn" onclick="goToPage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Next page">
      Next →
    </button>
  `;

  pagCtrl.innerHTML = html;
}

function buildPageNumbers(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end   = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

function goToPage(page) {
  currentPage = page;
  applyFiltersAndRender(true);
}

// ── Grid / List View Switcher ─────────────────────────────────
function setViewMode(mode) {
  currentView = mode === 'list' ? 'list' : 'grid';
  localStorage.setItem('spvm3_view', currentView);

  const list = document.getElementById('projectList');
  if (list) list.classList.toggle('list-view', currentView === 'list');

  document.querySelectorAll('.view-btn').forEach(btn => {
    const isActive = btn.dataset.view === currentView;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

// ── Contact Actions ──────────────────────────────────────────
function contactWhatsApp(id, name) {
  logContact(id, 'whatsapp');
  const msg = encodeURIComponent(`Hi Sanjay, I am interested in your project: "${name}" (#${id}) from Sanjay Project Hub.`);
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank', 'noopener,noreferrer');
}

function contactEmail(id, name) {
  logContact(id, 'email');
  const subject = encodeURIComponent(`Inquiry for project: ${name} (#${id})`);
  const body    = encodeURIComponent(`Hi Sanjay,\n\nI am interested in your project "${name}" (#${id}) on Sanjay Project Hub.\nPlease share the source code details, setup instructions, and pricing.\n\nThank you!`);
  window.open(`https://mail.google.com/mail/?view=cm&to=${CONTACT_EMAIL}&su=${subject}&body=${body}`, '_blank', 'noopener,noreferrer');
}

async function logContact(id, method) {
  try {
    await apiFetch('/api/contact', {
      method: 'POST',
      body: JSON.stringify({ project_id: id, method })
    });
  } catch (_) {
    // Non-critical telemetry
  }
}

// ── Copy Project Details / Title ──────────────────────────────
function copyProjectDetails(id, btn) {
  const project = allProjects.find(p => p.id === id);
  if (!project) return;
  const cats = getProjectCategory(project).map(c => catLabels[c] || c).join(', ');
  const text = `#${project.id} ${project.name}\n${project.description}\nCategories: ${cats}\nFrontend: ${project.frontend} | Backend: ${project.backend} | Database: ${project.db_used}\nPortfolio: ${PORTFOLIO_URL} | WhatsApp: +91 8123981877`;
  writeToClipboard(text, btn);
}

function copyProjectName(name, btn) {
  writeToClipboard(name, btn);
}

function writeToClipboard(text, btn) {
  const label   = btn ? btn.querySelector('.copy-lbl') : null;
  const oldText = label ? label.textContent : 'Copy';

  function onSuccess() {
    if (btn) btn.classList.add('copied');
    if (label) label.textContent = 'Copied!';
    setTimeout(() => {
      if (btn) btn.classList.remove('copied');
      if (label) label.textContent = oldText;
    }, 2000);
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onSuccess).catch(() => fallbackCopy(text, onSuccess));
  } else {
    fallbackCopy(text, onSuccess);
  }
}

function fallbackCopy(text, onSuccess) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (ok && onSuccess) onSuccess();
  } catch (_) { /* copy unavailable */ }
}

// ── Reset Filters ─────────────────────────────────────────────
function resetAllFilters() {
  currentFilter = 'all';
  currentQuery  = '';
  currentSort   = 'id-asc';
  currentPage   = 1;

  const searchInput = document.getElementById('projectSearch');
  if (searchInput) searchInput.value = '';

  const sortSelect = document.getElementById('projectSort');
  if (sortSelect) sortSelect.value = 'id-asc';

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === 'all');
  });

  applyFiltersAndRender();
}

// ── Jump to Specific Project from Featured Section ────────────
function focusCatalogProject(query) {
  currentFilter = 'all';
  currentQuery  = String(query);
  currentSort   = 'id-asc';
  currentPage   = 1;

  const searchInput = document.getElementById('projectSearch');
  if (searchInput) searchInput.value = currentQuery;

  const sortSelect = document.getElementById('projectSort');
  if (sortSelect) sortSelect.value = 'id-asc';

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === 'all');
  });

  applyFiltersAndRender(true);
}

// ── Theme Switcher ────────────────────────────────────────────
function initTheme() {
  const saved = localStorage.getItem('spvm3_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);

  const toggleBtn = document.getElementById('themeToggle');
  if (toggleBtn) toggleBtn.onclick = toggleTheme;
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next    = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('spvm3_theme', next);
  updateThemeIcon(next);
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('themeIcon');
  if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ── Scroll Progress, Sticky Header & Mobile Drawer ────────────
function initNavigationAndScroll() {
  const header      = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  const bttBtn      = document.getElementById('backToTop');
  const menuBtn     = document.getElementById('mobileMenuBtn');
  const drawer      = document.getElementById('mobileDrawer');

  if (menuBtn && drawer) {
    menuBtn.onclick = () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('scrolled', scrollY > 15);

    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (progressBar) progressBar.style.width = ((scrollY / (docHeight || 1)) * 100) + '%';

    if (bttBtn) bttBtn.classList.toggle('visible', scrollY > 320);
  }, { passive: true });

  if (bttBtn) {
    bttBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
}

// ── Cookie Banner ─────────────────────────────────────────────
function initCookieBanner() {
  const banner = document.getElementById('cookieBanner');
  const okBtn  = document.getElementById('cookieOk');
  if (!banner) return;

  if (!localStorage.getItem('spvm3_cookie_ack')) {
    banner.style.display = 'flex';
  }
  if (okBtn) {
    okBtn.addEventListener('click', () => {
      banner.style.display = 'none';
      localStorage.setItem('spvm3_cookie_ack', 'true');
    });
  }
}

// ── FAQ Accordion ─────────────────────────────────────────────
function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-question');
    if (q) {
      q.addEventListener('click', () => {
        const isOpen = item.classList.contains('active');
        document.querySelectorAll('.faq-item').forEach(other => other.classList.remove('active'));
        if (!isOpen) item.classList.add('active');
      });
    }
  });
}

// ── Contact Inquiry Composer ──────────────────────────────────
function sendCustomInquiry(channel) {
  const name    = (document.getElementById('inqName')?.value || '').trim();
  const topic   = (document.getElementById('inqTopic')?.value || 'Project Inquiry').trim();
  const message = (document.getElementById('inqMessage')?.value || '').trim();

  const composed = `Hi Sanjay,${name ? ` my name is ${name}.` : ''}\nTopic: ${topic}\n${message || 'I would like to inquire about a project from Sanjay Project Hub.'}`;

  if (channel === 'email') {
    const subject = encodeURIComponent(`Sanjay Project Hub – ${topic}`);
    const body    = encodeURIComponent(composed);
    window.open(`https://mail.google.com/mail/?view=cm&to=${CONTACT_EMAIL}&su=${subject}&body=${body}`, '_blank', 'noopener,noreferrer');
  } else {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(composed)}`, '_blank', 'noopener,noreferrer');
  }
}

// ── Policy & Introduction Modals ──────────────────────────────
const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    body: `
      <h4>Information We Collect</h4>
      <p>Sanjay Project Hub respects your privacy. We only store essential browser preferences locally on your machine (such as your chosen light/dark theme, view layout, and cookie acknowledgment). We do not collect personal browsing history or sell your personal data to third parties.</p>
      <h4>Direct Communication</h4>
      <p>When you contact us through WhatsApp or Email, your message and contact details are used solely to fulfill your project inquiry, provide technical consultation, and deliver software updates.</p>
      <h4>Third-Party Services</h4>
      <p>Our website is hosted on Vercel. Essential infrastructure performance telemetry may be logged in accordance with standard hosting security practices.</p>
    `
  },
  terms: {
    title: 'Terms of Service',
    body: `
      <h4>Software Licensing</h4>
      <p>All software solutions, repositories, and documentation available through Sanjay Project Hub are authored and maintained by Sanjay Project Hub and Sanjay G L.</p>
      <h4>Permitted Use</h4>
      <p>Source code acquired from Sanjay Project Hub is delivered for educational, personal, research, or agreed commercial deployment purposes as specified during consultation.</p>
      <h4>Consultation &amp; Customization</h4>
      <p>Custom software features, architecture integrations, or deployment on private infrastructure are provided under agreed terms via direct developer consultation.</p>
    `
  },
  refund: {
    title: 'Refund & Delivery Policy',
    body: `
      <h4>Pricing on Request</h4>
      <p>Pricing is available on request via WhatsApp (+91 8123981877) or Email (sanjaygl3006@gmail.com). Source code, documentation and deployment assistance are included with every project package.</p>
      <h4>Delivery Timeline</h4>
      <p>Delivery is provided within minutes after inquiry verification through a secure ZIP transfer or private download link.</p>
      <h4>Refunds &amp; Support</h4>
      <p>Because software deliverables include complete source code and technical documentation, inquiries are verified prior to transfer. If you encounter any technical bug or setup difficulty, Sanjay G L provides dedicated setup help, code adjustments, and deployment assistance to ensure the application runs smoothly on your target environment.</p>
    `
  },
  intro: {
    title: 'Welcome to Sanjay Project Hub',
    body: `
      <h4>Platform Overview</h4>
      <p>Built by <strong>Sanjay G L</strong> (<a href="https://sanjaygl.vercel.app/" target="_blank" rel="noopener noreferrer" style="color:var(--brand-blue);">sanjaygl.vercel.app</a>) in Shivamogga, Karnataka, India, Sanjay Project Hub showcases <strong>135 software &amp; AI solutions</strong> (46 online repositories, 84 local system builds, and 5 additional tools) across Full-Stack Development, AI &amp; Machine Learning, Cybersecurity &amp; Digital Forensics, C &amp; Systems Programming, React &amp; TypeScript, Python &amp; FastAPI, Desktop/Mobile Apps, and Business Automation.</p>
      <h4>What Every Project Includes</h4>
      <p>Every listed solution comes with complete uncompiled source code, README setup instructions, dependency manifests, database schemas, and direct developer support via WhatsApp or Email.</p>
      <h4>How to Explore</h4>
      <p>Use the live discovery toolbar to search by project ID, name, language, framework, or database, filter across 9+ technical categories, switch between Grid and List layouts, and copy project specifications in one click.</p>
    `
  }
};

function openPolicyModal(type) {
  const modal = document.getElementById('policyModal');
  const title = document.getElementById('modalTitle');
  const body  = document.getElementById('modalBody');
  const data  = POLICIES[type];
  if (!modal || !data) return;

  if (title) title.textContent = data.title;
  if (body)  body.innerHTML = data.body;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closePolicyModal() {
  const modal = document.getElementById('policyModal');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function closeModalOnBackdrop(e) {
  if (e.target && e.target.id === 'policyModal') {
    closePolicyModal();
  }
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePolicyModal();
});

// ── Master Public Init ────────────────────────────────────────
let _initialized = false;

async function renderPublic() {
  if (_initialized) return;
  _initialized = true;

  initTheme();
  initNavigationAndScroll();
  initCookieBanner();
  initFAQ();

  const savedView = localStorage.getItem('spvm3_view') || 'grid';
  setViewMode(savedView);

  if (API !== null) {
    try {
      const data = await apiFetch('/api/projects');
      if (Array.isArray(data) && data.length > 0) {
        allProjects = data;
      }
    } catch (_) {
      // Fallback to embedded isomorphic dataset
    }
  }

  if (!allProjects || allProjects.length === 0) {
    allProjects = window.PROJECTS_DATA || [];
  }

  const totalCountEl = document.getElementById('totalCount');
  if (totalCountEl && !totalCountEl.dataset.masterTotal) {
    totalCountEl.textContent = `${allProjects.length}+`;
  }

  if (document.getElementById('projectList')) {
    updateCategoryCounts();
    applyFiltersAndRender(false);
  }

  const searchInput = document.getElementById('projectSearch');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentQuery = e.target.value;
      currentPage  = 1;
      applyFiltersAndRender(false);
    });
  }

  const clearInput = document.getElementById('clearSearchInput');
  if (clearInput && searchInput) {
    clearInput.addEventListener('click', () => {
      searchInput.value = '';
      currentQuery = '';
      currentPage  = 1;
      applyFiltersAndRender(false);
      searchInput.focus();
    });
  }

  const sortSelect = document.getElementById('projectSort');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      currentPage = 1;
      applyFiltersAndRender(false);
    });
  }

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter || 'all';
      currentPage   = 1;
      applyFiltersAndRender(false);
    });
  });

  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => setViewMode(btn.dataset.view));
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderPublic);
  } else {
    renderPublic();
  }
}
