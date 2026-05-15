// ═══════════════════════════════════════════════════════════════════════════
//  HealthBridge MedCoder Pro — popup.js  v2.0
//  Integrates ICD-11 & NAMASTE (AYUSH TM2) via live backend API
// ═══════════════════════════════════════════════════════════════════════════

const API = 'http://localhost:3001';

// ── State ─────────────────────────────────────────────────────────────────
let authToken = null;
let loggedInUser = null;
let searchMode = 'live';   // 'live' | 'offline'
let xrefMode = 'icd-to-namaste'; // or 'namaste-to-icd'
let activeSysPill = 'all';
let activeCategory = '';
let apiOnline = false;
let allClients = [];

// ── DOM References ─────────────────────────────────────────────────────────
const apiStatusDot = document.getElementById('api-status');
const apiLabel = document.getElementById('api-label');
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

// Search tab
const modeLive = document.getElementById('mode-live');
const modeOffline = document.getElementById('mode-offline');
const symptomInput = document.getElementById('symptom-input');
const searchBtn = document.getElementById('search-btn');
const searchResults = document.getElementById('search-results');
const modeHint = document.getElementById('mode-hint');
const sysPills = document.querySelectorAll('#system-pills .pill');

// NAMASTE tab
const namasteSystem = document.getElementById('namaste-system');
const namasteSearch = document.getElementById('namaste-search');
const namasteList = document.getElementById('namaste-list');
const namasteStats = document.getElementById('namaste-stats');
const catPillsContainer = document.getElementById('cat-pills');

// Cross-Ref tab
const xrefInput = document.getElementById('xref-input');
const xrefBtn = document.getElementById('xref-btn');
const xrefResults = document.getElementById('xref-results');
const xrefDirection = document.getElementById('xref-direction');
const xrefSwapBtn = document.getElementById('xref-swap');

// Clients tab
const authNotice = document.getElementById('auth-notice');
const docEmail = document.getElementById('doc-email');
const docPass = document.getElementById('doc-pass');
const loginBtn = document.getElementById('login-btn');
const authError = document.getElementById('auth-error');
const clientsPanel = document.getElementById('clients-panel');
const loggedInName = document.getElementById('logged-in-name');
const logoutBtn = document.getElementById('logout-btn');
const clientsList = document.getElementById('clients-list');
const clientFilter = document.getElementById('client-filter');

// ── API Health Check ───────────────────────────────────────────────────────
async function checkApi() {
    try {
        const r = await fetch(`${API}/api/health`, { signal: AbortSignal.timeout(3000) });
        if (r.ok) {
            apiOnline = true;
            apiStatusDot.className = 'status-dot status-online';
            apiStatusDot.title = 'API online ✓';
            apiLabel.textContent = 'online';
        } else { throw new Error(); }
    } catch {
        apiOnline = false;
        apiStatusDot.className = 'status-dot status-offline';
        apiStatusDot.title = 'API offline — symptom search falls back to offline data';
        apiLabel.textContent = 'offline';
    }
}
checkApi();

// ── Tab Routing ────────────────────────────────────────────────────────────
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tabContents.forEach(c => c.classList.remove('active'));
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        document.getElementById(`tab-${tab.dataset.tab}-content`).classList.add('active');
        // Lazy-load NAMASTE list on first open
        if (tab.dataset.tab === 'namaste' && namasteList.querySelector('.spinner')) {
            loadNamasteFromApi();
        }
    });
});

// ══════════════════════════════════════════════════════════════════════════
//  TAB 1 — SEARCH (Live API + Offline fallback)
// ══════════════════════════════════════════════════════════════════════════

// Mode toggle
modeLive.addEventListener('click', () => {
    searchMode = 'live';
    modeLive.classList.add('active');
    modeOffline.classList.remove('active');
    if (modeHint) modeHint.innerHTML = `Mode: <strong>Live API</strong>`;
});
modeOffline.addEventListener('click', () => {
    searchMode = 'offline';
    modeOffline.classList.add('active');
    modeLive.classList.remove('active');
    if (modeHint) modeHint.innerHTML = `Mode: <strong>Offline</strong>`;
});

