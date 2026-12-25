import { describe, expect, it } from 'vitest';
import { experienceConfig } from '../../src/config/experience.config';
import { beatAt, mp4First, pickSources } from '../../src/video/VideoExperience';

const v = experienceConfig.video;

describe('pickSources', () => {
  it('tries the portrait files first on tall screens, landscape as the fallback', () => {
    const p = pickSources(true, v.sources).map((s) => s.src);
    expect(p.slice(0, 2)).toEqual(v.sources.portrait.map((s) => s.src));
    expect(p.slice(2)).toEqual(v.sources.landscape.map((s) => s.src));
  });
  it('tries landscape first on wide screens', () => {
    expect(pickSources(false, v.sources)[0]?.src).toBe(v.sources.landscape[0]?.src);
  });
  it('lists WebM before MP4 in each aspect (open codec first, Safari falls through to MP4)', () => {
    expect(v.sources.landscape.map((s) => s.type)).toEqual(['video/webm', 'video/mp4']);
    expect(v.sources.portrait.map((s) => s.type)).toEqual(['video/webm', 'video/mp4']);
  });
});

describe('mp4First', () => {
  const list = pickSources(true, v.sources);
  it('puts MP4 before WebM on Safari and keeps the portrait-first order inside each format', () => {
    const p = mp4First(list, true);
    expect(p.map((s) => s.type)).toEqual(['video/mp4', 'video/mp4', 'video/webm', 'video/webm']);
    expect(p[0]?.src).toContain('portrait');
    expect(p).toHaveLength(list.length);
  });
  it('changes nothing elsewhere', () => {
    expect(mp4First(list, false)).toEqual(list);
  });
});

describe('beatAt (live-region mirror of the video)', () => {
  it.each([
    [0, null],
    [4.99, null],
    [5, 'first'],
    [7.9, 'first'],
    [8, 'second'],
    [99, 'second'],
  ])('t=%s → %s', (t, expected) => {
    expect(beatAt(t, [{ at: 5, label: 'first' }, { at: 8, label: 'second' }])).toBe(expected);
  });
  it('says nothing when there are no beats', () => {
    expect(beatAt(3, [])).toBeNull();
  });
  it('tells the shipped story in order and ends by announcing the portfolio', () => {
    const told = v.beats.map((b) => beatAt(b.at, v.beats));
    expect(told).toEqual(v.beats.map((b) => b.label));
    expect(told.at(-1)).toBe('Opening portfolio');
  });
});
