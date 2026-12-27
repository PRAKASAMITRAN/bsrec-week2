(() => {
  "use strict";

  function normalizeDeadlineString(raw) {
    if (!raw) return "";
    const str = String(raw).trim();
    const isoMatch = str.match(/(\d{4}-\d{2}-\d{2})/);
    if (isoMatch) return isoMatch[1];
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      const y = parsed.getFullYear();
      const m = String(parsed.getMonth() + 1).padStart(2, "0");
      const d = String(parsed.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
    return "";
  }

  function parseTitleParts(titleStr) {
    const clean = String(titleStr || "").replace(/\s+/g, " ").trim();
    if (!clean) return { role: "", company: "" };

    // "Data Analyst Intern at Nova Labs | LinkedIn"
    const stripped = clean.replace(/\s*[|\-–•]\s*(LinkedIn|Indeed|Internshala|Glassdoor|Naukri|Wellfound|Careers).*$/i, "").trim();

    const atMatch = stripped.match(/^(.+?)\s+at\s+(.+)$/i);
    if (atMatch) return { role: atMatch[1].trim(), company: atMatch[2].trim() };

    const sepMatch = stripped.match(/^(.+?)\s*[|\-–—]\s*(.+)$/);
    if (sepMatch) return { role: sepMatch[1].trim(), company: sepMatch[2].trim() };

    return { role: stripped, company: "" };
  }

  function extractJobFromDocument(doc = document, pageUrl = location.href) {
    let role = "";
    let company = "";
    let deadline = "";

    // 1. JSON-LD JobPosting schema
    const ldScripts = doc.querySelectorAll('script[type="application/ld+json"]');
    for (const s of ldScripts) {
      try {
        const parsed = JSON.parse(s.textContent || "{}");
        const items = Array.isArray(parsed) ? parsed : [parsed];
        for (const item of items) {
          if (item && (item["@type"] === "JobPosting" || String(item["@type"]).includes("JobPosting"))) {
            if (!role && item.title) role = String(item.title).trim();
            if (!company && item.hiringOrganization?.name) company = String(item.hiringOrganization.name).trim();
            if (!deadline && item.validThrough) deadline = normalizeDeadlineString(item.validThrough);
          }
        }
      } catch (_) {}
    }

    // 2. Common selectors across LinkedIn, Indeed, Internshala, Lever, Greenhouse, etc.
    const roleSelectors = [
      "h1.top-card-layout__title",
      "h1.jobsearch-JobInfoHeader-title",
      ".profile_on_detail .heading_4_5",
      ".posting-headline h2",
      "h1[data-testid='job-title']",
      "h1"
    ];
    if (!role) {
      for (const sel of roleSelectors) {
        const el = doc.querySelector(sel);
        if (el && el.textContent.trim()) {
          role = el.textContent.trim().replace(/\s+/g, " ");
          break;
        }
      }
    }

    const companySelectors = [
      ".topcard__org-name-link",
      ".jobsearch-InlineCompanyRating div:first-child",
      ".company_name a",
      ".company_name",
      "[data-company-name]",
      ".posting-categories .sort-by-team"
    ];
    if (!company) {
      for (const sel of companySelectors) {
        const el = doc.querySelector(sel);
        if (el && el.textContent.trim()) {
          company = el.textContent.trim().replace(/\s+/g, " ");
          break;
        }
      }
    }

    // 3. Meta tags & title fallback
    if (!company) {
      const ogSite = doc.querySelector('meta[property="og:site_name"]')?.getAttribute("content");
      if (ogSite && !/linkedin|indeed|internshala|naukri|glassdoor/i.test(ogSite)) {
        company = ogSite.trim();
      }
    }

    if (!role || !company) {
      const parsed = parseTitleParts(doc.title || "");
      if (!role) role = parsed.role;
      if (!company) company = parsed.company;
    }

    // 4. Deadline scan in page text
    if (!deadline && doc.body) {
      const bodyText = (doc.body.innerText || doc.body.textContent || "").slice(0, 6000);
      const dlMatch = bodyText.match(/(?:apply\s*by|deadline|last\s*date|closes\s*on)\s*[:\-]?\s*([A-Za-z0-9,\-\/ ]{6,24})/i);
      if (dlMatch) deadline = normalizeDeadlineString(dlMatch[1]);
    }

    return {
      role: role.slice(0, 120),
      company: company.slice(0, 100),
      link: pageUrl,
      deadline
    };
  }

  if (typeof window !== "undefined") {
    window.extractJobFromDocument = extractJobFromDocument;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { normalizeDeadlineString, parseTitleParts, extractJobFromDocument };
  }
})();