// System filter pills
sysPills.forEach(p => {
    p.addEventListener('click', () => {
        sysPills.forEach(x => x.classList.remove('active'));
        p.classList.add('active');
        activeSysPill = p.dataset.sys;
    });
});

// Trigger search
searchBtn.addEventListener('click', () => doSearch());
symptomInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });

async function doSearch() {
    const q = symptomInput.value.trim();
    if (!q) return;

    searchBtn.classList.add('loading');
    searchBtn.textContent = '…';

    if (searchMode === 'live' && apiOnline) {
        await liveSearch(q);
    } else {
        offlineSearch(q);
    }

    searchBtn.classList.remove('loading');
    searchBtn.textContent = 'Search';
}

// ── Live API Search ────────────────────────────────────────────────────────
async function liveSearch(q) {
    searchResults.innerHTML = `<div class="results-loading"><div class="spinner" style="margin:0"></div> Querying API…</div>`;

    try {
        const sys = activeSysPill === 'all' ? 'all' : activeSysPill;
        const url = `${API}/api/medical-codes?q=${encodeURIComponent(q)}&system=${sys}&limit=20`;
        const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
        const data = await res.json();

        if (!data.results || data.results.length === 0) {
            searchResults.innerHTML = `<div class="no-results">No codes found for "<strong>${escHtml(q)}</strong>".<br/>Try a different term or switch to Offline mode.</div>`;
            return;
        }
        renderApiResults(data.results, q);
    } catch (err) {
        // Fallback to offline
        searchResults.innerHTML = `<div class="no-results" style="color:var(--accent3);">⚠ API error — showing offline results</div>`;
        offlineSearch(q, true);
    }
}

function renderApiResults(results, q) {
    // Separate ICD-11 and NAMASTE results
    const icds = results.filter(r => r.system === 'ICD-11');
    const namaste = results.filter(r => r.system !== 'ICD-11');

    // Build a map: icd_equivalent → namaste entries (from the NAMASTE results themselves)
    const icdToNamaste = {};
    namaste.forEach(n => {
        if (n.icd_equivalent) {
            if (!icdToNamaste[n.icd_equivalent]) icdToNamaste[n.icd_equivalent] = [];
            icdToNamaste[n.icd_equivalent].push(n);
        }
    });

    // If filtering by a non-ICD system, show NAMASTE results first
    if (activeSysPill !== 'all' && activeSysPill !== 'ICD-11') {
        const cards = namaste.map(n => renderNamasteResultCard(n, true)).join('');
        searchResults.innerHTML = cards || `<div class="no-results">No NAMASTE codes found.</div>`;
        return;
    }

    // Default: show ICD-11 cards with mapped NAMASTE inline, then remaining NAMASTE
    const icdCards = icds.map(icd => {
        const mapped = icdToNamaste[icd.code] || [];
        return renderIcdCard(icd, mapped, true);
    }).join('');

    // Show standalone NAMASTE cards not linked to the query's ICD results
    const standaloneNamaste = namaste.filter(n => !icds.find(i => i.code === n.icd_equivalent));
    const namasteCards = standaloneNamaste.map(n => renderNamasteResultCard(n, true)).join('');

    searchResults.innerHTML = icdCards + namasteCards
        || `<div class="no-results">No results found.</div>`;
}

