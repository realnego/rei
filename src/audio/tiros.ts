/**
 * Som das armas: cada tiro é montado em camadas a partir do perfil da arma (data/sons_armas.json).
 *
 * A parte pura — `perfilDaArma`, `planoDoTiro`, `planoDaRecarga`, `planoDoGolpe` — decide O QUE
 * toca e quando, e é testada sem áudio. A parte com Web Audio — `criarMotorDeSom` — só toca o plano.
 * Tudo é sintetizado na hora: nenhum arquivo de som, funciona offline.
 */
import DADOS from '../../data/sons_armas.json';

/** Uma camada com volume, frequência e duração. */
export interface Camada { vol: number; f?: number; f0?: number; f1?: number; hp?: number; dur: number; brilho?: number }

/** Perfil de uma arma, como vem do JSON. */
export interface Perfil {
  n: string;
  tipo: 'fogo' | 'corpo';
  acao?: string;
  capsula?: 'metal' | 'plastico' | null;
  cadencia?: number;
  supersonico?: number;
  estalo?: Camada; corpo?: Camada; grave?: Camada;
  distorcao?: number; cauda?: number; variacao?: number; mecanica_vol?: number;
  vento?: Camada; impacto?: Camada; metal?: number; madeira?: number;
}

/** Um som elementar marcado no tempo, que o motor sabe tocar. */
export type Evento =
  | { k: 'estalo'; t: number; vol: number; hp: number; dur: number }
  | { k: 'supersonico'; t: number; vol: number }
  | { k: 'corpo'; t: number; vol: number; f0: number; f1: number; dur: number }
  | { k: 'grave'; t: number; vol: number; f: number; dur: number }
  | { k: 'clique'; t: number; vol: number; f: number; q: number; dur: number }
  | { k: 'raspa'; t: number; vol: number; f0: number; f1: number; dur: number }
  | { k: 'ping'; t: number; vol: number; f: number; dur: number }
  | { k: 'toc'; t: number; vol: number; f: number; dur: number };

/** O plano de um ou mais tiros: eventos e como eles passam pela rua. */
export interface Plano { eventos: Evento[]; distorcao: number; cauda: number; corte: number; vol: number; pan: number }

export const PERFIS = DADOS.perfis as Record<string, Perfil>;
const ARMAS = DADOS.armas.map(a => ({ re: new RegExp(a.padrao, 'i'), perfil: a.perfil }));
const DIST = DADOS.distancia;
/** Parâmetros do eco da rua (impulso do reverb). */
export const RUA = DADOS.rua as unknown as { duracao: number; reflexos: number[]; ecos: [number, number][]; decaimento: number };

/** O id do perfil de som de uma arma pelo nome dela (o primeiro padrão que casa). */
export function perfilDaArma(nome: string): string {
  for (const a of ARMAS) if (a.re.test(nome || '')) return a.perfil;
  return 'mao';
}

type Rnd = () => number;
/** Quanto a mecânica e a cápsula soam perto do tiro (o tiro passa pelo compressor; eles não podem competir). */
const MEC = 0.35;
const varia = (rnd: Rnd, v: number) => 1 + (rnd() * 2 - 1) * v;

/** Os cliques da mecânica depois de cada disparo (slide voltando, cão armando...). */
function mecanicaDoTiro(p: Perfil, t: number, vol: number): Evento[] {
  const m = vol * (p.mecanica_vol ?? 1) * MEC;
  switch (p.acao) {
    case 'slide': return [{ k: 'clique', t: t + 0.018, vol: 0.22 * m, f: 3600, q: 6, dur: 0.012 }, { k: 'clique', t: t + 0.04, vol: 0.28 * m, f: 2600, q: 5, dur: 0.016 }];
    case 'ferrolho_aberto': return [{ k: 'clique', t: t + 0.03, vol: 0.18 * m, f: 1900, q: 4, dur: 0.02 }];
    case 'fuzil': return [{ k: 'clique', t: t + 0.022, vol: 0.16 * m, f: 2900, q: 6, dur: 0.014 }];
    case 'revolver': return [{ k: 'clique', t: t - 0.06, vol: 0.12 * m, f: 4200, q: 9, dur: 0.008 }];   // o cão caindo antes
    default: return [];
  }
}

