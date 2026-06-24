/**
 * Paradigm Sprite Infinite — Deterministic RNG: xoshiro256** + SplitMix64
 *
 * Exact port/distillation of the canonical implementation from the Paradigm kernel.
 * This is the ONLY source of randomness in the platform.
 *
 * Given the same seed, produces bit-identical sequences across platforms.
 * Reference: Blackman & Vigna, "Scrambled Linear Pseudorandom Number Generators"
 *
 * All sprite/layer/animation/ability decisions MUST go through an instance of this.
 */

function splitmix64(seed: bigint): () => bigint {
  let state = BigInt.asUintN(64, seed);
  return () => {
    state = BigInt.asUintN(64, state + 0x9e3779b97f4a7c15n);
    let z = state;
    z = BigInt.asUintN(64, (z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n);
    z = BigInt.asUintN(64, (z ^ (z >> 27n)) * 0x94d049bb133111ebn);
    return BigInt.asUintN(64, z ^ (z >> 31n));
  };
}

function rotl(x: bigint, k: bigint): bigint {
  return BigInt.asUintN(64, (x << k) | (x >> (64n - k)));
}

export interface DeterministicRng {
  nextU64(): bigint;
  nextF64(): number;
  nextInt(min?: number, max?: number): number;
  nextGaussian(): number;
  nextBool(): boolean;
  nextChoice<T>(options: T[]): T;
  fork(key: string): Xoshiro256StarStar;
}

/**
 * xoshiro256** — the platform's deterministic PRNG.
 */
export class Xoshiro256StarStar implements DeterministicRng {
  private s0: bigint;
  private s1: bigint;
  private s2: bigint;
  private s3: bigint;
  public readonly hash: string;
  private _hasSpare: boolean;
  private _spare: number;

  constructor(seed: string | bigint) {
    if (typeof seed === 'string') {
      const isHex = /^[0-9a-fA-F]{1,64}$/.test(seed);
      if (isHex) {
        const h = seed.padEnd(64, '0').slice(0, 64);
        this.s0 = BigInt.asUintN(64, BigInt('0x' + h.slice(0, 16)));
        this.s1 = BigInt.asUintN(64, BigInt('0x' + h.slice(16, 32)));
        this.s2 = BigInt.asUintN(64, BigInt('0x' + h.slice(32, 48)));
        this.s3 = BigInt.asUintN(64, BigInt('0x' + h.slice(48, 64)));
      } else {
        const [s0, s1, s2, s3] = this.seedFromString(seed);
        this.s0 = s0;
        this.s1 = s1;
        this.s2 = s2;
        this.s3 = s3;
      }
      this.hash = seed;
    } else {
      const sm = splitmix64(BigInt.asUintN(64, seed));
      this.s0 = sm();
      this.s1 = sm();
      this.s2 = sm();
      this.s3 = sm();
      this.hash = seed.toString(16).padStart(64, '0');
    }
    this._hasSpare = false;
    this._spare = 0;
  }

  private seedFromString(value: string): [bigint, bigint, bigint, bigint] {
    let s0 = 0x243f6a8885a308d3n;
    let s1 = 0x13198a2e03707344n;
    let s2 = 0xa4093822299f31d0n;
    let s3 = 0x082efa98ec4e6c89n;

    for (let i = 0; i < value.length; i++) {
      const code = BigInt(value.codePointAt(i) ?? 0);
      s0 = BigInt.asUintN(64, s0 ^ (code + 0x9e3779b97f4a7c15n + ((s0 << 6n) ^ (s0 >> 2n))));
      s1 = BigInt.asUintN(64, s1 + (code ^ s0));
      s2 = BigInt.asUintN(64, s2 ^ (code + 0xC13FA9A902A6328Fn + ((s2 << 5n) ^ (s2 >> 3n))));
      s3 = BigInt.asUintN(64, s3 + (code ^ s2));
    }
    return [s0, s1, s2, s3];
  }

  nextU64(): bigint {
    const result = BigInt.asUintN(64, rotl(BigInt.asUintN(64, this.s1 * 5n), 7n) * 9n);

    const t = BigInt.asUintN(64, this.s1 << 17n);
    this.s2 ^= this.s0;
    this.s3 ^= this.s1;
    this.s1 ^= this.s2;
    this.s0 ^= this.s3;
    this.s2 ^= t;
    this.s3 = BigInt.asUintN(64, rotl(this.s3, 45n));

    return result;
  }

  nextF64(): number {
    const u = this.nextU64();
    const mantissa = u & ((1n << 52n) - 1n);
    const exponent = 1023n << 52n;
    const bits = BigInt.asUintN(64, exponent | mantissa);
    const buffer = new ArrayBuffer(8);
    const view = new DataView(buffer);
    view.setBigUint64(0, bits, false);
    return view.getFloat64(0, false) - 1.0;
  }

  nextInt(min: number = 0, max: number = 100): number {
    return Math.floor(this.nextF64() * (max - min + 1)) + min;
  }

  nextGaussian(): number {
    if (this._hasSpare) {
      this._hasSpare = false;
      return this._spare;
    }
    let u: number, v: number, s: number;
    do {
      u = this.nextF64() * 2 - 1;
      v = this.nextF64() * 2 - 1;
      s = u * u + v * v;
    } while (s >= 1 || s === 0);

    const mul = Math.sqrt(-2 * Math.log(s) / s);
    this._spare = v * mul;
    this._hasSpare = true;
    return u * mul;
  }

  nextBool(): boolean {
    return this.nextF64() < 0.5;
  }

  nextChoice<T>(options: T[]): T {
    if (options.length === 0) {
      throw new Error("Cannot choose from an empty array.");
    }
    const index = this.nextInt(0, options.length - 1);
    return options[index];
  }

  fork(key: string): Xoshiro256StarStar {
    let hash = 0n;
    for (let i = 0; i < key.length; i++) {
      hash = BigInt.asUintN(64, hash * 31n + BigInt(key.charCodeAt(i)));
    }
    const seed = BigInt.asUintN(64, this.nextU64() ^ hash);
    return new Xoshiro256StarStar(seed);
  }
}

/**
 * Create a deterministic RNG from a seed's content hash.
 * Standard entry point for all platform randomness (sprite layers, animation offsets, palettes, abilities, etc.).
 */
export function rngFromHash(hash: string): Xoshiro256StarStar {
  return new Xoshiro256StarStar(hash);
}

/**
 * Helper: create a fresh RNG from a stable phrase (for curated seeds / tests).
 */
export function rngFromPhrase(phrase: string): Xoshiro256StarStar {
  return rngFromHash(phrase);
}
