/* ==========================================================================
   Printable CV View — Hydrates from shared JSON data
   ========================================================================== */

(function () {
  'use strict';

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
    if (/^(https?:\/\/|mailto:|tel:|assets\/)/i.test(trimmed)) return trimmed;
    return '';
  }

  async function initCv() {
    const printBtn = document.getElementById('print-cv-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    try {
      const [profileRes, projectsRes, resumeRes] = await Promise.all([
        fetch('data/profile.json'),
        fetch('data/projects.json'),
        fetch('data/resume.json')
      ]);

      const profile = await profileRes.json();
      const projects = await projectsRes.json();
      const resume = await resumeRes.json();

      document.title = `CV — ${profile.name}`;
      document.getElementById('cv-name').textContent = profile.name;
      document.getElementById('cv-role').textContent = profile.role;

      const staticPdf = document.getElementById('cv-static-pdf');
      if (staticPdf && safeUrl(profile.pdfUrl)) {
        staticPdf.href = safeUrl(profile.pdfUrl);
        staticPdf.hidden = false;
      }

      const contactLines = [];
      if (profile.location) contactLines.push(`<span>${escapeHtml(profile.location)}</span>`);
      if (profile.email) contactLines.push(`<a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a>`);
      if (profile.phone) contactLines.push(`<span>${escapeHtml(profile.phone)}</span>`);
      if (profile.website && safeUrl(profile.website)) {
        contactLines.push(`<a href="${escapeHtml(safeUrl(profile.website))}" target="_blank" rel="noopener noreferrer">${escapeHtml(profile.website.replace(/^https?:\/\//, ''))}</a>`);
      }
      if (profile.social && safeUrl(profile.social.linkedin)) {
        contactLines.push(`<a href="${escapeHtml(safeUrl(profile.social.linkedin))}" target="_blank" rel="noopener noreferrer">LinkedIn</a>`);
      }
      if (profile.social && safeUrl(profile.social.github)) {
        contactLines.push(`<a href="${escapeHtml(safeUrl(profile.social.github))}" target="_blank" rel="noopener noreferrer">GitHub</a>`);
      }
      document.getElementById('cv-contact').innerHTML = contactLines.join('');

      document.getElementById('cv-summary').textContent = [profile.tagline, ...(profile.about || [])].join(' ');

      document.getElementById('cv-experience').innerHTML = (resume.experience || []).map((job) => `
        <div class="cv-entry">
          <div class="cv-entry-head">
            <div>
              <h3 class="cv-entry-title">${escapeHtml(job.role)}</h3>
              <div class="cv-entry-sub">${escapeHtml(job.company)} · ${escapeHtml(job.location)}</div>
            </div>
            <span class="cv-entry-period">${escapeHtml(job.period)}</span>
          </div>
          <ul class="cv-bullets">
            ${(job.achievements || []).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </div>
      `).join('');

      document.getElementById('cv-projects').innerHTML = (projects || []).slice(0, 4).map((project) => `
        <div class="cv-entry">
          <div class="cv-entry-head">
            <h3 class="cv-entry-title">${escapeHtml(project.title)} <span class="cv-entry-sub">(${escapeHtml(project.category)})</span></h3>
            <span class="cv-entry-period">${escapeHtml(project.year || '')}</span>
          </div>
          <p>${escapeHtml(project.summary)} <strong>Impacto:</strong> ${escapeHtml(project.impact)}.</p>
        </div>
      `).join('');

      document.getElementById('cv-skills').innerHTML = (resume.skillGroups || []).map((group) => `
        <div class="cv-skill-group">
          <strong>${escapeHtml(group.title)}</strong>
          <span>${(group.skills || []).map((s) => escapeHtml(s.name)).join(' · ')}</span>
        </div>
      `).join('');

      document.getElementById('cv-education').innerHTML = (resume.education || []).map((edu) => `
        <div class="cv-entry">
          <div class="cv-entry-head">
            <h3 class="cv-entry-title">${escapeHtml(edu.degree)}</h3>
            <span class="cv-entry-period">${escapeHtml(edu.period)}</span>
          </div>
          <div class="cv-entry-sub">${escapeHtml(edu.institution)}</div>
          ${edu.details ? `<p>${escapeHtml(edu.details)}</p>` : ''}
        </div>
      `).join('');

      const certs = Array.isArray(resume.certifications) ? resume.certifications : [];
      const credsHeading = document.getElementById('cv-creds-heading');
      if (credsHeading) {
        credsHeading.textContent = certs.length ? 'Certificaciones e Idiomas' : 'Idiomas';
      }

      document.getElementById('cv-certifications').innerHTML = certs.map((cert) => `
        <div class="cv-entry">
          <div class="cv-entry-head">
            <h3 class="cv-entry-title">${escapeHtml(cert.name)}</h3>
            <span class="cv-entry-period">${escapeHtml(cert.year)}</span>
          </div>
          <div class="cv-entry-sub">${escapeHtml(cert.issuer)}</div>
        </div>
      `).join('');

      document.getElementById('cv-languages').innerHTML = (resume.languages || []).map((l) => `
        <div class="cv-entry">
          <h3 class="cv-entry-title">${escapeHtml(l.name)}</h3>
          <div class="cv-entry-sub">${escapeHtml(l.level)}</div>
        </div>
      `).join('');
    } catch (error) {
      console.error('Error cargando el CV:', error);
    }
  }

  document.addEventListener('DOMContentLoaded', initCv);
})();