// ── Offline Search ─────────────────────────────────────────────────────────
function offlineSearch(query, append = false) {
    const q = query.toLowerCase().trim();
    if (!q) return;
    const words = q.split(/\s+/);
    const results = [];

    for (const entry of SYMPTOM_ICD_MAP) {
        let score = 0;
        for (const kw of entry.keywords) {
            if (kw === q) { score = Math.max(score, 100); break; }
            if (q.startsWith(kw) || kw.startsWith(q)) score = Math.max(score, 90);
            if (q.includes(kw) || kw.includes(q)) score = Math.max(score, 78);
            const kwW = kw.split(/\s+/);
            const matches = words.filter(w => kwW.some(k => k.includes(w) || w.includes(k)));
            if (matches.length) score = Math.max(score, 60 * (matches.length / words.length));
        }
        if (score > 0) results.push({ entry, score });
    }
    results.sort((a, b) => b.score - a.score);
    const top = results.slice(0, 8).map(({ entry, score }) => ({
        ...entry,
        confidence: score >= 90 ? 'exact' : score >= 78 ? 'high' : score >= 60 ? 'medium' : 'low',
    }));

    if (!top.length) {
        if (!append) searchResults.innerHTML = `<div class="no-results">No matching codes found. Try a different term.</div>`;
        return;
    }

    const html = top.map(r => {
        const ayushMatches = ICD_TO_AYUSH[r.icd_code] || [];
        const mapped = ayushMatches.map(a => ({
            code: a.code, name: a.name, system: a.system, description: a.description,
        }));
        return renderIcdCard(
            { code: r.icd_code, name: r.icd_name, category: r.icd_chapter, description: r.icd_description, system: 'ICD-11' },
            mapped, false, r.confidence
        );
    }).join('');

    if (append) {
        searchResults.innerHTML += html;
    } else {
        searchResults.innerHTML = html;
    }
}

// ── Card Renderers ─────────────────────────────────────────────────────────
function renderIcdCard(icd, namasteList = [], isLive = false, confidence = null) {
    const sysCls = 'sys-icd11';
    const confBadge = confidence
        ? `<span class="confidence-badge conf-${confidence}">${confidence}</span>`
        : '';

    const namaste = namasteList.map(n =>
        `<span class="ayush-tag ${tagClass(n.system)}" title="${escHtml(n.description || '')}">${escHtml(n.code)} · ${escHtml(n.name)}</span>`
    ).join('');

    const namasteSection = namasteList.length
        ? `<div class="ayush-mappings">
             <div class="ayush-label">🌿 NAMASTE / AYUSH Mappings (${namasteList.length})</div>
             <div class="ayush-tags">${namaste}</div>
           </div>`
        : '';

    const liveTag = isLive ? `<span style="font-size:9px;color:var(--accent3);margin-left:3px;">⚡ live</span>` : '';

    return `
    <div class="icd-card">
      <div class="icd-card-top">
        <div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="icd-code-badge">${escHtml(icd.code)}</span>
            <span class="system-badge ${sysCls}">ICD-11</span>
            ${confBadge}
            ${liveTag}
          </div>
          <div class="icd-name" style="margin-top:4px;">${escHtml(icd.name)}</div>
          <div class="icd-chapter">${escHtml(icd.category || '')}</div>
        </div>
      </div>
      <div class="icd-desc">${escHtml(icd.description || '')}</div>
      ${namasteSection}
      <div class="card-actions">
        <button class="card-btn" onclick="copyCode('${escHtml(icd.code)}', this)">📋 Copy Code</button>
        <button class="card-btn" onclick="copyFull('${escHtml(icd.code)}','${escHtml(icd.name)}', this)">📄 Copy Full</button>
        ${icd.source_url ? `<a href="${escHtml(icd.source_url)}" target="_blank" class="card-btn" style="text-decoration:none;display:inline-flex;align-items:center;">🔗 WHO</a>` : ''}
      </div>
    </div>`;
}

