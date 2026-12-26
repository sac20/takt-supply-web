/* Takt Supply — Admin Command Center Client */

let STATE = {
  data: null,
  health: null,
  activeTab: 'overview',
  roadmapDeptFilter: 'ALL'
};

const TAB_TITLES = {
  overview: 'Vista General Ejecutiva',
  departments: 'Departamentos & Roadmap Maestro',
  rfq: 'Pipeline Comercial RFQ (Google Sheets)',
  health: 'Monitor Técnico & Cumplimiento DSGVO',
  seo: 'Radar SEO B2B & Plan de Landings P2'
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}

function copyText(text, label = 'Prompt copiado al portapapeles') {
  navigator.clipboard.writeText(text).then(() => {
    showToast(`✓ ${label}`);
  }).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(`✓ ${label}`);
  });
}

function switchTab(tabId) {
  STATE.activeTab = tabId;
  document.getElementById('view-title').textContent = TAB_TITLES[tabId] || 'Takt Supply Admin';

  ['overview', 'departments', 'rfq', 'health', 'seo'].forEach((id) => {
    const sec = document.getElementById(`tab-${id}`);
    if (sec) sec.classList.toggle('hidden', id !== tabId);
  });

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    const active = btn.getAttribute('data-tab') === tabId;
    btn.className = active
      ? 'nav-tab w-full text-left px-3.5 py-2.5 rounded-md text-sm font-semibold flex items-center justify-between gap-2 transition-colors bg-[#FF6600] text-navy-950'
      : 'nav-tab w-full text-left px-3.5 py-2.5 rounded-md text-sm font-medium flex items-center justify-between gap-2 transition-colors text-slate-300 hover:bg-navy-800 hover:text-white';
  });
}

// ---------- DATA FETCHING ----------

async function refreshAll(force = false) {
  const syncEl = document.getElementById('sync-status');
  const btn = document.getElementById('btn-refresh');
  if (syncEl) syncEl.textContent = 'Sincronizando repositorio, GitHub y Google Sheets...';
  if (btn) btn.disabled = true;

  try {
    const resp = await fetch(`/api/dashboard${force ? '?refresh=1' : ''}`);
    const json = await resp.json();
    if (!json.ok) throw new Error(json.error || 'Error cargando dashboard');
    STATE.data = json;

    renderOverview();
    renderRoadmapTable();
    renderDeptChecklists();
    renderRfqSection();
    renderSeoSection();
    renderIntegrationsCards();

    const srcLabel = json.sheets.source === 'gsheets-cli-live' || json.sheets.source === 'apps-script-live'
      ? 'Google Sheets en vivo'
      : 'Caché local sincronizado';
    const timeStr = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (syncEl) syncEl.textContent = `Última actualización: ${timeStr} · Fuente Sheets: ${srcLabel}`;
    if (force) showToast('✓ Datos sincronizados correctamente');
  } catch (err) {
    if (syncEl) syncEl.textContent = `Error de sincronización: ${err.message}`;
    showToast(`Error: ${err.message}`);
  } finally {
    if (btn) btn.disabled = false;
  }

  loadHealthAudit();
}

async function loadHealthAudit() {
  const tbody = document.getElementById('health-tbody');
  if (tbody && !STATE.health) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-6 px-4 text-center font-mono text-xs text-[#475569]">Escaneando endpoints HTTPS en https://taktsupply.de ...</td></tr>`;
  }
  try {
    const resp = await fetch('/api/health');
    const json = await resp.json();
    if (json.ok && json.report) {
      STATE.health = json.report;
      renderHealthSection();
      updateHealthKpi();
    }
  } catch (_) { /* ignore */ }
}

// ---------- RENDER: OVERVIEW ----------

