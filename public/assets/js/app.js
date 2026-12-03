/* ==========================================================================
   BI Portfolio & CV — Interactive Application
   ========================================================================== */

(function () {
  'use strict';

  const state = {
    profile: null,
    projects: [],
    resume: null,
    activeCategory: 'Todos'
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (/^(https?:\/\/|mailto:|tel:|assets\/)/i.test(trimmed)) {
      return trimmed;
    }
    return '';
  }

  /* Theme Management */
  function initTheme() {
    const saved = localStorage.getItem('bi-portfolio-theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', initial);

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('bi-portfolio-theme', next);
      });
    }
  }

  /* Mobile Menu */
  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const nav = document.getElementById('mobile-nav');
    if (!btn || !nav) return;

    btn.addEventListener('click', () => {
      const isOpen = !nav.hidden;
      nav.hidden = isOpen;
      btn.setAttribute('aria-expanded', String(!isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Fallback SVG Dashboard Illustration for Projects without Thumbnail */
  function buildDashboardSvg(accent, title) {
    const palettes = {
      blue: ['#0ea5e9', '#38bdf8', '#0284c7'],
      emerald: ['#10b981', '#34d399', '#059669'],
      amber: ['#f59e0b', '#fbbf24', '#d97706'],
      violet: ['#8b5cf6', '#a78bfa', '#7c3aed']
    };
    const [c1, c2, c3] = palettes[accent] || palettes.blue;

    return `
      <svg class="project-thumb-svg" viewBox="0 0 640 360" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vista esquemática del dashboard ${escapeHtml(title)}">
        <rect width="640" height="360" fill="#0F172A"/>
        <g opacity="0.12" stroke="#94A3B8" stroke-width="1">
          <line x1="0" y1="72" x2="640" y2="72"/>
          <line x1="0" y1="144" x2="640" y2="144"/>
          <line x1="0" y1="216" x2="640" y2="216"/>
          <line x1="0" y1="288" x2="640" y2="288"/>
        </g>
        <rect x="28" y="54" width="176" height="72" rx="10" fill="#1E293B" stroke="#334155"/>
        <rect x="44" y="72" width="64" height="8" rx="4" fill="#64748B"/>
        <rect x="44" y="92" width="112" height="18" rx="4" fill="${c2}"/>

        <rect x="232" y="54" width="176" height="72" rx="10" fill="#1E293B" stroke="#334155"/>
        <rect x="248" y="72" width="76" height="8" rx="4" fill="#64748B"/>
        <rect x="248" y="92" width="96" height="18" rx="4" fill="${c1}"/>

        <rect x="436" y="54" width="176" height="72" rx="10" fill="#1E293B" stroke="#334155"/>
        <rect x="452" y="72" width="72" height="8" rx="4" fill="#64748B"/>
        <rect x="452" y="92" width="124" height="18" rx="4" fill="#34D399"/>

        <rect x="28" y="146" width="380" height="186" rx="12" fill="#1E293B" stroke="#334155"/>
        <rect x="58" y="256" width="28" height="54" rx="5" fill="${c3}"/>
        <rect x="104" y="228" width="28" height="82" rx="5" fill="${c1}"/>
        <rect x="150" y="242" width="28" height="68" rx="5" fill="${c3}"/>
        <rect x="196" y="198" width="28" height="112" rx="5" fill="${c2}"/>
        <rect x="242" y="214" width="28" height="96" rx="5" fill="${c1}"/>
        <rect x="288" y="182" width="28" height="128" rx="5" fill="${c2}"/>
        <rect x="334" y="168" width="28" height="142" rx="5" fill="#34D399"/>
        <path d="M72 238 L118 214 L164 226 L210 186 L256 196 L302 170 L348 158" stroke="#F8FAFC" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>

        <rect x="436" y="146" width="176" height="186" rx="12" fill="#1E293B" stroke="#334155"/>
        <circle cx="524" cy="239" r="54" stroke="#334155" stroke-width="18"/>
        <circle cx="524" cy="239" r="54" stroke="${c1}" stroke-width="18" stroke-dasharray="220 340" stroke-linecap="round"/>
        <circle cx="524" cy="239" r="54" stroke="#34D399" stroke-width="18" stroke-dasharray="84 340" stroke-dashoffset="-235" stroke-linecap="round"/>
      </svg>
    `;
  }

  /* Render Profile */
  function renderProfile(profile) {
    document.title = `${profile.name} — Portfolio BI & CV`;
    const brandName = document.getElementById('brand-name');
    if (brandName) brandName.textContent = profile.brandShort || 'BI.Portfolio';

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el && value) el.textContent = value;
    };

    setText('profile-name', profile.name);
    setText('profile-role', profile.role);
    setText('profile-tagline', profile.tagline);
    setText('profile-availability', profile.availability);

    const locEl = document.querySelector('#profile-location span');
    if (locEl && profile.location) locEl.textContent = profile.location;

    const kpiGrid = document.getElementById('kpi-grid');
    if (kpiGrid && Array.isArray(profile.kpis)) {
      kpiGrid.innerHTML = profile.kpis.map((kpi) => `
        <div class="kpi-card">
          <div class="kpi-value">${escapeHtml(kpi.value)}</div>
          <div class="kpi-label">${escapeHtml(kpi.label)}</div>
          <div class="kpi-detail">${escapeHtml(kpi.detail)}</div>
        </div>
      `).join('');
    }

    const aboutEl = document.getElementById('about-content');
    if (aboutEl && Array.isArray(profile.about)) {
      aboutEl.innerHTML = profile.about.map((paragraph) => `
        <div class="about-card">
          <p>${escapeHtml(paragraph)}</p>
        </div>
      `).join('');
    }

    const socialEl = document.getElementById('social-links');
    if (socialEl && profile.social) {
      const entries = [
        { key: 'linkedin', label: 'LinkedIn' },
        { key: 'github', label: 'GitHub' },
        { key: 'novypro', label: 'NovyPro' },
        { key: 'tableauPublic', label: 'Tableau Public' }
      ];

      socialEl.innerHTML = entries
        .filter((item) => safeUrl(profile.social[item.key]))
        .map((item) => `
          <a class="social-chip" href="${escapeHtml(safeUrl(profile.social[item.key]))}" target="_blank" rel="noopener noreferrer">
            <span>${item.label}</span>
            <span aria-hidden="true">↗</span>
          </a>
        `).join('');
    }

    const pdfUrl = safeUrl(profile.pdfUrl);
    if (pdfUrl) {
      const bindDownload = (el, label) => {
        if (!el) return;
        el.href = pdfUrl;
        el.setAttribute('download', 'CV_Johnnatan_Villaneda.pdf');
        const span = el.querySelector('span');
        if (span) {
          span.textContent = label;
        } else {
          el.textContent = label;
        }
      };

      bindDownload(document.getElementById('header-cv-btn'), 'Descargar CV (PDF)');
      bindDownload(document.getElementById('hero-cv-btn'), 'Descargar CV (PDF)');
      bindDownload(document.querySelector('.mobile-cv-link'), 'Descargar CV (PDF)');
    }

    const contactActions = document.getElementById('contact-actions');
    if (contactActions) {
      const buttons = [];
      if (profile.email) {
        buttons.push(`<a href="mailto:${escapeHtml(profile.email)}" class="btn btn-primary">Enviar Email</a>`);
      }
      if (profile.social && safeUrl(profile.social.linkedin)) {
        buttons.push(`<a href="${escapeHtml(safeUrl(profile.social.linkedin))}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">LinkedIn ↗</a>`);
      }
      if (pdfUrl) {
        buttons.push(`<a href="${escapeHtml(pdfUrl)}" download="CV_Johnnatan_Villaneda.pdf" class="btn btn-secondary">Descargar CV (PDF)</a>`);
      } else {
        buttons.push(`<a href="cv.html" class="btn btn-secondary">Ver / Descargar CV</a>`);
      }
      contactActions.innerHTML = buttons.join('');
    }

    const footerCopy = document.getElementById('footer-copy');
    if (footerCopy) {
      const year = new Date().getFullYear();
      footerCopy.textContent = `© ${year} ${profile.name}. Portfolio BI & Curriculum Vitae.`;
    }
  }

  /* Render Projects & Filters */
  function renderFilters(projects) {
    const filterBar = document.getElementById('project-filters');
    if (!filterBar) return;

    const categories = ['Todos', ...new Set(projects.map((p) => p.category).filter(Boolean))];
    filterBar.innerHTML = categories.map((cat) => `
      <button
        type="button"
        class="filter-btn ${cat === state.activeCategory ? 'is-active' : ''}"
        data-category="${escapeHtml(cat)}"
        role="tab"
        aria-selected="${cat === state.activeCategory ? 'true' : 'false'}"
      >${escapeHtml(cat)}</button>
    `).join('');

    filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeCategory = btn.getAttribute('data-category') || 'Todos';
        renderFilters(state.projects);
        renderProjects(state.projects);
      });
    });
  }

  function renderProjects(projects) {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    const filtered = state.activeCategory === 'Todos'
      ? projects
      : projects.filter((p) => p.category === state.activeCategory);

    if (!filtered.length) {
      grid.innerHTML = `<p class="section-subtitle">No hay proyectos en esta categoría todavía.</p>`;
      return;
    }

    grid.innerHTML = filtered.map((project) => {
      const thumbUrl = safeUrl(project.thumbnail);
      const thumbHtml = thumbUrl
        ? `<img src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(project.title)}" loading="lazy" />`
        : buildDashboardSvg(project.accent, project.title);

      const metricsHtml = Array.isArray(project.metrics)
        ? `<div class="project-metrics">${project.metrics.slice(0, 3).map((m) => `
            <div class="project-metric-item">
              <strong>${escapeHtml(m.value)}</strong>
              <span>${escapeHtml(m.label)}</span>
            </div>
          `).join('')}</div>`
        : '';

      const tagsHtml = Array.isArray(project.stack)
        ? `<div class="tag-list">${project.stack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>`
        : '';

      const repoUrl = safeUrl(project.repoUrl);
      const liveUrl = safeUrl(project.liveUrl);

      return `
        <article class="project-card">
          <div class="project-thumb">
            ${thumbHtml}
            <div class="project-thumb-badges">
              <span class="badge badge-solid">${escapeHtml(project.category)}</span>
              <span class="badge badge-solid mono-text">${escapeHtml(project.year || '')}</span>
            </div>
          </div>
          <div class="project-body">
            <div class="project-impact">▲ ${escapeHtml(project.impact)}</div>
            <h3 class="project-title">${escapeHtml(project.title)}</h3>
            <p class="project-summary">${escapeHtml(project.summary)}</p>
            ${metricsHtml}
            ${tagsHtml}
            <div class="project-footer">
              <button type="button" class="btn btn-primary btn-sm" data-open-project="${escapeHtml(project.id)}">
                Ver caso y dashboard
              </button>
              <div class="footer-card-links">
                ${liveUrl ? `<a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Demo en Vivo ↗</a>` : ''}
                ${repoUrl ? `<a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">GitHub ↗</a>` : ''}
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-open-project]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-open-project');
        const project = state.projects.find((p) => p.id === id);
        if (project) openProjectModal(project);
      });
    });
  }

  /* Project Modal */
  function openProjectModal(project) {
    const modal = document.getElementById('project-modal');
    const titleEl = document.getElementById('modal-title');
    const catEl = document.getElementById('modal-category');
    const bodyEl = document.getElementById('modal-body');
    if (!modal || !titleEl || !catEl || !bodyEl) return;

    catEl.textContent = `${project.category} · ${project.year || ''}`;
    titleEl.textContent = project.title;

    const embedUrl = safeUrl(project.embedUrl);
    const liveUrl = safeUrl(project.liveUrl);
    const repoUrl = safeUrl(project.repoUrl);

    const embedSection = embedUrl
      ? `<iframe class="modal-embed-frame" src="${escapeHtml(embedUrl)}" title="${escapeHtml(project.title)}" frameborder="0" allowfullscreen="true"></iframe>`
      : `<div class="embed-placeholder">
           <strong>Vista previa interactiva disponible:</strong> pega tu enlace público de <em>Power BI (Publish to Web)</em>, <em>Tableau Public</em> o <em>Looker Studio</em> en el campo <code>"embedUrl"</code> dentro de <code>public/data/projects.json</code> para incrustar el dashboard aquí.
         </div>`;

    const resultsHtml = Array.isArray(project.results) && project.results.length
      ? `<div class="modal-box">
           <h4>Resultados Clave</h4>
           <ul class="achievement-list">${project.results.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
         </div>`
      : '';

    const tagsHtml = Array.isArray(project.stack)
      ? `<div class="tag-list">${project.stack.map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>`
      : '';

    const actions = [];
    if (liveUrl) {
      actions.push(`<a href="${escapeHtml(liveUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Abrir Dashboard Completo ↗</a>`);
    }
    if (repoUrl) {
      actions.push(`<a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Ver Repositorio GitHub ↗</a>`);
    }

    bodyEl.innerHTML = `
      ${embedSection}
      <div class="modal-two-col">
        <div class="modal-box">
          <h4>Problema de Negocio</h4>
          <p>${escapeHtml(project.problem || project.summary)}</p>
        </div>
        <div class="modal-box">
          <h4>Arquitectura &amp; Solución BI</h4>
          <p>${escapeHtml(project.solution || '')}</p>
        </div>
      </div>
      ${resultsHtml}
      ${tagsHtml}
      ${actions.length ? `<div class="modal-actions">${actions.join('')}</div>` : ''}
    `;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    const bodyEl = document.getElementById('modal-body');
    if (!modal) return;
    modal.hidden = true;
    if (bodyEl) bodyEl.innerHTML = '';
    document.body.style.overflow = '';
  }

  function initModalEvents() {
    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeProjectModal);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeProjectModal();
    });
  }

  /* Render Resume Sections */
  function renderResume(resume) {
    const expEl = document.getElementById('experience-timeline');
    if (expEl && Array.isArray(resume.experience)) {
      expEl.innerHTML = resume.experience.map((job) => `
        <article class="timeline-item">
          <div class="timeline-top">
            <div>
              <h3 class="timeline-role">${escapeHtml(job.role)}</h3>
              <p class="timeline-company">${escapeHtml(job.company)} · ${escapeHtml(job.location)}</p>
            </div>
            <span class="timeline-period">${escapeHtml(job.period)}</span>
          </div>
          <p class="timeline-summary">${escapeHtml(job.summary)}</p>
          <ul class="achievement-list">
            ${(job.achievements || []).map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
          </ul>
          <div class="tag-list">
            ${(job.technologies || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
          </div>
        </article>
      `).join('');
    }

    const skillsEl = document.getElementById('skills-grid');
    if (skillsEl && Array.isArray(resume.skillGroups)) {
      skillsEl.innerHTML = resume.skillGroups.map((group) => `
        <div class="skill-card">
          <h3>${escapeHtml(group.title)}</h3>
          ${(group.skills || []).map((s) => `
            <div class="skill-row">
              <div class="skill-meta">
                <span>${escapeHtml(s.name)}</span>
                <span>${Number(s.level) || 0}%</span>
              </div>
              <div class="skill-track">
                <div class="skill-fill" style="width: ${Math.min(100, Math.max(0, Number(s.level) || 0))}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      `).join('');
    }

    const eduEl = document.getElementById('education-list');
    if (eduEl && Array.isArray(resume.education)) {
      eduEl.innerHTML = resume.education.map((edu) => `
        <div class="credential-card">
          <h4>${escapeHtml(edu.degree)}</h4>
          <div class="credential-meta">
            <span>${escapeHtml(edu.institution)}</span>
            <span class="mono-text">${escapeHtml(edu.period)}</span>
          </div>
          ${edu.details ? `<p class="credential-details">${escapeHtml(edu.details)}</p>` : ''}
        </div>
      `).join('');
    }

    const certEl = document.getElementById('certifications-list');
    const certBlock = document.getElementById('certifications-block');
    const langBlock = document.getElementById('languages-block');
    const eduTitle = document.getElementById('education-section-title');
    const hasCerts = Array.isArray(resume.certifications) && resume.certifications.length > 0;

    if (certBlock) certBlock.hidden = !hasCerts;
    if (langBlock) langBlock.classList.toggle('mt-lg', hasCerts);
    if (eduTitle) {
      eduTitle.textContent = hasCerts ? 'Educación, Certificaciones e Idiomas' : 'Educación e Idiomas';
    }

    if (certEl && hasCerts) {
      certEl.innerHTML = resume.certifications.map((cert) => {
        const credUrl = safeUrl(cert.credentialUrl);
        return `
          <div class="credential-card">
            <h4>${credUrl ? `<a href="${escapeHtml(credUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(cert.name)} ↗</a>` : escapeHtml(cert.name)}</h4>
            <div class="credential-meta">
              <span>${escapeHtml(cert.issuer)}</span>
              <span class="mono-text">${escapeHtml(cert.year)}</span>
            </div>
          </div>
        `;
      }).join('');
    }

    const langEl = document.getElementById('languages-list');
    if (langEl && Array.isArray(resume.languages)) {
      langEl.innerHTML = resume.languages.map((lang) => `
        <div class="lang-pill">
          <strong>${escapeHtml(lang.name)}</strong>
          <span>${escapeHtml(lang.level)}</span>
        </div>
      `).join('');
    }
  }

  /* Bootstrap */
  async function init() {
    initTheme();
    initMobileMenu();
    initModalEvents();

    try {
      const [profileRes, projectsRes, resumeRes] = await Promise.all([
        fetch('data/profile.json'),
        fetch('data/projects.json'),
        fetch('data/resume.json')
      ]);

      if (!profileRes.ok || !projectsRes.ok || !resumeRes.ok) {
        throw new Error('Error al cargar los archivos JSON de datos.');
      }

      state.profile = await profileRes.json();
      state.projects = await projectsRes.json();
      state.resume = await resumeRes.json();

      renderProfile(state.profile);
      renderFilters(state.projects);
      renderProjects(state.projects);
      renderResume(state.resume);
    } catch (error) {
      console.error('Error inicializando el portfolio:', error);
      const grid = document.getElementById('projects-grid');
      if (grid) {
        grid.innerHTML = `
          <div class="embed-placeholder">
            No se pudieron cargar los datos JSON. Si estás abriendo <code>index.html</code> directamente como archivo local (<code>file://</code>), ejecuta un servidor local (por ejemplo <code>python3 -m http.server --directory public 8080</code>).
          </div>
        `;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
