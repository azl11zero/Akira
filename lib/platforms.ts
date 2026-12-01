import fs from 'fs';
import path from 'path';
import { PlatformLink } from '@/types';

const DATA_FILE = path.join(process.cwd(), 'data', 'platform-links.json');

export function getLocalPlatformLinks(): PlatformLink[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      const data = JSON.parse(content);
      if (Array.isArray(data)) return data;
    }
  } catch {}
  return [];
}

export function saveLocalPlatformLink(link: PlatformLink): PlatformLink[] {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const current = getLocalPlatformLinks();
    const existingIdx = current.findIndex((l) => l.id === link.id);
    let updated: PlatformLink[];
    if (existingIdx >= 0) {
      updated = [...current];
      updated[existingIdx] = link;
    } else {
      updated = [...current, link];
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(updated, null, 2), 'utf-8');
    return updated;
  } catch {
    return [];
  }
}

export function deleteLocalPlatformLink(id: string): void {
  try {
    const current = getLocalPlatformLinks();
    const filtered = current.filter((l) => l.id !== id);
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(filtered, null, 2), 'utf-8');
  } catch {}
}