function renderNamasteResultCard(n, isLive = false) {
    const nameSystemCls = tagClass(n.system);
    const sysClass = `sys-${n.system?.toLowerCase().replace(/[\s&]+/g, '-') || 'other'}`;
    const liveTag = isLive ? `<span style="font-size:9px;color:var(--accent3);margin-left:3px;">⚡ live</span>` : '';

    const icdEq = n.icd_equivalent
        ? `<div class="icd-equiv"><span>ICD-11:</span><span class="icd-equiv-badge">${escHtml(n.icd_equivalent)}</span></div>`
        : '';

    return `
    <div class="namaste-card">
      <div class="namaste-card-top">
        <span class="namaste-code-badge ${nameSystemCls}">${escHtml(n.code)}</span>
        <span class="namaste-card-name">${escHtml(n.name)}</span>
        ${liveTag}
      </div>
      <div class="namaste-card-cat">${escHtml(n.system)} · ${escHtml(n.category || '')}</div>
      <div class="namaste-card-desc">${escHtml(n.description || '')}</div>
      ${icdEq}
      <div class="card-actions">
        <button class="card-btn" onclick="copyCode('${escHtml(n.code)}', this)">📋 Copy Code</button>
        ${n.source_url ? `<a href="${escHtml(n.source_url)}" target="_blank" class="card-btn" style="text-decoration:none;display:inline-flex;align-items:center;">🔗 Source</a>` : ''}
      </div>
    </div>`;
}

// ── Copy Helpers ───────────────────────────────────────────────────────────
function copyCode(code, btn) {
    navigator.clipboard.writeText(code).then(() => {
        const orig = btn.textContent;
        btn.textContent = '✓ Copied!';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = orig; btn.classList.remove('copied'); }, 1500);
    });
}

function copyFull(code, name, btn) {
    navigator.clipboard.writeText(`${code} — ${name}`).then(() => {
        const orig = btn.textContent;
        btn.textContent = '✓ Copied!';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = orig; btn.classList.remove('copied'); }, 1500);
    });
}

// ══════════════════════════════════════════════════════════════════════════
//  TAB 2 — NAMASTE Browse (live from API)
// ══════════════════════════════════════════════════════════════════════════
let namasteDebounce = null;
let activeNamasteCat = '';

async function loadNamasteFromApi() {
    const sys = namasteSystem.value;
    const q = namasteSearch.value.trim();

    // Build category filter pills from API stats (only once)
    if (!catPillsContainer.hasChildNodes()) {
        loadNamasteCategories();
    }

    namasteList.innerHTML = `<div class="spinner"></div>`;

    try {
        const params = new URLSearchParams({ system: sys || 'all', limit: 80, offset: 0 });
        if (q) params.set('q', q);
        if (activeNamasteCat) params.set('category', activeNamasteCat);

        // Filter to non-ICD11 only in the frontend since API returns all
        const res = await fetch(`${API}/api/medical-codes?${params}`, { signal: AbortSignal.timeout(6000) });
        const data = await res.json();

        const ayushOnly = data.results.filter(r => r.system !== 'ICD-11');

        namasteStats.textContent = `Showing ${ayushOnly.length} of ${data.total} NAMASTE codes`;

        if (!ayushOnly.length) {
            namasteList.innerHTML = `<div class="no-results">No NAMASTE codes match your filter.</div>`;
            return;
        }

        namasteList.innerHTML = ayushOnly.map(n => renderNamasteCard(n)).join('');

    } catch (err) {
        // fallback to offline data.js data
        namasteList.innerHTML = '';
        const sys = namasteSystem.value;
        const q = namasteSearch.value.toLowerCase();
        const filtered = AYUSH_CODES.filter(a => {
            if (sys && a.system !== sys) return false;
            if (q && !a.name.toLowerCase().includes(q) && !a.code.toLowerCase().includes(q)) return false;
            return true;
        });
        namasteStats.textContent = `Showing ${filtered.length} offline NAMASTE codes`;
        namasteList.innerHTML = filtered.map(a => renderNamasteCard({
            code: a.code, name: a.name, system: a.system, category: a.category,
            description: a.description, icd_equivalent: a.icdEquivalent, source_url: null
        })).join('') || `<div class="no-results">No codes found.</div>`;
    }
}

