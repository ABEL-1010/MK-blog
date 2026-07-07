import { assignUniqueName, generateName } from './generate-name';
import { ADJECTIVES, NOUNS } from './word-lists';

const NAME_RE = /^[A-Za-z]+_[A-Za-z]+_\d{4}$/;

describe('generateName', () => {
  it('produces the Adjective_Noun_#### shape', () => {
    for (let i = 0; i < 200; i++) {
      expect(generateName()).toMatch(NAME_RE);
    }
  });

  it('only uses words from the constant lists', () => {
    const adjs = new Set<string>(ADJECTIVES);
    const nouns = new Set<string>(NOUNS);
    for (let i = 0; i < 200; i++) {
      const [adj, noun] = generateName().split('_');
      expect(adjs.has(adj)).toBe(true);
      expect(nouns.has(noun)).toBe(true);
    }
  });
});

describe('assignUniqueName', () => {
  it('returns a name that passes the exists check', async () => {
    const name = await assignUniqueName(() => Promise.resolve(false));
    expect(name).toMatch(NAME_RE);
  });

  it('retries until it finds a free name', async () => {
    const taken = new Set<string>();
    let calls = 0;
    const exists = (name: string) => {
      calls++;
      // First two candidates are "taken", the third is free.
      if (calls <= 2) {
        taken.add(name);
        return Promise.resolve(true);
      }
      return Promise.resolve(false);
    };

    const name = await assignUniqueName(exists);
    expect(calls).toBe(3);
    expect(taken.has(name)).toBe(false);
  });

  it('falls back to a wider suffix when every base candidate collides', async () => {
    let calls = 0;
    // Reject every plain candidate (within maxAttempts), accept the widened one.
    const exists = (name: string) => {
      calls++;
      return Promise.resolve(NAME_RE.test(name)); // widened names have an extra _digits
    };

    const name = await assignUniqueName(exists, 3);
    expect(calls).toBeGreaterThan(3);
    expect(name).not.toMatch(NAME_RE);
    expect(name).toMatch(/^[A-Za-z]+_[A-Za-z]+_\d{4}_\d{6}$/);
  });
});
