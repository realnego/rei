/**
 * Som do jogo (fora os tiros): três canais com volume próprio (música, ambiente, efeitos), trilha procedural
 * original inspirada em rap, brega, frevo, forró e maracatu, ambiente (cidade, chuva, mar, noite, cadeia) e
 * os efeitos da interface. Tudo sintetizado: sem arquivo de áudio, funciona offline.
 * Dados em data/som.json. Design: prompt "Visual 2.0", parte 25.
 */
import D from '../../data/som.json';

type Rnd = () => number;
export type Estilo = keyof typeof D.estilos;
export type Canal = 'musica' | 'ambiente' | 'efeitos';
export interface Contexto { festa?: string | null; noite?: boolean; aba?: string; preso?: boolean; mes?: number }
export const SOM = D;

/** Qual estilo toca agora (cadeia não tem trilha: só ambiente). */
export function escolherEstilo(c: Contexto): Estilo | null {
  if (c.preso) return null;
  const X = D.contexto as Record<string, unknown>;
  if (c.festa && typeof X[c.festa] === 'string') return X[c.festa] as Estilo;
  if (c.aba === 'rua') return X.rua as Estilo;
  if (c.noite) return X.noite as Estilo;
  const P = X.padrao as Estilo[]; return P[((c.mes ?? 0) % P.length + P.length) % P.length];
}
/** Qual ambiente toca agora. */
export function escolherAmbiente(c: { preso?: boolean; clima?: string; noite?: boolean; perto_do_mar?: boolean }): keyof typeof D.ambiente {
  if (c.preso) return 'cadeia'; if (c.clima === 'chuva' || c.clima === 'temporal') return 'chuva'; if (c.noite) return 'noite'; if (c.perto_do_mar) return 'mar'; return 'cidade';
}
/** Uma nota do compasso. */
export interface Nota { passo: number; inst: 'bumbo' | 'caixa' | 'chimbal' | 'baixo' | 'melodia'; midi?: number; vol: number }
/** Um compasso (16 passos) do estilo, com melodia sorteada na escala; o mesmo rnd dá o mesmo compasso. */
export function compasso(estilo: Estilo, n: number, rnd: Rnd): Nota[] {
  const E = D.estilos[estilo], out: Nota[] = [], raiz = E.tonica + E.acordes[n % E.acordes.length];
  for (let p = 0; p < 16; p++) {
    if (E.bumbo[p]) out.push({ passo: p, inst: 'bumbo', vol: 0.9 });
    if (E.caixa[p]) out.push({ passo: p, inst: 'caixa', vol: p % 4 === 0 ? 0.7 : 0.4 });
    if (E.chimbal[p]) out.push({ passo: p, inst: 'chimbal', vol: p % 2 ? 0.25 : 0.4 });
    if (E.baixo[p]) out.push({ passo: p, inst: 'baixo', midi: raiz - 12 + (p >= 8 && rnd() < 0.3 ? 7 : 0), vol: 0.6 });
    if (rnd() < E.melodia) { const g = E.escala[Math.floor(rnd() * E.escala.length)]; out.push({ passo: p, inst: 'melodia', midi: raiz + 12 + g, vol: 0.28 }); }
  }
  return out;
}
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** O motor de som (só no navegador). */
export function criarSom(ctx: () => AudioContext | null) {
  let A: AudioContext | null = null, mestre: GainNode | null = null; const canais: Partial<Record<Canal, GainNode>> = {};
  const vol: Record<Canal, number> = { ...D.volumes_padrao }; let mudo = false;
  let estilo: Estilo | null = null, timer: ReturnType<typeof setInterval> | null = null, prox = 0, passo = 0, comp = 0, seed = 1;
  let amb: { id: string; nos: AudioNode[]; t?: ReturnType<typeof setInterval> } | null = null, ruido: AudioBuffer | null = null;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  // o som tem a própria sorte: não pode gastar o Math.random do jogo (senão a mesma semente deixa de repetir a partida)
  let sa = 99991; const acaso = () => { sa = (sa * 48271) % 2147483647; return (sa - 1) / 2147483646; };
  function prep(): boolean {
    if (A && mestre) return true; A = ctx(); if (!A) return false;
    mestre = A.createGain(); mestre.connect(A.destination);
    for (const c of ['musica', 'ambiente', 'efeitos'] as Canal[]) { const g = A.createGain(); g.gain.value = vol[c]; g.connect(mestre); canais[c] = g; }
    mestre.gain.value = mudo ? 0 : 1; return true;
  }
  const saida = (c: Canal) => (prep() ? canais[c]! : null);
  function tom(c: Canal, f: number, t: number, dur: number, tipo: OscillatorType, v: number, f2?: number) {
    const o = saida(c); if (!o || !A) return; const os = A.createOscillator(), g = A.createGain(); os.type = tipo; os.frequency.setValueAtTime(f, t); if (f2) os.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); os.connect(g); g.connect(o); os.start(t); os.stop(t + dur + 0.02);
  }
  function chiado(c: Canal, t: number, dur: number, v: number, corte: number, tipo: BiquadFilterType = 'highpass') {
    const o = saida(c); if (!o || !A) return; const b = buf(), src = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(); src.buffer = b; fl.type = tipo; fl.frequency.value = corte;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); src.connect(fl); fl.connect(g); g.connect(o); src.start(t, acaso() * 1.5); src.stop(t + dur + 0.02);
  }
  function buf(): AudioBuffer { if (ruido) return ruido; const n = A!.sampleRate * 2; ruido = A!.createBuffer(1, n, A!.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = acaso() * 2 - 1; return ruido; }
  // ---------- trilha ----------
  function tocarNota(N: Nota, t: number, E: typeof D.estilos[Estilo]) {
    if (N.inst === 'bumbo') tom('musica', 120, t, 0.28, 'sine', 0.55 * N.vol, 42);
    else if (N.inst === 'caixa') chiado('musica', t, 0.14, 0.22 * N.vol, 1400);
    else if (N.inst === 'chimbal') chiado('musica', t, 0.04, 0.12 * N.vol, 7000);
    else if (N.inst === 'baixo') tom('musica', hz(N.midi!), t, 0.32, 'triangle', 0.3 * N.vol);
    else tom('musica', hz(N.midi!), t, 0.22, E.timbre as OscillatorType, 0.09 * N.vol);
  }
  function agenda() {
    if (!A || !estilo) return; const E = D.estilos[estilo], dp = 60 / E.bpm / 4;
    while (prox < A.currentTime + 0.25) { if (passo === 0) { (agenda as unknown as { c: Nota[] }).c = compasso(estilo, comp, rnd); } const C = (agenda as unknown as { c: Nota[] }).c || [];
      for (const N of C) if (N.passo === passo) tocarNota(N, prox, E);
      prox += dp; passo = (passo + 1) % 16; if (passo === 0) comp++; }
  }
  function musica(e: Estilo | null) {
    if (e === estilo) return; estilo = e; if (timer) { clearInterval(timer); timer = null; }
    if (!e || !prep() || vol.musica <= 0) return; prox = A!.currentTime + 0.1; passo = 0; comp = 0; seed = 7 + e.length * 31; timer = setInterval(agenda, 90);
  }
  // ---------- ambiente ----------
  function ambiente(id: keyof typeof D.ambiente | null) {
    if (amb && amb.id === id) return; if (amb) { amb.nos.forEach(n => { try { (n as AudioBufferSourceNode).stop?.(); n.disconnect(); } catch { /* já parou */ } }); if (amb.t) clearInterval(amb.t); amb = null; }
    if (!id || !prep() || !A) return; const C = D.ambiente[id] as Record<string, number>, src = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain();
    src.buffer = buf(); src.loop = true; fl.type = 'lowpass'; fl.frequency.value = C.corte; g.gain.value = C.ruido; src.connect(fl); fl.connect(g); g.connect(canais.ambiente!); src.start();
    const nos: AudioNode[] = [src, fl, g]; let t: ReturnType<typeof setInterval> | undefined;
    if (C.onda) { const l = A.createOscillator(), lg = A.createGain(); l.frequency.value = 0.12; lg.gain.value = C.onda; l.connect(lg); lg.connect(g.gain); l.start(); nos.push(l, lg); }
    if (C.grilo || C.buzina || C.eco) t = setInterval(() => { if (!A) return; const t0 = A.currentTime + acaso() * 0.5;
      if (C.grilo && acaso() < 0.7) for (let k = 0; k < 3; k++) tom('ambiente', 4200 + acaso() * 300, t0 + k * 0.07, 0.04, 'sine', 0.03 * C.grilo);
      if (C.buzina && acaso() < C.buzina * 4) tom('ambiente', 380 + acaso() * 60, t0, 0.25, 'square', 0.02);
      if (C.eco && acaso() < 0.25) chiado('ambiente', t0, 0.5, C.eco, 300, 'bandpass'); }, 1400);
    amb = { id, nos, t };
  }
  // ---------- efeitos da interface ----------
  const EF: Record<string, (t: number) => void> = {
    clique: t => tom('efeitos', 900, t, 0.04, 'square', 0.04),
    abrir: t => { tom('efeitos', 520, t, 0.07, 'triangle', 0.06); tom('efeitos', 780, t + 0.05, 0.08, 'triangle', 0.05); },
    fechar: t => tom('efeitos', 600, t, 0.07, 'triangle', 0.05, 380),
    moeda: t => { tom('efeitos', 1320, t, 0.06, 'square', 0.05); tom('efeitos', 1760, t + 0.06, 0.12, 'square', 0.05); },
    alerta: t => { tom('efeitos', 880, t, 0.1, 'triangle', 0.06); tom('efeitos', 660, t + 0.12, 0.12, 'triangle', 0.06); },
    tempo: t => { for (let k = 0; k < 3; k++) tom('efeitos', 1100 - k * 120, t + k * 0.09, 0.05, 'sine', 0.05); },
    conquista: t => [523, 659, 784, 1046].forEach((f, k) => tom('efeitos', f, t + k * 0.1, 0.22, 'triangle', 0.07)),
    perda: t => [330, 262, 220].forEach((f, k) => tom('efeitos', f, t + k * 0.35, 0.8, 'sine', 0.05)),
  };
  return {
    /** Toca um efeito (clique, abrir, fechar, moeda, alerta, tempo, conquista, perda). */
    efeito(k: string) { if (mudo || vol.efeitos <= 0 || !prep() || !A) return; EF[k]?.(A.currentTime + 0.01); },
    /** A situação mudou: troca a trilha e o ambiente se precisar. */
    contexto(c: Contexto & { clima?: string; perto_do_mar?: boolean }) { if (mudo) return; musica(escolherEstilo(c)); ambiente(vol.ambiente > 0 ? escolherAmbiente(c) : null); },
    /** Volume de um canal (0..1). */
    volume(c: Canal, v: number) { vol[c] = Math.max(0, Math.min(1, v)); if (canais[c] && A) canais[c]!.gain.setTargetAtTime(vol[c], A.currentTime, 0.05); if (c === 'musica' && v <= 0) musica(null); if (c === 'ambiente' && v <= 0) ambiente(null); },
    /** Desliga tudo (ou religa). */
    mudo(m: boolean) { mudo = m; if (mestre && A) mestre.gain.setTargetAtTime(m ? 0 : 1, A.currentTime, 0.05); if (m) { musica(null); ambiente(null); } },
    /** A saída do canal de efeitos (pros sons antigos respeitarem o volume). */
    saidaEfeitos: () => saida('efeitos'),
    estado: () => ({ estilo, ambiente: amb?.id ?? null, vol: { ...vol }, mudo }),
  };
}
