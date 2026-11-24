import dns from 'node:dns/promises';
import { extractEmails } from './sourcing';
import type { EmailHit } from './sourcing';

export interface EmailFinder {
  findPublishedEmail(websiteUrl: string, domain: string, name: string): Promise<EmailHit | undefined>;
}

type FetchLike = (url: string) => Promise<{ ok: boolean; text: () => Promise<string> }>;

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36';

const defaultFetcher: FetchLike = async (url) =>
  fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml' },
    signal: AbortSignal.timeout(8000),
  });

export function parsePublishedEmails(html: string, domain: string): string[] {
  const decoded = html
    .replace(/&#64;|&commat;|&#64/gi, '@')
    .replace(/&amp;/gi, '&')
    .replace(/&#46;|&period;/gi, '.');
  const mailto = [...decoded.matchAll(/mailto:\s*([\w.+-]+@[\w.-]+\.[a-zA-Z]{2,})/gi)].map((m) => m[1]);
  return extractEmails([...mailto, decoded].join('\n'), domain);
}

export async function domainAcceptsMail(domain: string): Promise<boolean> {
  try {
    const mx = await dns.resolveMx(domain);
    if (mx.length > 0) return true;
    await dns.resolve4(domain);
    return true;
  } catch {
    return false;
  }
}

const PATHS = ['/impressum', '/kontakt', '/contact', ''];

export class LocalEmailFinder implements EmailFinder {
  constructor(
    private readonly opts: {
      fetcher?: FetchLike;
      mxCheck?: (domain: string) => Promise<boolean>;
      paths?: string[];
    } = {},
  ) {}

  async findPublishedEmail(websiteUrl: string, domain: string, _name: string): Promise<EmailHit | undefined> {
    let parsed: URL;
    try {
      parsed = new URL(websiteUrl);
    } catch {
      return undefined;
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) return undefined;
    if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|\[::1\])/i.test(parsed.hostname)) return undefined;
    const base = `${parsed.protocol}//${parsed.host}`;
    for (const path of this.opts.paths ?? PATHS) {
      try {
        const res = await (this.opts.fetcher ?? defaultFetcher)(`${base}${path}`);
        if (!res.ok) continue;
        const emails = parsePublishedEmails(await res.text(), domain);
        if (emails.length === 0) continue;
        const verified = await (this.opts.mxCheck ?? domainAcceptsMail)(domain);
        return { email: emails[0], verified };
      } catch {
        continue;
      }
    }
    return undefined;
  }
}

export class FallbackEmailFinder implements EmailFinder {
  constructor(
    private readonly primary: EmailFinder,
    private readonly fallback: EmailFinder,
  ) {}

  async findPublishedEmail(websiteUrl: string, domain: string, name: string): Promise<EmailHit | undefined> {
    const hit = await this.primary.findPublishedEmail(websiteUrl, domain, name);
    return hit ?? this.fallback.findPublishedEmail(websiteUrl, domain, name);
  }
}