async function loadNamasteCategories() {
    try {
        const res = await fetch(`${API}/api/medical-codes/stats`, { signal: AbortSignal.timeout(4000) });
        const data = await res.json();

        // Only show categories that contain NAMASTE (non-ICD11) codes
        const ayushCats = data.categories.slice(0, 8); // top 8

        const allPill = document.createElement('button');
        allPill.className = 'cat-pill active';
        allPill.textContent = 'All';
        allPill.onclick = () => {
            document.querySelectorAll('.cat-pill').forEach(x => x.classList.remove('active'));
            allPill.classList.add('active');
            activeNamasteCat = '';
            loadNamasteFromApi();
        };
        catPillsContainer.appendChild(allPill);

        ayushCats.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'cat-pill';
            btn.textContent = cat.category;
            btn.title = `${cat.count} codes`;
            btn.onclick = () => {
                document.querySelectorAll('.cat-pill').forEach(x => x.classList.remove('active'));
                btn.classList.add('active');
                activeNamasteCat = cat.category;
                loadNamasteFromApi();
            };
            catPillsContainer.appendChild(btn);
        });
    } catch (_) { /* non-critical */ }
}

function renderNamasteCard(n) {
    const nameSystemCls = tagClass(n.system);
    const sysBadge = `<span class="system-badge ${sysClass(n.system)}">${escHtml(n.system)}</span>`;

    const icdEq = n.icd_equivalent
        ? `<div class="icd-equiv">
             <span>ICD-11 Equivalent:</span>
             <span class="icd-equiv-badge" onclick="triggerXref('${escHtml(n.icd_equivalent)}')" style="cursor:pointer;" title="Cross-reference this code">${escHtml(n.icd_equivalent)}</span>
           </div>`
        : '';

    return `
    <div class="namaste-card">
      <div class="namaste-card-top">
        <span class="namaste-code-badge ${nameSystemCls}">${escHtml(n.code)}</span>
        <span class="namaste-card-name">${escHtml(n.name)}</span>
      </div>
      <div class="namaste-card-cat">${escHtml(n.system)} · ${escHtml(n.category || '')}</div>
      <div class="namaste-card-desc">${escHtml(n.description || '')}</div>
      ${icdEq}
      <div class="card-actions">
        <button class="card-btn" onclick="copyCode('${escHtml(n.code)}', this)">📋 Copy</button>
        <button class="card-btn" onclick="copyFull('${escHtml(n.code)}','${escHtml(n.name)}', this)">📄 Full</button>
        ${n.source_url ? `<a href="${escHtml(n.source_url)}" target="_blank" class="card-btn" style="text-decoration:none;">🔗 NAMASTE</a>` : ''}
      </div>
    </div>`;
}

namasteSystem.addEventListener('change', () => {
    clearTimeout(namasteDebounce);
    namasteDebounce = setTimeout(loadNamasteFromApi, 100);
});
namasteSearch.addEventListener('input', () => {
    clearTimeout(namasteDebounce);
    namasteDebounce = setTimeout(loadNamasteFromApi, 320);
});

// ══════════════════════════════════════════════════════════════════════════
//  TAB 3 — Cross-Reference
// ══════════════════════════════════════════════════════════════════════════
xrefBtn.addEventListener('click', runXref);
xrefInput.addEventListener('keydown', e => { if (e.key === 'Enter') runXref(); });

xrefSwapBtn.addEventListener('click', () => {
    if (xrefMode === 'icd-to-namaste') {
        xrefMode = 'namaste-to-icd';
        xrefDirection.textContent = 'NAMASTE → ICD-11';
        xrefInput.placeholder = 'Enter NAMASTE code (e.g. AYU-001)…';
    } else {
        xrefMode = 'icd-to-namaste';
        xrefDirection.textContent = 'ICD-11 → NAMASTE';
        xrefInput.placeholder = 'Enter ICD-11 code (e.g. MG26)…';
    }
    xrefResults.innerHTML = `<div class="empty-state"><div class="empty-icon">🔗</div><p>Enter a code to cross-reference</p></div>`;
    xrefInput.value = '';
});

