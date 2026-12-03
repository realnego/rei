// Lote 07: NPC que se muda de bairro muda de verdade (campo bairro), junto com quem mora na mesma casa,
// no mesmo passo que vira notícia. Família, laços, grana e memórias continuam; a casa do protagonista não muda sozinha.
import { describe, it, expect } from 'vitest';
import { novaGente, novaPessoa, unir, ligarFilho, laco, type Gente } from '../../src/game/gente';
import { domicilio, mudarDeBairro, vidaMes, lugarPorNome, VD } from '../../src/game/vidas';
import CID from '../../data/cidade_mapa.json';

const semente = (sd: number) => () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LUG = (CID as unknown as { PLACES: { n: string }[] }).PLACES;

function familia(G: Gente, bairro = 11) {
  const rnd = semente(4);
  const pai = novaPessoa(G, { n: 'Edson', g: 'm', nasc: -12 * 40, bairro }, rnd); const mae = novaPessoa(G, { n: 'Rose', g: 'f', nasc: -12 * 38, bairro }, rnd);
  unir(G, pai.id, mae.id, 'casamento', 0); pai.mora = mae.mora = 'aluguel'; pai.cidade = mae.cidade = 'Recife';
  const f1 = novaPessoa(G, { n: 'Davi', g: 'm', nasc: -12 * 10, bairro }, rnd); f1.mora = 'pais'; ligarFilho(G, pai.id, f1.id); ligarFilho(G, mae.id, f1.id);
  const f2 = novaPessoa(G, { n: 'Lara', g: 'f', nasc: -12 * 25, bairro }, rnd); f2.mora = 'aluguel'; ligarFilho(G, pai.id, f2.id); ligarFilho(G, mae.id, f2.id);
  for (const p of [pai, mae, f1, f2]) { p.det = 1; p.papel = 'amigo'; }
  return { pai, mae, f1, f2 };
}

describe('mudança real de bairro', () => {
  it('a lista de destinos só tem lugares que existem no mapa', () => {
    for (const n of VD.bairros_mudanca) expect(lugarPorNome(n), n).toBeGreaterThanOrEqual(0);
  });
  it('a casa muda junta: cônjuge e filho que mora com os pais vão, filho que já saiu de casa fica', () => {
    const G = novaGente(); G.eu = novaPessoa(G, { n: 'Eu', g: 'm', nasc: -240, bairro: 7 }, semente(1)).id; const { pai, mae, f1, f2 } = familia(G);
    expect(domicilio(G, pai).sort()).toEqual([pai.id, mae.id, f1.id].sort());
    expect(mudarDeBairro(G, pai, 3, 50).sort()).toEqual([pai.id, mae.id, f1.id].sort());
    expect([pai.bairro, mae.bairro, f1.bairro, f2.bairro]).toEqual([3, 3, 3, 11]);
  });
  it('família, laços, grana e memórias antigas continuam; a mudança vira lembrança', () => {
    const G = novaGente(); G.eu = novaPessoa(G, { n: 'Eu', g: 'm', nasc: -240 }, semente(1)).id; const { pai, mae, f1 } = familia(G);
    pai.grana = 1234; laco(G, pai.id, G.eu, 0).conf = 77; const mem0 = pai.mem.length; const filhos = [...pai.filhos];
    mudarDeBairro(G, pai, 15, 60);
    expect(pai.conj).toBe(mae.id); expect(pai.filhos).toEqual(filhos); expect(f1.mae ?? f1.pai).toBeTruthy(); expect(pai.grana).toBe(1234);
    expect(laco(G, pai.id, G.eu, 60).conf).toBe(77);
    expect(pai.mem.length).toBe(mem0 + 1); expect(pai.mem.at(-1)!.t).toContain(LUG[15].n);
  });
  it('a casa onde o protagonista mora não muda sozinha, nem pro mesmo bairro', () => {
    const G = novaGente(); const { pai, f1 } = familia(G); G.eu = f1.id;
    expect(mudarDeBairro(G, pai, 3, 10)).toEqual([]); expect(pai.bairro).toBe(11);
    const H = novaGente(); const o = familia(H); H.eu = 'ninguem';
    expect(mudarDeBairro(H, o.pai, 11, 10)).toEqual([]);
  });
  it('no mês a notícia e o bairro novo saem juntos, e o save recarrega igual', () => {
    const G = novaGente(); const rnd = semente(21); G.eu = novaPessoa(G, { n: 'Eu', g: 'm', nasc: -240, bairro: 7 }, rnd).id;
    for (let i = 0; i < 30; i++) familia(G, 11);
    let fatos: ReturnType<typeof vidaMes> = [];
    for (let m = 0; m < 120 && !fatos.length; m++) fatos = vidaMes(G, m, rnd).filter(f => f.tipo.startsWith('muda_bairro'));
    expect(fatos.length).toBeGreaterThan(0);
    for (const f of fatos) {
      const p = G.p[f.ids[0]]; expect(p.bairro).not.toBe(11); expect(f.t).toContain(LUG[p.bairro!].n);
      for (const id of f.ids) expect(G.p[id].bairro).toBe(p.bairro);
    }
    const re: Gente = JSON.parse(JSON.stringify(G));
    for (const f of fatos) for (const id of f.ids) expect(re.p[id].bairro).toBe(G.p[id].bairro);
  });
});
