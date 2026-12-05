// Analytics Service for ATS Maker
// Tracks visits, page views, and user actions with country detection

import { db } from './firebase';
import {
  collection,
  addDoc,
  doc,
  setDoc,
  increment,
  serverTimestamp,
  query,
  getDocs,
  orderBy,
  limit,
} from 'firebase/firestore';

const COLLECTIONS = {
  VISITS: 'atsmaker_visits',
  DAILY_STATS: 'atsmaker_daily_stats',
  ACTIONS: 'atsmaker_actions',
  COUNTRIES: 'atsmaker_countries',
};

const GEO_CACHE_KEY = 'atsmaker_geo_cache';
const UNKNOWN_LOCATION = {
  country: 'Unknown',
  countryCode: 'XX',
  city: 'Unknown',
  region: 'Unknown',
};

async function fetchJsonWithTimeout(url, timeoutMs = 4000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return null;
    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

// Get visitor's country from IP using free API (with session cache & timeout)
async function getVisitorCountry() {
  if (typeof window !== 'undefined') {
    try {
      const cached = sessionStorage.getItem(GEO_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {
      // Ignore sessionStorage failures
    }
  }

  let location = null;

  try {
    const data = await fetchJsonWithTimeout('https://ipapi.co/json/', 4000);
    if (data && data.country_name) {
      location = {
        country: data.country_name || 'Unknown',
        countryCode: (data.country_code || 'XX').toUpperCase(),
        city: data.city || 'Unknown',
        region: data.region || 'Unknown',
      };
    }
  } catch {
    // Primary lookup failed; fallback below
  }

  if (!location) {
    try {
      const data = await fetchJsonWithTimeout('https://api.db-ip.com/v2/free/self', 4000);
      if (data && data.countryName) {
        location = {
          country: data.countryName || 'Unknown',
          countryCode: (data.countryCode || 'XX').toUpperCase(),
          city: data.city || 'Unknown',
          region: data.stateProv || 'Unknown',
        };
      }
    } catch {
      // Fallback lookup failed
    }
  }

  const resolved = location || UNKNOWN_LOCATION;

  if (typeof window !== 'undefined' && location) {
    try {
      sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(resolved));
    } catch {
      // Ignore sessionStorage failures
    }
  }

  return resolved;
}

// Generate unique visitor ID (stored in localStorage)
function getVisitorId() {
  if (typeof window === 'undefined') return null;

  let visitorId = localStorage.getItem('atsmaker_visitor_id');
  if (!visitorId) {
    visitorId = 'v_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 11);
    localStorage.setItem('atsmaker_visitor_id', visitorId);
  }
  return visitorId;
}

// Check if this is a new visitor today
function isNewVisitorToday() {
  if (typeof window === 'undefined') return false;

  const today = new Date().toISOString().split('T')[0];
  const lastVisit = localStorage.getItem('atsmaker_last_visit');

  if (lastVisit !== today) {
    localStorage.setItem('atsmaker_last_visit', today);
    return true;
  }
  return false;
}

// Get device info
function getDeviceInfo() {
  if (typeof window === 'undefined') return {};

  const ua = navigator.userAgent;
  let device = 'desktop';
  let os = 'Unknown';
  let browser = 'Unknown';

  if (/Mobi|Android/i.test(ua)) device = 'mobile';
  else if (/Tablet|iPad/i.test(ua)) device = 'tablet';

  if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/iOS|iPhone|iPad/i.test(ua)) os = 'iOS';

  if (/Chrome/i.test(ua) && !/Edge/i.test(ua)) browser = 'Chrome';
  else if (/Firefox/i.test(ua)) browser = 'Firefox';
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
  else if (/Edge/i.test(ua)) browser = 'Edge';
  else if (/Opera|OPR/i.test(ua)) browser = 'Opera';

  return { device, os, browser };
}

// Track page visit
export async function trackPageVisit(page = '/') {
  try {
    if (typeof window === 'undefined' || !db) return;

    const visitorId = getVisitorId();
    const isNewToday = isNewVisitorToday();
    const deviceInfo = getDeviceInfo();
    const locationInfo = await getVisitorCountry();

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();

    await addDoc(collection(db, COLLECTIONS.VISITS), {
      visitorId,
      page,
      timestamp: serverTimestamp(),
      date: today,
      hour: now.getHours(),
      ...deviceInfo,
      ...locationInfo,
      referrer: document.referrer || 'direct',
      isNewVisitor: !localStorage.getItem('atsmaker_returning'),
    });

    if (!localStorage.getItem('atsmaker_returning')) {
      localStorage.setItem('atsmaker_returning', 'true');
    }

    const dailyDocRef = doc(db, COLLECTIONS.DAILY_STATS, today);
    await setDoc(
      dailyDocRef,
      {
        date: today,
        pageViews: increment(1),
        uniqueVisitors: increment(isNewToday ? 1 : 0),
      },
      { merge: true }
    );

    if (locationInfo.country !== 'Unknown' && locationInfo.countryCode !== 'XX') {
      const countryDocRef = doc(db, COLLECTIONS.COUNTRIES, locationInfo.countryCode);
      await setDoc(
        countryDocRef,
        {
          country: locationInfo.country,
          countryCode: locationInfo.countryCode,
          visits: increment(1),
          lastVisit: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Analytics tracking failed:', error.message);
    }
  }
}

// Track specific actions
export async function trackAction(action, details = {}) {
  try {
    if (typeof window === 'undefined' || !db) return;

    const visitorId = getVisitorId();
    const today = new Date().toISOString().split('T')[0];

    await addDoc(collection(db, COLLECTIONS.ACTIONS), {
      visitorId,
      action,
      details,
      timestamp: serverTimestamp(),
      date: today,
    });

    const dailyDocRef = doc(db, COLLECTIONS.DAILY_STATS, today);
    const actionCountField = {
      pdf_export: 'pdfExports',
      docx_export: 'docxExports',
      resume_created: 'resumesCreated',
      cover_letter_created: 'coverLettersCreated',
      json_export: 'jsonExports',
      json_import: 'jsonImports',
    }[action];

    if (actionCountField) {
      await setDoc(
        dailyDocRef,
        {
          // date is needed for the dashboard's orderBy('date') query when an
          // action is the first event of the day
          date: today,
          [actionCountField]: increment(1),
        },
        { merge: true }
      );
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Action tracking failed:', error.message);
    }
  }
}

// Get analytics summary (for admin dashboard)
export async function getAnalyticsSummary() {
  try {
    if (!db) return null;

    const summary = {
      totalVisits: 0,
      totalUniqueVisitors: 0,
      totalPdfExports: 0,
      totalDocxExports: 0,
      totalResumesCreated: 0,
      totalCoverLettersCreated: 0,
      countriesData: [],
      last30Days: [],
      topCountries: [],
    };

    const dailyStatsQuery = query(
      collection(db, COLLECTIONS.DAILY_STATS),
      orderBy('date', 'desc'),
      limit(30)
    );
    const dailySnapshot = await getDocs(dailyStatsQuery);

    dailySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      summary.last30Days.push(data);
      summary.totalVisits += data.pageViews || 0;
      summary.totalUniqueVisitors += data.uniqueVisitors || 0;
      summary.totalPdfExports += data.pdfExports || 0;
      summary.totalDocxExports += data.docxExports || 0;
      summary.totalResumesCreated += data.resumesCreated || 0;
      summary.totalCoverLettersCreated += data.coverLettersCreated || 0;
    });

    const countriesQuery = query(
      collection(db, COLLECTIONS.COUNTRIES),
      orderBy('visits', 'desc'),
      limit(20)
    );
    const countriesSnapshot = await getDocs(countriesQuery);

    countriesSnapshot.forEach((docSnap) => {
      summary.topCountries.push(docSnap.data());
    });

    return summary;
  } catch (error) {
    console.error('Failed to get analytics summary:', error);
    return null;
  }
}

export const ACTIONS = {
  PDF_EXPORT: 'pdf_export',
  DOCX_EXPORT: 'docx_export',
  RESUME_CREATED: 'resume_created',
  COVER_LETTER_CREATED: 'cover_letter_created',
  JSON_EXPORT: 'json_export',
  JSON_IMPORT: 'json_import',
  TEMPLATE_CHANGED: 'template_changed',
  VERSION_CREATED: 'version_created',
};
