const PROXY_API_URL = '/api/internships';
const INTERNSHALA_API_URL = 'https://internshala.com/hiring/search';
const API_TIMEOUT_MS = 8000;

export async function fetchInternships() {
  const proxiedInternships = await fetchFromUrl(PROXY_API_URL).catch(() => []);

  if (proxiedInternships.length > 0) {
    return proxiedInternships;
  }

  return fetchFromUrl(INTERNSHALA_API_URL);
}

async function fetchFromUrl(url) {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  let response;

  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json, text/plain, */*',
      },
      signal: controller.signal,
    });
  } finally {
    globalThis.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error(`Internshala API responded with ${response.status}`);
  }

  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    return normalizePayload(await response.json());
  }

  const text = await response.text();
  return normalizeHtml(text);
}

function normalizePayload(payload) {
  const collection = getCollection(payload);
  return collection.map(normalizeInternship).filter(Boolean);
}

function getCollection(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== 'object') {
    return [];
  }

  if (payload.internships_meta && payload.internship_ids) {
    return payload.internship_ids
      .map((id) => payload.internships_meta[id])
      .filter(Boolean);
  }

  const preferredKeys = [
    'internships',
    'internship_list',
    'internships_meta',
    'results',
    'data',
    'items',
    'search_results',
  ];

  for (const key of preferredKeys) {
    const value = payload[key];

    if (Array.isArray(value)) {
      return value;
    }

    if (value && typeof value === 'object') {
      const nested = getCollection(value);
      if (nested.length > 0) {
        return nested;
      }

      const objectValues = Object.values(value);
      if (objectValues.some((item) => looksLikeInternship(item))) {
        return objectValues;
      }
    }
  }

  return [];
}

function normalizeHtml(html) {
  if (!html || typeof DOMParser === 'undefined') {
    return [];
  }

  const document = new DOMParser().parseFromString(html, 'text/html');
  const cards = [...document.querySelectorAll('[data-internship-id], .internship_meta')];

  return cards.map((card, index) => {
    const title = getText(card, 'h3, h2, .profile, .job-title');
    const company = getText(card, '.company-name, .company, .heading_6');
    const location = getText(card, '.locations, .location_link, [class*="location"]');
    const stipend = getText(card, '.stipend, [class*="stipend"]');
    const duration = getText(card, '.duration, [class*="duration"]');

    if (!title || !company) {
      return null;
    }

    return normalizeInternship({
      id: card.getAttribute('data-internship-id') || `html-${index}`,
      title,
      company_name: company,
      location,
      stipend,
      duration,
      posted_at: getText(card, '.posted_by_container, [class*="posted"]') || 'Recently',
      description: getText(card, '.internship_desc, .description') || '',
      skills: [],
      url: card.querySelector('a')?.href,
    });
  }).filter(Boolean);
}

function normalizeInternship(item, index = 0) {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const title = pickText(item, [
    'title',
    'profile_name',
    'profile',
    'internship_title',
    'job_title',
    'designation',
  ]);

  const company = pickText(item, [
    'company_name',
    'company',
    'employer_name',
    'organization',
    'organisation',
  ]);

  if (!title && !company) {
    return null;
  }

  const location = normalizeLocation(
    pickValue(item, ['location_names', 'locations', 'location', 'city', 'cities']) ||
      'Work from home',
  );
  const stipend = normalizeStipend(
    pickValue(item, ['stipend', 'stipend_text', 'stipend_detail', 'salary', 'salary_text']) ||
      'Not disclosed',
  );
  const duration = normalizeDuration(
    pickValue(item, ['duration', 'duration_text', 'duration_months', 'internship_duration']) ||
      'Flexible',
  );
  const skills = normalizeSkills(pickValue(item, ['skills', 'skill_names', 'labels', 'tags']));
  const postedAt =
    pickText(item, ['posted_at', 'posted_on', 'posted_by_label', 'posted_by', 'start_date']) ||
    'Recently';
  const description = stripHtml(
    pickText(item, ['description', 'internship_description', 'responsibilities', 'job_description']) ||
      'Explore this internship and apply if the role matches your goals.',
  );
  const applyLink = normalizeUrl(
    pickText(item, ['url', 'link', 'application_url', 'internship_url', 'seo_url']),
  );

  return {
    id: String(item.id || item.internship_id || `${title}-${company}-${index}`).replace(/\s+/g, '-'),
    title: title || 'Internship',
    profile: pickText(item, ['profile_name', 'profile', 'category']) || title || 'Internship',
    company: company || 'Company',
    location,
    stipend: stipend.text,
    minStipend: stipend.min,
    duration: duration.text,
    durationMonths: duration.months,
    postedAt,
    description,
    skills,
    applyLink,
    isActivelyHiring: pickBoolean(item, ['is_actively_hiring', 'actively_hiring'], true),
    isEarlyApplicant: pickBoolean(item, ['early_applicant', 'is_early_applicant'], false),
    isPartTime: pickBoolean(item, ['part_time', 'is_part_time'], false),
    hasJobOffer: pickBoolean(item, ['ppo', 'job_offer', 'has_job_offer'], false),
    logoUrl: pickText(item, ['logo', 'logo_url', 'company_logo']),
  };
}

function looksLikeInternship(item) {
  if (!item || typeof item !== 'object') {
    return false;
  }

  return Boolean(
    item.title ||
      item.profile_name ||
      item.internship_title ||
      item.company_name ||
      item.stipend ||
      item.duration,
  );
}

function pickValue(source, keys) {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null && source[key] !== '') {
      return source[key];
    }
  }

  return undefined;
}

function pickText(source, keys) {
  const value = pickValue(source, keys);

  if (Array.isArray(value)) {
    return value.map(String).join(', ');
  }

  if (value && typeof value === 'object') {
    return value.name || value.title || value.text || value.label || value.salary || '';
  }

  return value === undefined || value === null ? '' : String(value).trim();
}

function pickBoolean(source, keys, fallback) {
  const value = pickValue(source, keys);
  return value === undefined ? fallback : Boolean(value);
}

function normalizeLocation(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'object' ? item.name || item.city || item.label : item))
      .filter(Boolean)
      .join(', ');
  }

  if (value && typeof value === 'object') {
    return value.name || value.city || value.label || 'Work from home';
  }

  return String(value || 'Work from home').replace(/\s+/g, ' ').trim();
}

function normalizeStipend(value) {
  const raw =
    value && typeof value === 'object'
      ? value.salary || value.text || value.amount || value.stipend || value.range
      : value;
  const text = String(raw || 'Not disclosed').replace(/\s+/g, ' ').trim();
  const numberMatches = [...text.replace(/,/g, '').matchAll(/(\d+(?:\.\d+)?)\s*(k)?/gi)];
  const values = numberMatches
    .map((match) => Number(match[1]) * (match[2] ? 1000 : 1))
    .filter((number) => Number.isFinite(number));

  return {
    text,
    min: values.length > 0 ? Math.min(...values) : 0,
  };
}

function normalizeDuration(value) {
  const raw =
    value && typeof value === 'object'
      ? value.text || value.duration || value.months || value.value
      : value;
  const text = String(raw || 'Flexible').replace(/\s+/g, ' ').trim();
  const months = Number(text.match(/\d+/)?.[0] || 0);

  return {
    text,
    months,
  };
}

function normalizeSkills(value) {
  if (!value) {
    return [];
  }

  const list = Array.isArray(value) ? value : String(value).split(',');

  return list
    .map((skill) => {
      if (skill && typeof skill === 'object') {
        return skill.name || skill.title || skill.label;
      }

      return String(skill).trim();
    })
    .filter(Boolean)
    .slice(0, 6);
}

function normalizeUrl(value) {
  if (!value) {
    return 'https://internshala.com/internships/';
  }

  if (value.startsWith('http')) {
    return value;
  }

  return `https://internshala.com${value.startsWith('/') ? value : `/${value}`}`;
}

function stripHtml(value) {
  return String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getText(root, selector) {
  return root.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() || '';
}
