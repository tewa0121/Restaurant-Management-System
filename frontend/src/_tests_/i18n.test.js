import { describe, it, expect } from 'vitest';
import am from '../i18n/am';
import { translate, interpolate } from '../i18n/translate';
import { PORTALS } from '../components/layout/portalConfig';

const collectNavStrings = () => {
  const out = new Set();
  Object.values(PORTALS).forEach((portal) => {
    out.add(portal.roleName);
    out.add(portal.portalTitle);
    out.add(portal.subtitle);
    (portal.sections || []).forEach((section) => {
      if (section.title) out.add(section.title);
      section.items.forEach((item) => out.add(item.label));
    });
  });
  return [...out].filter(Boolean);
};

describe('translate', () => {
  it('returns the Amharic text when one exists', () => {
    expect(translate(am, 'Dashboard')).toBe('ዳሽቦርድ');
  });
  it('falls back to the original English for unknown strings', () => {
    expect(translate(am, 'A sentence nobody translated yet')).toBe('A sentence nobody translated yet');
  });
  it('never throws on empty or missing input', () => {
    expect(translate(am, undefined)).toBe('');
    expect(translate(undefined, 'Save')).toBe('Save');
  });
  it('fills {placeholders} and leaves unknown ones visible', () => {
    expect(interpolate('Hello {name}, table {table}', { name: 'Abebe' })).toBe('Hello Abebe, table {table}');
  });
});

describe('Amharic dictionary', () => {
  it('has no empty translations', () => {
    Object.entries(am).forEach(([key, value]) => {
      expect(value && value.trim(), `empty translation for "${key}"`).toBeTruthy();
    });
  });
  it('translates every sidebar label, section title and portal name', () => {
    const missing = collectNavStrings().filter((text) => !am[text]);
    expect(missing).toEqual([]);
  });
  it('contains actual Ethiopic script (guards against a pasted-in English value)', () => {
    Object.entries(am).forEach(([key, value]) => {
      expect(/[\u1200-\u137F]/.test(value), `"${key}" has no Ethiopic characters`).toBe(true);
    });
  });
});
