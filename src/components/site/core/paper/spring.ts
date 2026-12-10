"use client";

/**
 * Spring physics — an exact port of @domgl/motion (the codrops-paper motion
 * vendor library). Analytic closed-form integration: the spring state is
 * advanced by evaluating the damped-harmonic-oscillator solution at t+dt
 * (coefficients cached per dt), which is stable at any step size and needs
 * no iteration. Springs "sleep" once within rest thresholds, so idle springs
 * cost nothing.
 *
 * Params are expressed as `response` (seconds to ~respond) and
 * `dampingRatio` (1 = critically damped, no overshoot) — the same tuning
 * language every codrops-paper component uses.
 */

export interface SpringParams {
  /** Seconds the spring takes to substantially reach its target. */
  response: number;
  /** 1 = critically damped; <1 overshoots. */
  dampingRatio?: number;
  /** Bounce alternative to dampingRatio (1 = full bounce, 0 = none). */
  bounce?: number;
  mass?: number;
}

interface RawParams {
  stiffness: number;
  damping: number;
  mass: number;
}

export interface SpringTuning {
  stiffness: number;
  damping: number;
  mass: number;
  restVelocity: number;
  restDisplacement: number;
}

const REST_VELOCITY = 0.001;
const REST_DISPLACEMENT = 0.001;

const isSpringParams = (t: SpringParams | RawParams): t is SpringParams =>
  (t as SpringParams).response !== undefined;

/** response/dampingRatio/mass → stiffness/damping/mass. */
function toRaw(t: SpringParams | RawParams): RawParams {
  if (!isSpringParams(t))
    return { stiffness: t.stiffness, damping: t.damping, mass: t.mass };

  const mass = t.mass ?? 1;
  const dampingRatio =
    t.dampingRatio ?? (t.bounce !== undefined ? 1 - t.bounce : 1);
  const stiffness = (2 * Math.PI) / Math.max(t.response, 1e-4) ** 2 * mass;
  const damping = 2 * dampingRatio * Math.sqrt(stiffness * mass);

  return { stiffness, damping, mass };
}

function tune(
  t: SpringParams | RawParams,
  o?: Partial<Pick<SpringTuning, "restVelocity" | "restDisplacement">>,
): SpringTuning {
  return {
    ...toRaw(t),
    restVelocity: o?.restVelocity ?? REST_VELOCITY,
    restDisplacement: o?.restDisplacement ?? REST_DISPLACEMENT,
  };
}

/** Closed-form solution coefficients for a spring stepped by `dt`. */
interface Coefficients {
  a: number;
  b: number;
  c: number;
  d: number;
}

function coefficients(s: SpringTuning, dt: number): Coefficients {
  const { stiffness, damping, mass } = s;

  const omega0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));

  if (zeta < 1) {
    // Underdamped — oscillating decay.
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);

    const decay = Math.exp(-zeta * omega0 * dt);
    const cos = Math.cos(omegaD * dt);
    const sin = Math.sin(omegaD * dt);
    const zetaOmega = zeta * omega0;

    return {
      a: decay * (cos + (zetaOmega / omegaD) * sin),
      b: decay * (sin / omegaD),
      c: decay * (-(zetaOmega * zetaOmega) / omegaD - omegaD) * sin,
      d: decay * (cos - (zetaOmega / omegaD) * sin),
    };
  }

  if (zeta === 1) {
    // Critically damped.
    const decay = Math.exp(-omega0 * dt);

    return {
      a: decay * (1 + omega0 * dt),
      b: decay * dt,
      c: decay * (-omega0 * omega0 * dt),
      d: decay * (1 - omega0 * dt),
    };
  }

  // Overdamped — two real roots.
  const root = Math.sqrt(zeta * zeta - 1);
  const r1 = -omega0 * (zeta - root);
  const r2 = -omega0 * (zeta + root);

  const e1 = Math.exp(r1 * dt);
  const e2 = Math.exp(r2 * dt);
  const inv = 1 / (r1 - r2);

  return {
    a: (-r2 * e1 + r1 * e2) * inv,
    b: (e1 - e2) * inv,
    c: (-r1 * r2 * e1 + r1 * r2 * e2) * inv,
    d: (r1 * e1 - r2 * e2) * inv,
  };
}

function advance(
  spring: { value: number; velocity: number; target: number },
  s: SpringTuning,
  dt: number,
  coef?: Coefficients,
): boolean {
  const c = coef ?? coefficients(s, dt);

  const x = spring.value - spring.target;
  const v = spring.velocity;

  const nextX = c.a * x + c.b * v;
  const nextV = c.c * x + c.d * v;

  if (Math.abs(nextX) < s.restDisplacement && Math.abs(nextV) < s.restVelocity) {
    spring.value = spring.target;
    spring.velocity = 0;
    return false;
  }

  spring.value = spring.target + nextX;
  spring.velocity = nextV;
  return true;
}