/** A cápsula batendo no chão (quica duas ou três vezes). */
function capsulaDoTiro(p: Perfil, t: number, vol: number, rnd: Rnd): Evento[] {
  if (!p.capsula) return [];
  const t0 = t + 0.38 + rnd() * 0.25;
  if (p.capsula === 'plastico') return [{ k: 'toc', t: t0, vol: 0.12 * vol * MEC, f: 700 + rnd() * 200, dur: 0.05 }, { k: 'toc', t: t0 + 0.11, vol: 0.06 * vol * MEC, f: 650, dur: 0.04 }];
  const f = 4200 + rnd() * 2400;
  return [0, 0.09 + rnd() * 0.04, 0.16 + rnd() * 0.04].map((d, k) => ({ k: 'ping' as const, t: t0 + d, vol: (0.07 / (k + 1)) * vol * MEC, f: f * (1 + k * 0.03), dur: 0.06 - k * 0.012 }));
}

/**
 * O plano de `n` tiros seguidos da arma `perfilId`.
 * @param dist 0 = o tiro é do jogador, 1 = tiroteio do outro lado da rua.
 * @param t0 quando começa, em segundos a partir de agora.
 * @param pan -1 esquerda, 0 meio, 1 direita.
 */
export function planoDoTiro(perfilId: string, n = 1, dist = 0, t0 = 0, rnd: Rnd = Math.random, pan = 0): Plano {
  const p = PERFIS[perfilId] ?? PERFIS.pistola_9;
  if (p.tipo === 'corpo') return planoDoGolpe(perfilId, n, dist, t0, rnd, pan);
  const ev: Evento[] = []; const v = p.variacao ?? 0.05; const gap = p.cadencia ?? 0.2;
  const longe = Math.min(1, Math.max(0, dist));
  for (let k = 0; k < n; k++) {
    // rajada: um leve atraso aleatório, e os últimos tiros um pouco mais fracos (o cano sobe)
    const t = t0 + k * gap * varia(rnd, 0.08); const vol = varia(rnd, v) * (k > 0 && n > 2 ? 0.92 : 1); const tom = varia(rnd, v);
    const E = p.estalo!, C = p.corpo!, G = p.grave!;
    ev.push({ k: 'estalo', t, vol: E.vol * vol, hp: E.hp! * tom, dur: E.dur });
    if (p.supersonico) ev.push({ k: 'supersonico', t, vol: p.supersonico * vol * (1 - longe * 0.4) });
    ev.push({ k: 'corpo', t, vol: C.vol * vol, f0: C.f0! * tom, f1: C.f1!, dur: C.dur * varia(rnd, v) });
    ev.push({ k: 'grave', t, vol: G.vol * vol, f: G.f! * tom, dur: G.dur });
    if (longe < 0.6) { ev.push(...mecanicaDoTiro(p, t, vol)); if (k === n - 1 || n < 4) ev.push(...capsulaDoTiro(p, t, vol, rnd)); }
  }
  // depois da sequência: a bomba da escopeta, o ferrolho do sniper
  const fim = t0 + (n - 1) * gap;
  if (longe < 0.6) {
    if (p.acao === 'bomba') ev.push({ k: 'raspa', t: fim + 0.32, vol: 0.3 * MEC, f0: 1400, f1: 900, dur: 0.09 }, { k: 'clique', t: fim + 0.42, vol: 0.4 * MEC, f: 1700, q: 4, dur: 0.03 }, { k: 'raspa', t: fim + 0.47, vol: 0.28 * MEC, f0: 900, f1: 1500, dur: 0.08 }, { k: 'clique', t: fim + 0.56, vol: 0.45 * MEC, f: 2100, q: 4, dur: 0.03 });
    if (p.acao === 'ferrolho') ev.push({ k: 'clique', t: fim + 0.5, vol: 0.3 * MEC, f: 2300, q: 6, dur: 0.02 }, { k: 'raspa', t: fim + 0.56, vol: 0.25 * MEC, f0: 1800, f1: 1100, dur: 0.12 }, { k: 'raspa', t: fim + 0.72, vol: 0.25 * MEC, f0: 1100, f1: 1900, dur: 0.1 }, { k: 'clique', t: fim + 0.84, vol: 0.35 * MEC, f: 2600, q: 6, dur: 0.02 });
  }
  return {
    eventos: ev, distorcao: p.distorcao ?? 0.5,
    cauda: (p.cauda ?? 0.5) * (1 + longe * (DIST.cauda_longe - 1)),
    corte: DIST.corte_perto * Math.pow(DIST.corte_longe / DIST.corte_perto, longe),
    vol: 1 - longe * (1 - DIST.vol_longe), pan,
  };
}