// Trigger from NAMASTE tab badge click
function triggerXref(icdCode) {
    // Switch to xref tab
    tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    tabContents.forEach(c => c.classList.remove('active'));
    document.getElementById('tab-xref').classList.add('active');
    document.getElementById('tab-xref-content').classList.add('active');

    xrefMode = 'icd-to-namaste';
    xrefDirection.textContent = 'ICD-11 → NAMASTE';
    xrefInput.placeholder = 'Enter ICD-11 code (e.g. MG26)…';
    xrefInput.value = icdCode;
    runXref();
}

async function runXref() {
    const code = xrefInput.value.trim().toUpperCase();
    if (!code) return;

    xrefResults.innerHTML = `<div class="results-loading"><div class="spinner" style="margin:0"></div> Looking up…</div>`;
    xrefBtn.textContent = '…';
    xrefBtn.classList.add('loading');

    try {
        if (xrefMode === 'icd-to-namaste') {
            await xrefIcdToNamaste(code);
        } else {
            await xrefNamasteToIcd(code);
        }
    } catch (err) {
        xrefResults.innerHTML = `<div class="no-results" style="color:var(--danger);">Error: ${escHtml(err.message)}</div>`;
    }

    xrefBtn.textContent = 'Look up';
    xrefBtn.classList.remove('loading');
}

async function xrefIcdToNamaste(icdCode) {
    // 1. Get the ICD code info
    const icdRes = await fetch(`${API}/api/medical-codes/${icdCode}`, { signal: AbortSignal.timeout(5000) });
    const icdData = icdRes.ok ? await icdRes.json() : null;

    // 2. Get NAMASTE codes that map to this ICD code
    const namasteRes = await fetch(`${API}/api/medical-codes?q=${icdCode}&limit=30`, { signal: AbortSignal.timeout(5000) });
    const namasteData = namasteRes.ok ? await namasteRes.json() : { results: [] };

    const mapped = namasteData.results.filter(r => r.system !== 'ICD-11' && r.icd_equivalent === icdCode);

    // Also check offline data
    const offlineMapped = (ICD_TO_AYUSH[icdCode] || []).map(a => ({
        code: a.code, name: a.name, system: a.system, description: a.description, icd_equivalent: icdCode
    }));

    // Merge (deduplicate by code)
    const seen = new Set(mapped.map(m => m.code));
    offlineMapped.forEach(m => { if (!seen.has(m.code)) { mapped.push(m); seen.add(m.code); } });

    const icdName = icdData ? icdData.name : icdCode;
    const icdDesc = icdData ? icdData.description : '';

    let html = `<div class="xref-result-card">
      <div class="xref-title">ICD-11: <span class="icd-code-badge">${escHtml(icdCode)}</span> <strong>${escHtml(icdName)}</strong></div>`;

    if (icdDesc) html += `<div class="icd-desc" style="margin-bottom:8px;">${escHtml(icdDesc)}</div>`;

    if (mapped.length === 0) {
        html += `<div class="xref-no-map">No NAMASTE/AYUSH codes mapped to <strong>${escHtml(icdCode)}</strong></div>`;
    } else {
        html += `<div class="ayush-label" style="margin-bottom:6px;">🌿 ${mapped.length} NAMASTE Mapping${mapped.length !== 1 ? 's' : ''}</div>
                 <div class="xref-items">`;
        mapped.forEach(n => {
            html += `<div class="xref-item">
              <span class="xref-item-code ${tagClass(n.system)}">${escHtml(n.code)}</span>
              <div>
                <div class="xref-item-name">${escHtml(n.name)}</div>
                <div class="xref-item-sys">${escHtml(n.system)}</div>
              </div>
              <button class="card-btn" onclick="copyCode('${escHtml(n.code)}',this)" style="flex-shrink:0;">📋</button>
            </div>`;
        });
        html += `</div>`;
    }
    html += `<div class="card-actions" style="margin-top:8px;">
               <button class="card-btn" onclick="copyCode('${escHtml(icdCode)}',this)">📋 Copy ICD</button>
               ${icdData?.source_url ? `<a href="${escHtml(icdData.source_url)}" target="_blank" class="card-btn" style="text-decoration:none;">🔗 WHO</a>` : ''}
             </div>
    </div>`;

    xrefResults.innerHTML = html;
}

