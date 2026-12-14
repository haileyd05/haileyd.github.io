import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

export const reader = createReader(process.cwd(), keystaticConfig);

export interface HomepageData {
  eyebrow: string;
  heroTitleMain: string;
  heroTitleAccent: string;
  heroQuote: string;
  introText: string;
  portraitImage: string | null;
  portraitAlt: string;
  resumePdf: string;
  contactEmail: string;
}

export async function getHomepageData(): Promise<HomepageData> {
  const data = await reader.singletons.homepage.read();
  return {
    eyebrow: data?.eyebrow || 'Hailey D. · 2027, USA',
    heroTitleMain: data?.heroTitleMain || 'Speech-Language Pathology,',
    heroTitleAccent:
      data?.heroTitleAccent || 'Clinical Practice & Human Communication.',
    heroQuote:
      data?.heroQuote || 'Communication is connection. Connection is everything.',
    introText:
      data?.introText ||
      'Graduate clinician in Speech-Language Pathology documenting clinical training, applied projects, and ongoing reflections.',
    portraitImage: data?.portraitImage ?? null,
    portraitAlt: data?.portraitAlt || 'Portrait of Hailey D.',
    resumePdf: data?.resumePdf || '/resume/hailey-d-resume-sample.pdf',
    contactEmail: data?.contactEmail || 'hailey@haileyd.com',
  };
}

export async function getEducationEntries() {
  const items = await reader.collections.education.all();
  return items.sort((a, b) => (a.entry.order ?? 999) - (b.entry.order ?? 999));
}

export async function getShowcaseEntries() {
  const items = await reader.collections.showcase.all();
  return items.sort((a, b) => (a.entry.order ?? 999) - (b.entry.order ?? 999));
}

export async function getJournalEntries() {
  const items = await reader.collections.journal.all();
  return items.sort((a, b) => {
    const dateA = a.entry.publishedAt ? String(a.entry.publishedAt) : '';
    const dateB = b.entry.publishedAt ? String(b.entry.publishedAt) : '';
    return dateB.localeCompare(dateA);
  });
}

export function formatDisplayDate(value: string | null | undefined): string {
  if (!value) return '';
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