/** Golpe corpo a corpo: o vento do braço (ou da lâmina) e a pancada. */
export function planoDoGolpe(perfilId: string, n = 1, dist = 0, t0 = 0, rnd: Rnd = Math.random, pan = 0): Plano {
  const p = PERFIS[perfilId] ?? PERFIS.mao; const ev: Evento[] = [];
  for (let k = 0; k < n; k++) {
    const t = t0 + k * 0.32; const V = p.vento!, I = p.impacto!; const tom = varia(rnd, 0.08);
    ev.push({ k: 'raspa', t, vol: V.vol, f0: V.f! * 0.6 * tom, f1: V.f! * 1.4 * tom, dur: V.dur });
    const ti = t + V.dur * 0.8;
    ev.push({ k: 'grave', t: ti, vol: I.vol, f: I.f! * tom, dur: I.dur });
    ev.push({ k: 'estalo', t: ti, vol: I.vol * 0.5, hp: I.brilho!, dur: 0.012 });
    if (p.metal) ev.push({ k: 'ping', t: ti + 0.004, vol: p.metal * 0.2, f: 3100 * tom, dur: 0.08 });
    if (p.madeira) ev.push({ k: 'toc', t: ti, vol: p.madeira * 0.5, f: 900 * tom, dur: 0.07 });
  }
  return { eventos: ev, distorcao: 0.2, cauda: 0.12, corte: DIST.corte_perto * Math.pow(DIST.corte_longe / DIST.corte_perto, dist), vol: 1 - dist * 0.6, pan };
}

/** Recarga do jeito da arma: pente, tambor do revólver, cartucho por cartucho na escopeta. */
export function planoDaRecarga(perfilId: string, rnd: Rnd = Math.random): Plano {
  const p = PERFIS[perfilId] ?? PERFIS.pistola_9; const ev: Evento[] = [];
  const cl = (t: number, vol: number, f: number, q = 5, dur = 0.018) => ev.push({ k: 'clique', t, vol, f, q, dur });
  const rp = (t: number, vol: number, f0: number, f1: number, dur: number) => ev.push({ k: 'raspa', t, vol, f0, f1, dur });
  switch (p.acao) {
    case 'revolver': {
      cl(0, 0.3, 2800, 7); rp(0.08, 0.15, 1500, 2500, 0.1);
      for (let k = 0; k < 4; k++) ev.push({ k: 'ping', t: 0.3 + k * 0.05 + rnd() * 0.03, vol: 0.06, f: 3800 + rnd() * 1500, dur: 0.05 });
      for (let k = 0; k < 3; k++) cl(0.75 + k * 0.14, 0.18, 3200, 8, 0.01);
      cl(1.25, 0.35, 2400, 6); cl(1.45, 0.3, 4200, 9, 0.01); break;
    }
    case 'bomba': case 'basculante': {
      if (p.acao === 'basculante') { cl(0, 0.4, 1800, 4, 0.03); ev.push({ k: 'toc', t: 0.2, vol: 0.12, f: 700, dur: 0.05 }, { k: 'toc', t: 0.27, vol: 0.1, f: 650, dur: 0.05 }); }
      const n = p.acao === 'basculante' ? 2 : 4;
      for (let k = 0; k < n; k++) { rp(0.35 + k * 0.32, 0.15, 900, 1300, 0.07); cl(0.43 + k * 0.32, 0.3, 1600, 5, 0.025); }
      const f = 0.35 + n * 0.32;
      if (p.acao === 'bomba') { rp(f + 0.1, 0.3, 1400, 900, 0.09); cl(f + 0.2, 0.4, 1700, 4, 0.03); rp(f + 0.25, 0.28, 900, 1500, 0.08); cl(f + 0.34, 0.45, 2100, 4, 0.03); }
      else cl(f + 0.1, 0.5, 1500, 4, 0.035);
      break;
    }
    case 'ferrolho': {
      cl(0, 0.3, 2300, 6); rp(0.06, 0.25, 1800, 1100, 0.12); rp(0.45, 0.2, 1200, 1700, 0.1); cl(0.58, 0.35, 1900, 5, 0.025);
      rp(0.75, 0.25, 1100, 1900, 0.1); cl(0.87, 0.35, 2600, 6); break;
    }
    default: {   // pente: solta, cai, entra, puxa o ferrolho/slide
      cl(0, 0.25, 3000, 7, 0.012); ev.push({ k: 'toc', t: 0.12, vol: 0.12, f: 520, dur: 0.06 });
      rp(0.45, 0.14, 1400, 2200, 0.06); cl(0.52, 0.5, 1500, 3, 0.03);
      const fz = p.acao === 'fuzil' || p.acao === 'ferrolho_aberto';
      rp(0.78, 0.25, fz ? 1300 : 2000, fz ? 900 : 1400, fz ? 0.12 : 0.07); cl(fz ? 0.95 : 0.86, 0.45, fz ? 2000 : 2800, 5, 0.022);
    }
  }
  return { eventos: ev, distorcao: 0.1, cauda: 0.1, corte: DIST.corte_perto, vol: 1, pan: 0 };
}