async function xrefNamasteToIcd(namasteCode) {
    // 1. Get the NAMASTE code info from API
    const res = await fetch(`${API}/api/medical-codes/${namasteCode}`, { signal: AbortSignal.timeout(5000) });
    const namasteData = res.ok ? await res.json() : null;

    // 2. Get from offline data.js if not found
    let codeData = namasteData;
    if (!codeData) {
        const found = AYUSH_CODES.find(a => a.code.toUpperCase() === namasteCode);
        if (found) codeData = { code: found.code, name: found.name, system: found.system, description: found.description, icd_equivalent: found.icdEquivalent };
    }

    if (!codeData) {
        xrefResults.innerHTML = `<div class="no-results">NAMASTE code "<strong>${escHtml(namasteCode)}</strong>" not found.</div>`;
        return;
    }

    const icdEq = codeData.icd_equivalent;
    let html = `<div class="xref-result-card">
      <div class="xref-title">NAMASTE: <span class="namaste-code-badge ${tagClass(codeData.system)}">${escHtml(codeData.code)}</span> <strong>${escHtml(codeData.name)}</strong></div>
      <div class="namaste-card-cat">${escHtml(codeData.system)}</div>
      <div class="icd-desc" style="margin:6px 0;">${escHtml(codeData.description || '')}</div>`;

    if (!icdEq) {
        html += `<div class="xref-no-map">No ICD-11 equivalent mapped for <strong>${escHtml(namasteCode)}</strong></div>`;
    } else {
        // Fetch ICD info
        let icdInfo = null;
        try {
            const icdRes = await fetch(`${API}/api/medical-codes/${icdEq}`, { signal: AbortSignal.timeout(4000) });
            icdInfo = icdRes.ok ? await icdRes.json() : null;
        } catch (_) { }

        html += `<div class="ayush-label" style="margin-bottom:6px;">🏥 ICD-11 Equivalent</div>
                 <div class="xref-items">
                   <div class="xref-item">
                     <span class="xref-item-code sys-icd11">${escHtml(icdEq)}</span>
                     <div>
                       <div class="xref-item-name">${icdInfo ? escHtml(icdInfo.name) : escHtml(icdEq)}</div>
                       <div class="xref-item-sys">${icdInfo ? escHtml(icdInfo.category || '') : 'ICD-11'}</div>
                     </div>
                     <button class="card-btn" onclick="copyCode('${escHtml(icdEq)}',this)" style="flex-shrink:0;">📋</button>
                   </div>
                 </div>`;
        if (icdInfo?.description) html += `<div class="icd-desc" style="margin-top:7px;">${escHtml(icdInfo.description)}</div>`;
        if (icdInfo?.source_url) html += `<div class="card-actions" style="margin-top:7px;"><a href="${escHtml(icdInfo.source_url)}" target="_blank" class="card-btn" style="text-decoration:none;">🔗 WHO ICD-11</a></div>`;
    }

    html += `</div>`;
    xrefResults.innerHTML = html;
}

// ══════════════════════════════════════════════════════════════════════════
//  TAB 4 — Clients
// ══════════════════════════════════════════════════════════════════════════
chrome.storage.local.get(['token', 'user'], result => {
    if (result.token && result.user) {
        authToken = result.token;
        loggedInUser = result.user;
        showClientsPanel();
        loadClients();
    }
});