/** A single spring value — set a target and step it on a clock. */
export class Spring {
  value: number;
  velocity = 0;
  target: number;
  sleeping = true;
  config: SpringTuning;

  constructor(
    value: number,
    params: SpringParams,
    tuning?: Partial<Pick<SpringTuning, "restVelocity" | "restDisplacement">>,
  ) {
    this.value = value;
    this.target = value;
    this.config = tune(params, tuning);
  }

  setParams(params: SpringParams): this {
    this.config = { ...this.config, ...toRaw(params) };
    return this;
  }

  setTarget(target: number): this {
    if (target !== this.target) {
      this.target = target;
      this.sleeping = false;
    }
    return this;
  }

  addVelocity(v: number): this {
    this.velocity += v;
    this.sleeping = false;
    return this;
  }

  snap(value: number): this {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.sleeping = true;
    return this;
  }

  step(dt: number, coef?: Coefficients): boolean {
    if (this.sleeping) return false;
    const awake = advance(this, this.config, dt, coef);
    this.sleeping = !awake;
    return awake;
  }
}

/** A batch of N springs × C channels, stepped with shared coefficients. */
export class SpringSet {
  readonly count: number;
  readonly channels: number;

  private values: Float32Array;
  private velocities: Float32Array;
  private targets: Float32Array;
  private awake: Uint8Array;

  private config: SpringTuning;
  private coefDt = -1;
  private coef: Coefficients | null = null;
  private activeCount = 0;

  constructor(
    count: number,
    channels: number,
    params: SpringParams,
    tuning?: Partial<Pick<SpringTuning, "restVelocity" | "restDisplacement">>,
  ) {
    this.count = count;
    this.channels = channels;

    const total = count * channels;
    this.values = new Float32Array(total);
    this.velocities = new Float32Array(total);
    this.targets = new Float32Array(total);
    this.awake = new Uint8Array(count);
    this.config = tune(params, tuning);
  }

  get active(): number {
    return this.activeCount;
  }

  setParams(params: SpringParams): this {
    this.config = { ...this.config, ...toRaw(params) };
    this.coefDt = -1;
    return this;
  }

  private wake(i: number) {
    if (this.awake[i] === 0) {
      this.awake[i] = 1;
      this.activeCount++;
    }
  }

  setTarget(i: number, channel: number, value: number) {
    const at = i * this.channels + channel;
    if (this.targets[at] !== value) {
      this.targets[at] = value;
      this.wake(i);
    }
  }

  setTargets(i: number, ...values: number[]) {
    const base = i * this.channels;
    let woke = false;

    for (let c = 0; c < this.channels; c++) {
      if (this.targets[base + c] !== values[c]) {
        this.targets[base + c] = values[c];
        woke = true;
      }
    }

    if (woke) this.wake(i);
  }

  addVelocity(i: number, channel: number, v: number) {
    this.velocities[i * this.channels + channel] += v;
    this.wake(i);
  }

  snap(i: number, ...values: number[]) {
    const base = i * this.channels;

    for (let c = 0; c < this.channels; c++) {
      this.values[base + c] = values[c];
      this.targets[base + c] = values[c];
      this.velocities[base + c] = 0;
    }

    if (this.awake[i] === 1) {
      this.awake[i] = 0;
      this.activeCount--;
    }
  }

  get(i: number, channel: number): number {
    return this.values[i * this.channels + channel];
  }

  /** Step every awake spring by dt seconds. Returns the still-awake count. */
  step(dt: number): number {
    if (this.activeCount === 0) return 0;

    if (dt !== this.coefDt || this.coef === null) {
      this.coef = coefficients(this.config, dt);
      this.coefDt = dt;
    }

    const { a, b, c, d } = this.coef!;
    const { restDisplacement, restVelocity } = this.config;

    const channels = this.channels;
    const values = this.values;
    const velocities = this.velocities;
    const targets = this.targets;
    const awake = this.awake;

    for (let i = 0; i < this.count; i++) {
      if (awake[i] === 0) continue;

      const base = i * channels;
      let stillAwake = false;

      for (let ch = 0; ch < channels; ch++) {
        const at = base + ch;

        const x = values[at] - targets[at];
        const v = velocities[at];

        const nextX = a * x + b * v;
        const nextV = c * x + d * v;

        if (
          Math.abs(nextX) < restDisplacement &&
          Math.abs(nextV) < restVelocity
        ) {
          values[at] = targets[at];
          velocities[at] = 0;
        } else {
          values[at] = targets[at] + nextX;
          velocities[at] = nextV;
          stillAwake = true;
        }
      }

      if (!stillAwake) {
        awake[i] = 0;
        this.activeCount--;
      }
    }

    return this.activeCount;
  }
}