/** Gatilho em seco (sem bala) e arma engasgada. */
export function planoDoSeco(travada = false): Plano {
  const ev: Evento[] = [{ k: 'clique', t: 0, vol: 0.4, f: 3400, q: 8, dur: 0.012 }];
  if (travada) ev.push({ k: 'raspa', t: 0.08, vol: 0.2, f0: 1500, f1: 1100, dur: 0.06 }, { k: 'clique', t: 0.16, vol: 0.3, f: 1900, q: 4, dur: 0.02 });
  return { eventos: ev, distorcao: 0, cauda: 0.05, corte: DIST.corte_perto, vol: 1, pan: 0 };
}

/* ======================= tocador (Web Audio) ======================= */

/** O impulso do eco da rua: reflexos das paredes, ecos de prédio e uma cauda que perde o agudo. */
export function impulsoDaRua(sr: number, rnd: Rnd = Math.random): [Float32Array, Float32Array] {
  const n = Math.floor(sr * RUA.duracao); const L = new Float32Array(n), R = new Float32Array(n);
  for (const ch of [L, R]) {
    RUA.reflexos.forEach((t, k) => { const i = Math.floor((t + rnd() * 0.003) * sr); if (i < n) ch[i] += (rnd() < 0.5 ? -1 : 1) * (0.55 - k * 0.06); });
    for (const [t, a] of RUA.ecos) { const i0 = Math.floor((t + rnd() * 0.01) * sr); for (let j = 0; j < sr * 0.012 && i0 + j < n; j++) ch[i0 + j] += (rnd() * 2 - 1) * a * Math.exp(-j / (sr * 0.004)); }
    let lp = 0;
    for (let i = Math.floor(sr * 0.03); i < n; i++) {
      const t = i / sr; const a = Math.exp(-t / RUA.decaimento) * 0.35; const k = Math.min(0.97, 0.15 + t * 0.6);   // o ar come o agudo com o tempo
      lp = lp * k + (rnd() * 2 - 1) * (1 - k); ch[i] += lp * a * 2.2;
    }
  }
  return [L, R];
}

/** O que o motor precisa do contexto de áudio do jogo. */
export interface MotorDeSom { tocar(p: Plano): void; tiro(nomeDaArma: string, n?: number, dist?: number, t0?: number, pan?: number): void; recarga(nomeDaArma: string): void; seco(travada?: boolean): void }