loginBtn.addEventListener('click', async () => {
    authError.classList.add('hidden');
    const email = docEmail.value.trim();
    const pass = docPass.value;
    if (!email || !pass) {
        authError.textContent = 'Enter email and password.';
        authError.classList.remove('hidden');
        return;
    }
    loginBtn.textContent = 'Logging in…';
    loginBtn.disabled = true;
    try {
        const res = await fetch(`${API}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: pass, userType: 'doctor' }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Login failed');
        authToken = data.token;
        loggedInUser = data.user;
        chrome.storage.local.set({ token: authToken, user: loggedInUser });
        showClientsPanel();
        loadClients();
    } catch (e) {
        authError.textContent = e.message;
        authError.classList.remove('hidden');
    } finally {
        loginBtn.textContent = 'Login';
        loginBtn.disabled = false;
    }
});

logoutBtn.addEventListener('click', () => {
    authToken = loggedInUser = null;
    chrome.storage.local.remove(['token', 'user']);
    clientsPanel.classList.add('hidden');
    authNotice.classList.remove('hidden');
    docEmail.value = docPass.value = '';
    clientsList.innerHTML = '';
    allClients = [];
});

function showClientsPanel() {
    authNotice.classList.add('hidden');
    clientsPanel.classList.remove('hidden');
    loggedInName.textContent = `Dr. ${loggedInUser.name}`;
}

async function loadClients() {
    clientsList.innerHTML = `<div class="spinner"></div>`;
    try {
        const res = await fetch(`${API}/api/clients`, {
            headers: { Authorization: `Bearer ${authToken}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        allClients = data;
        renderClients(data);
    } catch (e) {
        clientsList.innerHTML = `<div class="no-results" style="color:var(--danger);">Error: ${escHtml(e.message)}</div>`;
    }
}

clientFilter.addEventListener('input', () => {
    const q = clientFilter.value.toLowerCase();
    renderClients(allClients.filter(c =>
        c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    ));
});

function renderClients(list) {
    if (!list.length) {
        clientsList.innerHTML = `<div class="no-results">No clients found.</div>`;
        return;
    }
    clientsList.innerHTML = list.map(c => `
    <div class="client-card">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <div class="client-name">${escHtml(c.name)}</div>
        <span class="client-issues-badge">${c.issue_count} issue${c.issue_count !== 1 ? 's' : ''}</span>
      </div>
      <div class="client-meta">
        <span>📧 ${escHtml(c.email)}</span>
        ${c.age ? `<span>🎂 ${c.age} yrs</span>` : ''}
        ${c.gender ? `<span>⚧ ${escHtml(c.gender)}</span>` : ''}
        ${c.blood_group ? `<span>🩸 ${escHtml(c.blood_group)}</span>` : ''}
      </div>
    </div>`
    ).join('');
}

// ── Helpers ────────────────────────────────────────────────────────────────
function tagClass(system) {
    if (!system) return 'tag-ayurveda';
    const m = {
        'Ayurveda': 'tag-ayurveda',
        'Siddha': 'tag-siddha',
        'Unani': 'tag-unani',
        'Homeopathy': 'tag-homeopathy',
        'Yoga & Naturopathy': 'tag-yoga',
        'ICD-11': 'tag-icd11',
    };
    return m[system] || 'tag-ayurveda';
}

function sysClass(system) {
    if (!system) return 'sys-ayurveda';
    const m = {
        'Ayurveda': 'sys-ayurveda',
        'Siddha': 'sys-siddha',
        'Unani': 'sys-unani',
        'Homeopathy': 'sys-homeopathy',
        'Yoga & Naturopathy': 'sys-yoga',
        'ICD-11': 'sys-icd11',
    };
    return m[system] || 'sys-ayurveda';
}

function escHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