function renderOverview() {
  const { roadmap, departments, sheets, github } = STATE.data;
  const rfqs = sheets.rfqs || [];
  const keywords = sheets.keywords || [];
  const landings = sheets.landings || [];

  // Sidebar badges
  const doneRoadmap = roadmap.filter((r) => r.status === 'done').length;
  document.getElementById('badge-roadmap').textContent = `${doneRoadmap}/${roadmap.length}`;
  document.getElementById('badge-rfq').textContent = String(rfqs.length);
  document.getElementById('badge-seo').textContent = String(keywords.length);

  // KPI 1: Roadmap
  const pct = roadmap.length ? Math.round((doneRoadmap / roadmap.length) * 100) : 0;
  document.getElementById('kpi-roadmap-val').textContent = `${doneRoadmap}/${roadmap.length}`;
  document.getElementById('kpi-roadmap-pct').textContent = `${pct}%`;
  document.getElementById('kpi-roadmap-bar').style.width = `${pct}%`;

  // KPI 2: RFQ
  const pendingRfqs = rfqs.filter((r) => ['Recibido', 'Cotizando en DE', ''].includes(r.Estado)).length;
  const totalEur = rfqs.reduce((acc, r) => {
    const n = parseFloat(String(r.Valor_EUR || '0').replace(/[^0-9.-]/g, ''));
    return acc + (Number.isFinite(n) ? n : 0);
  }, 0);
  document.getElementById('kpi-rfq-val').textContent = String(rfqs.length);
  document.getElementById('kpi-rfq-pending').textContent = `${pendingRfqs} activas`;
  document.getElementById('kpi-rfq-eur').textContent = `Valor pipeline: EUR ${totalEur.toLocaleString('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

  // KPI 4: SEO
  const builtLandings = landings.filter((l) => l.existsEs && l.existsDe).length;
  document.getElementById('kpi-seo-val').textContent = `${keywords.length} KW`;
  document.getElementById('kpi-seo-landings').textContent = `${builtLandings}/${landings.length} landings P2`;

  // 4 Department Cards
  const deptGrid = document.getElementById('overview-depts-grid');
  deptGrid.innerHTML = departments.map((d) => {
    const pendingItems = d.checklist.filter((c) => !c.done).slice(0, 2);
    return `
      <div class="bg-white rounded-lg border border-[#D0D6DF] p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full" style="background:${esc(d.color)}"></span>
              <h3 class="font-display font-bold text-sm text-navy-900">${esc(d.name)}</h3>
            </div>
            <span class="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-navy-900 font-semibold">${d.doneCount}/${d.totalCount} (${d.progressPct}%)</span>
          </div>
          <div class="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full rounded-full" style="width:${d.progressPct}%; background:${esc(d.color)}"></div>
          </div>
          <div class="mt-3 space-y-1.5 text-xs text-[#475569]">
            ${pendingItems.length
              ? pendingItems.map((it) => `<div class="truncate">&bull; ${esc(it.text)}</div>`).join('')
              : `<div class="text-emerald-700 font-medium">&check; Backlog inicial completado</div>`}
          </div>
        </div>
        <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono">
          <span class="text-[#475569]">Skill: .agents/skills/${esc(d.skill)}</span>
          <button type="button" onclick="jumpToDepartment('${esc(d.key)}')" class="text-[#C44900] font-semibold hover:underline">Abrir &rarr;</button>
        </div>
      </div>
    `;
  }).join('');

  // Next Priority Tasks
  const nextTasks = roadmap.filter((r) => r.status !== 'done').slice(0, 5);
  const nextBox = document.getElementById('overview-next-tasks');
  nextBox.innerHTML = nextTasks.length
    ? nextTasks.map((t) => {
        const prompt = buildAntigravityPrompt(t);
        return `
          <div class="p-3 rounded border border-slate-200 bg-[#F8FAFC] flex items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-navy-900 text-white">${esc(t.id)}</span>
                <span class="font-mono text-[11px] font-semibold text-[#C44900]">${esc(t.tier)} · ${esc(t.depto)}</span>
                ${t.status === 'waiting' ? '<span class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">En espera</span>' : ''}
              </div>
              <p class="text-xs text-navy-900 font-medium mt-1.5">${esc(t.tarea)}</p>
            </div>
            <button type="button" data-prompt="${esc(prompt)}" onclick="copyText(this.getAttribute('data-prompt'))"
              class="shrink-0 px-2.5 py-1.5 rounded bg-white border border-[#D0D6DF] hover:border-navy-900 text-[11px] font-mono font-semibold text-navy-900">
              Copiar Prompt
            </button>
          </div>
        `;
      }).join('')
    : '<p class="text-xs text-emerald-700 font-semibold">¡Todo el Roadmap actual está completado!</p>';

  // GitHub Activity Box
  const ghBox = document.getElementById('overview-github-box');
  if (!github || !github.ok) {
    ghBox.innerHTML = `<p class="text-xs text-[#475569]">No se pudo consultar GitHub API en este momento.</p>`;
  } else {
    const openIssues = github.issues.filter((i) => i.state === 'open').length;
    const closedIssues = github.issues.filter((i) => i.state === 'closed').length;
    const latestRun = github.runs[0];
    ghBox.innerHTML = `
      ${github.headCommit ? `
        <div class="p-3 rounded bg-navy-950 text-white font-mono">
          <div class="flex items-center justify-between text-[11px] text-slate-400">
            <span>HEAD main (${esc(github.headCommit.sha)})</span>
            <a href="${esc(github.headCommit.url)}" target="_blank" rel="noopener noreferrer" class="text-[#FF6600] hover:underline">Commit &nearr;</a>
          </div>
          <div class="mt-1 text-xs text-slate-100 truncate">${esc(github.headCommit.message)}</div>
        </div>
      ` : ''}
      <div class="grid grid-cols-2 gap-3">
        <div class="p-3 rounded border border-slate-200 bg-[#F8FAFC]">
          <div class="font-mono text-[10px] uppercase text-[#475569]">Issues GitHub</div>
          <div class="mt-1 font-display text-lg font-extrabold text-navy-900">${closedIssues} cerrados · ${openIssues} abiertos</div>
        </div>
        <div class="p-3 rounded border border-slate-200 bg-[#F8FAFC]">
          <div class="font-mono text-[10px] uppercase text-[#475569]">GitHub Pages Deploy</div>
          <div class="mt-1 font-mono text-xs font-bold ${latestRun && latestRun.conclusion === 'success' ? 'text-emerald-700' : 'text-amber-700'}">
            ${latestRun ? `${esc(latestRun.status)} (${esc(latestRun.conclusion || 'running')})` : 'Sin datos'}
          </div>
        </div>
      </div>
      <div class="space-y-1.5 pt-1">
        ${github.issues.slice(0, 4).map((iss) => `
          <a href="${esc(iss.url)}" target="_blank" rel="noopener noreferrer"
            class="flex items-center justify-between py-1.5 px-2.5 rounded hover:bg-slate-50 border border-transparent hover:border-slate-200">
            <span class="truncate font-medium text-navy-900"><span class="font-mono text-[#475569]">#${iss.number}</span> ${esc(iss.title)}</span>
            <span class="ml-2 shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded ${iss.state === 'closed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}">${esc(iss.state.toUpperCase())}</span>
          </a>
        `).join('')}
      </div>
    `;
  }
}

function updateHealthKpi() {
  if (!STATE.health) return;
  const okCount = STATE.health.results.filter((r) => r.ok).length;
  const total = STATE.health.results.length;
  const avgMs = Math.round(STATE.health.results.reduce((a, r) => a + (r.latencyMs || 0), 0) / (total || 1));

  document.getElementById('kpi-health-val').textContent = `${okCount}/${total} OK`;
  const badge = document.getElementById('kpi-health-badge');
  badge.textContent = STATE.health.allOk ? 'DSGVO CLEAN' : 'REVISAR';
  badge.className = STATE.health.allOk
    ? 'font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700'
    : 'font-mono text-xs font-bold px-2 py-0.5 rounded bg-red-50 text-red-700';
  document.getElementById('kpi-health-sub').textContent = `Latencia media: ${avgMs} ms · 0 Cookies`;
}

// ---------- RENDER: DEPARTMENTS & ROADMAP ----------

function buildAntigravityPrompt(task) {
  return `Trabajemos en la tarea ${task.id} (${task.depto} — prioridad ${task.tier}): "${task.tarea}". Activa el skill del departamento correspondiente, revisa docs/ROADMAP.md y propón/ejecuta la implementación cumpliendo nuestras reglas ES/DE y DSGVO.`;
}

function jumpToDepartment(deptKey) {
  const map = { it: 'IT', marketing: 'Marketing', seo: 'SEO', legal: 'Legal' };
  switchTab('departments');
  setRoadmapFilter(map[deptKey] || 'ALL');
}

function setRoadmapFilter(filter) {
  STATE.roadmapDeptFilter = filter;
  document.querySelectorAll('.rfilter-btn').forEach((b) => {
    const active = b.getAttribute('data-rfilter') === filter;
    b.className = active
      ? 'rfilter-btn px-3 py-1.5 rounded text-xs font-semibold bg-navy-900 text-white'
      : 'rfilter-btn px-3 py-1.5 rounded text-xs font-semibold bg-slate-100 text-[#475569] hover:text-navy-900';
  });
  renderRoadmapTable();
}

function renderRoadmapTable() {
  if (!STATE.data) return;
  const tierFilter = document.getElementById('tier-filter-select').value;
  const deptFilter = STATE.roadmapDeptFilter;

  const rows = STATE.data.roadmap.filter((item) => {
    const matchTier = tierFilter === 'ALL' || item.tier === tierFilter;
    const matchDept = deptFilter === 'ALL' || item.depto.toLowerCase().includes(deptFilter.toLowerCase());
    return matchTier && matchDept;
  });

  const tbody = document.getElementById('roadmap-tbody');
  tbody.innerHTML = rows.map((r) => {
    const badgeCls = r.status === 'done'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : r.status === 'waiting'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-slate-100 text-slate-700 border-slate-200';
    const prompt = buildAntigravityPrompt(r);
    return `
      <tr class="hover:bg-slate-50/80">
        <td class="py-3 px-4 font-mono font-bold text-navy-900 whitespace-nowrap">${esc(r.id)}</td>
        <td class="py-3 px-4 font-mono font-semibold text-[#C44900]">${esc(r.tier)}</td>
        <td class="py-3 px-4 font-medium text-navy-900 whitespace-nowrap">${esc(r.depto)}</td>
        <td class="py-3 px-4">
          <div class="font-medium text-navy-900">${esc(r.tarea)}</div>
          <div class="text-[11px] text-[#475569] mt-0.5">${esc(r.impacto)}</div>
        </td>
        <td class="py-3 px-4 whitespace-nowrap">
          <span class="inline-block font-mono text-[11px] px-2 py-0.5 rounded border ${badgeCls}">
            ${r.issueNumber ? `<a href="https://github.com/sac20/takt-supply-web/issues/${r.issueNumber}" target="_blank" rel="noopener noreferrer" class="hover:underline">${esc(r.estadoRaw)} &nearr;</a>` : esc(r.estadoRaw)}
          </span>
        </td>
        <td class="py-3 px-4 text-right whitespace-nowrap">
          ${r.status === 'done'
            ? '<span class="font-mono text-[11px] text-emerald-700">&check; Listo</span>'
            : `<button type="button" data-prompt="${esc(prompt)}" onclick="copyText(this.getAttribute('data-prompt'))" class="px-2.5 py-1 rounded border border-[#D0D6DF] bg-white hover:border-navy-900 font-mono text-[11px] font-semibold text-navy-900">Copiar Prompt</button>`}
        </td>
      </tr>
    `;
  }).join('');
}

function renderDeptChecklists() {
  if (!STATE.data) return;
  const grid = document.getElementById('dept-checklists-grid');
  grid.innerHTML = STATE.data.departments.map((d) => `
    <div class="bg-white rounded-lg border border-[#D0D6DF] p-5 shadow-sm">
      <div class="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full" style="background:${esc(d.color)}"></span>
          <h3 class="font-display font-bold text-sm text-navy-900">${esc(d.name)}</h3>
        </div>
        <span class="font-mono text-xs text-[#475569]">${esc(d.docPath)}</span>
      </div>
      <ul class="space-y-2 text-xs">
        ${d.checklist.map((c) => `
          <li class="flex items-start gap-2 ${c.done ? 'text-slate-400 line-through' : 'text-navy-900 font-medium'}">
            <span class="font-mono mt-0.5 ${c.done ? 'text-emerald-600' : 'text-[#FF6600]'}">${c.done ? '[x]' : '[ ]'}</span>
            <span>${esc(c.text)}</span>
          </li>
        `).join('')}
      </ul>
    </div>
  `).join('');
}

// ---------- RENDER: RFQ PIPELINE ----------

const RFQ_STATES = ['Recibido', 'Cotizando en DE', 'Oferta enviada', 'Negociación', 'Ganado', 'Perdido'];

function renderRfqSection() {
  if (!STATE.data) return;
  const rfqs = STATE.data.sheets.rfqs || [];

  // Funnel stats
  const counts = {};
  RFQ_STATES.forEach((s) => { counts[s] = 0; });
  rfqs.forEach((r) => {
    const st = RFQ_STATES.includes(r.Estado) ? r.Estado : 'Recibido';
    counts[st] = (counts[st] || 0) + 1;
  });

  document.getElementById('rfq-stats-bar').innerHTML = RFQ_STATES.map((st) => `
    <div class="bg-white rounded-lg border border-[#D0D6DF] p-3.5 shadow-sm">
      <div class="font-mono text-[10px] uppercase text-[#475569] truncate">${esc(st)}</div>
      <div class="font-display text-2xl font-extrabold text-navy-900 mt-1">${counts[st] || 0}</div>
    </div>
  `).join('');

  renderRfqList();
}

function renderRfqList() {
  if (!STATE.data) return;
  const rfqs = [...(STATE.data.sheets.rfqs || [])].reverse(); // newest first
  const q = (document.getElementById('rfq-search').value || '').toLowerCase().trim();
  const stFilter = document.getElementById('rfq-status-filter').value;

  const filtered = rfqs.filter((r) => {
    const matchState = stFilter === 'ALL' || (r.Estado || 'Recibido') === stFilter;
    if (!matchState) return false;
    if (!q) return true;
    const hay = `${r.ID_RFQ} ${r.Nombre} ${r.Empresa} ${r.Email} ${r.Ciudad} ${r.Items_Resumen} ${r.Notas}`.toLowerCase();
    return hay.includes(q);
  });

  const container = document.getElementById('rfq-list');
  if (!filtered.length) {
    container.innerHTML = `<div class="bg-white rounded-lg border border-[#D0D6DF] p-8 text-center text-xs text-[#475569]">No hay solicitudes RFQ que coincidan con el filtro actual.</div>`;
    return;
  }

  container.innerHTML = filtered.map((r) => {
    const row = r._rowNumber;
    const cleanPhone = String(r.Telefono_WhatsApp || '').replace(/[^0-9]/g, '');
    const waText = encodeURIComponent(`Hola ${r.Nombre || ''}, te escribimos de Takt Supply (Leipzig, Alemania) respecto a tu solicitud ${r.ID_RFQ || ''} para ${r.Empresa || 'tu planta'}.`);
    const mailSub = encodeURIComponent(`[${r.ID_RFQ || 'RFQ'}] Cotización Takt Supply — ${r.Empresa || ''}`);
    const mailBody = encodeURIComponent(`Estimado/a ${r.Nombre || ''},\n\nHemos recibido su solicitud ${r.ID_RFQ || ''} desde taktsupply.de:\n\n${r.Items_Resumen || ''}\n\nIncoterm: ${r.Incoterm || ''}\n\nSaludos cordiales,\nSebastián Agudelo\nTakt Supply · Leipzig, Germany`);

    return `
      <div class="bg-white rounded-lg border border-[#D0D6DF] p-5 shadow-sm space-y-4">
        <div class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs font-bold px-2 py-0.5 rounded bg-navy-900 text-white">${esc(r.ID_RFQ || `Fila #${row}`)}</span>
              <span class="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-navy-900">${esc(r.Idioma || 'ES')}</span>
              <span class="font-mono text-xs text-[#475569]">${esc(r.Fecha)}</span>
              <span class="font-mono text-xs text-[#C44900] font-semibold">${esc(r.Incoterm)}</span>
            </div>
            <h3 class="font-display text-base font-bold text-navy-900 mt-2">
              ${esc(r.Empresa || 'Empresa no especificada')}
              <span class="font-sans font-normal text-sm text-[#475569]">· ${esc(r.Nombre)} (${esc(r.Ciudad || 'CO')})</span>
            </h3>
            <div class="font-mono text-xs text-[#475569] mt-0.5">
              ${esc(r.Email)} ${r.Telefono_WhatsApp && r.Telefono_WhatsApp !== '#ERROR!' ? `· ${esc(r.Telefono_WhatsApp)}` : ''}
            </div>
          </div>

          <div class="flex items-center gap-2">
            ${r.Email ? `<a href="mailto:${esc(r.Email)}?subject=${mailSub}&body=${mailBody}" class="px-3 py-1.5 rounded border border-[#D0D6DF] hover:border-navy-900 text-xs font-semibold text-navy-900">Responder Email</a>` : ''}
            ${cleanPhone ? `<a href="https://wa.me/${cleanPhone}?text=${waText}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold">WhatsApp &nearr;</a>` : ''}
          </div>
        </div>

        <!-- Requested Items -->
        <div class="bg-[#F8FAFC] rounded border border-slate-200 p-3 font-mono text-xs text-navy-900 whitespace-pre-line">${esc(r.Items_Resumen || 'Sin ítems detallados')}</div>

        <!-- Inline CRM Controls -->
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end pt-1">
          <div>
            <label class="block font-mono text-[10px] uppercase text-[#475569] mb-1">Estado Comercial</label>
            <select id="rfq-st-${row}" class="w-full text-xs border border-[#D0D6DF] rounded px-2.5 py-2 bg-white font-semibold text-navy-900">
              ${RFQ_STATES.map((st) => `<option value="${esc(st)}" ${(r.Estado || 'Recibido') === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block font-mono text-[10px] uppercase text-[#475569] mb-1">Valor Oferta (EUR)</label>
            <input type="text" id="rfq-eur-${row}" value="${esc(r.Valor_EUR || '')}" placeholder="Ej. 1450.00"
              class="w-full text-xs font-mono border border-[#D0D6DF] rounded px-2.5 py-2 bg-white" />
          </div>
          <div>
            <label class="block font-mono text-[10px] uppercase text-[#475569] mb-1">Seguimiento / Proveedor DE</label>
            <input type="text" id="rfq-note-${row}" value="${esc(r.Seguimiento || '')}" placeholder="Ej. Cotizado con distribuidor Leipzig"
              class="w-full text-xs border border-[#D0D6DF] rounded px-2.5 py-2 bg-white" />
          </div>
          <div>
            <button type="button" onclick="saveRfqRow(${row})"
              class="w-full px-3 py-2 rounded bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors">
              Guardar Cambios
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function saveRfqRow(rowNumber) {
  const estado = document.getElementById(`rfq-st-${rowNumber}`).value;
  const valorEur = document.getElementById(`rfq-eur-${rowNumber}`).value.trim();
  const seguimiento = document.getElementById(`rfq-note-${rowNumber}`).value.trim();

  try {
    const resp = await fetch('/api/rfq/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rowNumber, estado, valorEur, seguimiento })
    });
    const json = await resp.json();
    if (!json.ok) throw new Error(json.error || 'No se pudo guardar');

    // Update local memory & re-render KPIs
    STATE.data.sheets.rfqs = STATE.data.sheets.rfqs.map((r) =>
      Number(r._rowNumber) === Number(rowNumber)
        ? { ...r, Estado: estado, Valor_EUR: valorEur, Seguimiento: seguimiento }
        : r
    );
    renderOverview();
    renderRfqSection();
    showToast(json.syncedRemote
      ? `✓ Fila #${rowNumber} guardada en Google Sheets en vivo`
      : `✓ Fila #${rowNumber} guardada localmente (abre Google Sheets o configura TAKTSUPPLY_ADMIN_KEY para escritura remota directa)`);
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

async function sendTestRfq() {
  showToast('Enviando RFQ de prueba al endpoint de Apps Script...');
  try {
    const resp = await fetch('/api/rfq/test', { method: 'POST' });
    const json = await resp.json();
    if (!json.ok) throw new Error(json.error || 'Fallo en envío de prueba');
    showToast('✓ RFQ de prueba enviada a Google Apps Script');
    setTimeout(() => refreshAll(true), 1200);
  } catch (err) {
    showToast(`Error: ${err.message}`);
  }
}

// ---------- RENDER: HEALTH & DSGVO ----------

function renderHealthSection() {
  if (!STATE.health) return;
  const timeStr = new Date(STATE.health.checkedAt).toLocaleTimeString('es-CO');
  document.getElementById('health-checked-at').textContent =
    `Último escaneo en vivo contra ${STATE.health.domain}: ${timeStr} · Resultado global: ${STATE.health.allOk ? '100% ÓPTIMO' : 'ATENCIÓN REQUERIDA'}`;

  document.getElementById('health-tbody').innerHTML = STATE.health.results.map((r) => `
    <tr class="hover:bg-slate-50">
      <td class="py-3 px-4">
        <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" class="font-semibold text-navy-900 hover:text-[#C44900] hover:underline">${esc(r.label)} &nearr;</a>
        <div class="font-mono text-[11px] text-[#475569]">${esc(r.path)}</div>
      </td>
      <td class="py-3 px-4 font-mono">
        <span class="px-2 py-0.5 rounded font-bold ${r.status === 200 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}">${r.status || 'ERR'}</span>
      </td>
      <td class="py-3 px-4 font-mono text-navy-900">${r.latencyMs} ms</td>
      <td class="py-3 px-4 font-mono">
        ${r.zeroCookies ? '<span class="text-emerald-700 font-semibold">&check; 0 Cookies</span>' : '<span class="text-red-700 font-bold">Set-Cookie detectado</span>'}
      </td>
      <td class="py-3 px-4 font-mono">
        ${r.dsgvoClean ? '<span class="text-emerald-700 font-semibold">&check; 0 Fugas CDN</span>' : `<span class="text-red-700 font-bold">Fuga: ${esc((r.dsgvoLeaks || []).join(', '))}</span>`}
      </td>
      <td class="py-3 px-4 font-mono text-[11px] text-[#475569]">
        ${r.hasCanonical === null ? 'Recurso estático' : `${r.hasCanonical ? '✓ canonical' : '✗ canonical'} ${r.hasHreflang !== null ? (r.hasHreflang ? '· ✓ hreflang' : '· ✗ hreflang') : ''}`}
      </td>
    </tr>
  `).join('');
}

function renderIntegrationsCards() {
  if (!STATE.data) return;
  const p = STATE.data.project;
  document.getElementById('integrations-cards').innerHTML = `
    <div class="bg-white rounded-lg border border-[#D0D6DF] p-5 shadow-sm space-y-2 text-xs">
      <div class="font-mono text-[11px] uppercase text-[#475569]">Integraciones Comerciales &amp; Analítica</div>
      <div class="flex items-center justify-between py-1.5 border-b border-slate-100">
        <span class="font-medium text-navy-900">Dominio CNAME (GitHub Pages)</span>
        <span class="font-mono font-bold text-emerald-700">&check; ${esc(p.cname || 'taktsupply.de')}</span>
      </div>
      <div class="flex items-center justify-between py-1.5 border-b border-slate-100">
        <span class="font-medium text-navy-900">Endpoint RFQ (Google Apps Script)</span>
        <span class="font-mono font-bold ${p.rfqConfigured ? 'text-emerald-700' : 'text-amber-700'}">${p.rfqConfigured ? '✓ Activo en producción' : 'Pendiente'}</span>
      </div>
      <div class="flex items-center justify-between py-1.5">
        <span class="font-medium text-navy-900">Cloudflare Web Analytics (Sin Cookies)</span>
        <span class="font-mono font-bold ${p.cfAnalyticsConfigured ? 'text-emerald-700' : 'text-amber-700'}">${p.cfAnalyticsConfigured ? `✓ Token ${esc(p.cfTokenMasked)}` : 'Pendiente'}</span>
      </div>
    </div>

    <div class="bg-white rounded-lg border border-[#D0D6DF] p-5 shadow-sm space-y-2 text-xs">
      <div class="font-mono text-[11px] uppercase text-[#475569]">Recordatorio Legal Alemania (.de)</div>
      <p class="text-navy-900 font-semibold">LEG-03 — Datos fiscales definitivos en Impressum</p>
      <p class="text-[#475569] leading-relaxed">
        Las páginas <code>/impressum/</code> y <code>/datenschutz/</code> están activas y sin fugas de IP a Google Fonts ni Tailwind CDN. Cuando recibas tu <strong>USt-IdNr.</strong> y dirección comercial definitiva en Leipzig, actualiza <code>LEG-03</code> con Antigravity.
      </p>
    </div>
  `;
}

// ---------- RENDER: SEO & P2 LANDINGS ----------

function renderSeoSection() {
  if (!STATE.data) return;
  const landings = STATE.data.sheets.landings || [];

  document.getElementById('landings-grid').innerHTML = landings.map((l) => {
    const prompt = `Activa takt-marketing, takt-seo y takt-it para construir la landing page comercial bilingüe ${l.Prioridad}: versión español en "${l.Slug_ES}" enfocada en la keyword "${l.Keyword_Principal}" (${l.Enfoque}) y versión alemana equivalente en "${l.Slug_DE}", con hreflang recíprocos, Schema.org Service, CTA al formulario RFQ, actualización de sitemap.xml y compilación de Tailwind local.`;
    return `
      <div class="rounded-lg border border-[#D0D6DF] bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-navy-900 text-white">${esc(l.Prioridad)}</span>
            <span class="font-mono text-[11px] px-2 py-0.5 rounded ${l.existsEs && l.existsDe ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}">
              ${l.existsEs && l.existsDe ? 'Publicada ES+DE' : 'Por construir'}
            </span>
          </div>
          <h3 class="font-display font-bold text-sm text-navy-900 mt-2.5">${esc(l.Enfoque)}</h3>
          <p class="font-mono text-[11px] text-[#C44900] mt-1">KW: ${esc(l.Keyword_Principal)}</p>
          <div class="mt-2.5 space-y-1 font-mono text-[11px] text-[#475569]">
            <div>ES: <code>${esc(l.Slug_ES)}</code> ${l.existsEs ? '✓' : '· pendiente'}</div>
            <div>DE: <code>${esc(l.Slug_DE)}</code> ${l.existsDe ? '✓' : '· pendiente'}</div>
          </div>
        </div>
        <button type="button" data-prompt="${esc(prompt)}" onclick="copyText(this.getAttribute('data-prompt'), 'Prompt de Landing P2 copiado')"
          class="w-full px-3 py-2 rounded bg-white border border-[#D0D6DF] hover:border-navy-900 text-xs font-mono font-semibold text-navy-900 transition-colors">
          Copiar Prompt para Crear Landing
        </button>
      </div>
    `;
  }).join('');

  renderKeywordsTable();
}

function renderKeywordsTable() {
  if (!STATE.data) return;
  const kws = STATE.data.sheets.keywords || [];
  const q = (document.getElementById('kw-search').value || '').toLowerCase().trim();
  const lang = document.getElementById('kw-lang-filter').value;

  const filtered = kws.filter((k) => {
    if (lang !== 'ALL' && (k.Idioma || '').toUpperCase() !== lang) return false;
    if (!q) return true;
    return `${k.Keyword} ${k['Cluster / Sector']} ${k.URL_Objetivo}`.toLowerCase().includes(q);
  });

  document.getElementById('keywords-tbody').innerHTML = filtered.map((k) => `
    <tr class="hover:bg-slate-50">
      <td class="py-2.5 px-4 font-mono font-bold ${k.Idioma === 'DE' ? 'text-navy-900' : 'text-[#C44900]'}">${esc(k.Idioma)}</td>
      <td class="py-2.5 px-4 font-semibold text-navy-900">${esc(k.Keyword)}</td>
      <td class="py-2.5 px-4 text-[#475569]">${esc(k['Intención'] || k.Intencion || '')}</td>
      <td class="py-2.5 px-4 text-[#475569]">${esc(k['Cluster / Sector'] || '')}</td>
      <td class="py-2.5 px-4 font-mono text-[11px] text-navy-900">${esc(k.URL_Objetivo)}</td>
      <td class="py-2.5 px-4 font-mono font-semibold">${esc(k.Prioridad)}</td>
      <td class="py-2.5 px-4">
        <span class="font-mono text-[11px] px-2 py-0.5 rounded ${/optimizada/i.test(k.Estado) ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'}">
          ${esc(k.Estado)}
        </span>
      </td>
    </tr>
  `).join('');
}

// Boot
document.addEventListener('DOMContentLoaded', () => {
  refreshAll(false);
});