/** Cria o motor em cima de um AudioContext (`ctx()` devolve null se não tiver som). */
export function criarMotorDeSom(ctx: () => AudioContext | null, ligado: () => boolean): MotorDeSom {
  let a: AudioContext | null = null, saida: AudioNode, eco: ConvolverNode, ruido: AudioBuffer, nwave: AudioBuffer;
  const curvas = new Map<number, Float32Array<ArrayBuffer>>();
  function prepara(): AudioContext | null {
    const c = ctx(); if (!c) return null; if (a === c) return a; a = c;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = 0.001; comp.release.value = 0.2;
    const mestre = c.createGain(); mestre.gain.value = 0.9; mestre.connect(comp); comp.connect(c.destination); saida = mestre;
    eco = c.createConvolver(); const [L, R] = impulsoDaRua(c.sampleRate); const ib = c.createBuffer(2, L.length, c.sampleRate); ib.getChannelData(0).set(L); ib.getChannelData(1).set(R); eco.buffer = ib; eco.normalize = true;
    const ecoG = c.createGain(); ecoG.gain.value = 0.55; eco.connect(ecoG); ecoG.connect(mestre);
    const n = Math.floor(c.sampleRate * 2); ruido = c.createBuffer(1, n, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // a onda N da bala supersônica: sobe de vez, desce reto, volta — meio milissegundo
    const m = Math.max(8, Math.floor(c.sampleRate * 0.0005)); nwave = c.createBuffer(1, m + 4, c.sampleRate); const w = nwave.getChannelData(0); for (let i = 0; i < m; i++) w[i] = 1 - (2 * i) / m;
    return a;
  }
  function curva(k: number): Float32Array<ArrayBuffer> {
    const q = Math.round(k * 20) / 20; let c = curvas.get(q); if (c) return c;
    c = new Float32Array(1024); const g = 1 + q * 6; for (let i = 0; i < 1024; i++) { const x = (i / 1023) * 2 - 1; c[i] = Math.tanh(x * g) / Math.tanh(g); }
    curvas.set(q, c); return c;
  }
  function env(g: GainNode, t: number, vol: number, dur: number, ataque = 0.0008) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function ruidoEm(c: AudioContext, t: number, dur: number) { const s = c.createBufferSource(); s.buffer = ruido; s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05); return s; }
  function tocar(p: Plano) {
    if (!ligado()) return; const c = prepara(); if (!c) return;
    try {
      const agora = c.currentTime + 0.01;
      const ent = c.createGain(); ent.gain.value = p.vol;
      const sat = c.createWaveShaper(); sat.curve = curva(p.distorcao); sat.oversample = '2x';
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(c.sampleRate / 2 - 100, p.corte); lp.Q.value = 0.5;
      let fim: AudioNode = lp;
      if (p.pan && c.createStereoPanner) { const pn = c.createStereoPanner(); pn.pan.value = Math.max(-1, Math.min(1, p.pan)); lp.connect(pn); fim = pn; }
      ent.connect(sat); sat.connect(lp); fim.connect(saida);
      const envio = c.createGain(); envio.gain.value = p.cauda; fim.connect(envio); envio.connect(eco);
      let ultimo = 0;
      for (const e of p.eventos) {
        const t = agora + Math.max(0, e.t); const g = c.createGain(); g.connect(ent);
        if (e.k === 'estalo') { const s = ruidoEm(c, t, e.dur); const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = e.hp; s.connect(f); f.connect(g); env(g, t, e.vol, e.dur + 0.004, 0.0003); ultimo = Math.max(ultimo, e.t + e.dur); }
        else if (e.k === 'supersonico') { const s = c.createBufferSource(); s.buffer = nwave; s.connect(g); g.gain.value = e.vol * 0.9; s.start(t); }
        else if (e.k === 'corpo') {
          const s = ruidoEm(c, t, e.dur); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.9;
          f.frequency.setValueAtTime(e.f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(60, e.f1), t + e.dur);
          s.connect(f); f.connect(g);
          // cai rápido do pico (a explosão) e depois desce devagar (o gás saindo)
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(e.vol, t + 0.001); g.gain.exponentialRampToValueAtTime(e.vol * 0.3, t + e.dur * 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + e.dur);
          ultimo = Math.max(ultimo, e.t + e.dur);
        } else if (e.k === 'grave') {
          const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(e.f * 1.6, t); o.frequency.exponentialRampToValueAtTime(e.f, t + 0.012); o.frequency.exponentialRampToValueAtTime(Math.max(20, e.f * 0.45), t + e.dur);
          o.connect(g); env(g, t, e.vol, e.dur, 0.002); o.start(t); o.stop(t + e.dur + 0.02);
        } else if (e.k === 'clique' || e.k === 'raspa') {
          const s = ruidoEm(c, t, e.dur); const f = c.createBiquadFilter(); f.type = 'bandpass';
          if (e.k === 'clique') { f.frequency.value = e.f; f.Q.value = e.q; env(g, t, e.vol * 2.2, e.dur, 0.0005); }
          else { f.frequency.setValueAtTime(e.f0, t); f.frequency.linearRampToValueAtTime(e.f1, t + e.dur); f.Q.value = 2; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(e.vol * 1.5, t + e.dur * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + e.dur); }
          s.connect(f); f.connect(g);
        } else if (e.k === 'ping' || e.k === 'toc') {
          const o = c.createOscillator(); o.type = e.k === 'ping' ? 'sine' : 'triangle'; o.frequency.value = e.f;
          if (e.k === 'ping') { const o2 = c.createOscillator(); o2.frequency.value = e.f * 2.76; const g2 = c.createGain(); g2.gain.value = 0.4; o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + e.dur + 0.02); }
          o.connect(g); env(g, t, e.vol * 1.5, e.dur, 0.0005); o.start(t); o.stop(t + e.dur + 0.02);
        }
      }
      void ultimo;
    } catch { /* sem som não quebra o jogo */ }
  }
  return {
    tocar,
    tiro: (nome, n = 1, dist = 0, t0 = 0, pan = 0) => tocar(planoDoTiro(perfilDaArma(nome), n, dist, t0, Math.random, pan)),
    recarga: nome => tocar(planoDaRecarga(perfilDaArma(nome))),
    seco: travada => tocar(planoDoSeco(travada)),
  };
}
