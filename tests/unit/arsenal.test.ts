// Vitest: o mercado de armas (src/game/arsenal.ts), com data/armas_mercado.json.
import { describe, expect, it } from 'vitest';
import M from '../../data/armas_mercado.json';
import { ARMAS, NIVEIS, armasDoNivel, estoqueDoMes, liberado, nivelDaArma, type Situacao } from '../../src/game/arsenal';

const nivel = (n: number) => NIVEIS.find(x => x.nivel === n)!;
const zero: Situacao = { respeito: 0, contatos: { galego: { conhecido: false, relacao: 0 }, paraguaio: { conhecido: false, relacao: 0 } }, cargo: null, bonde: 0 };

describe('catálogo de armas', () => {
  it('arma de fogo é cara: nenhuma abaixo de R$ 5 mil, fuzil a partir de R$ 80 mil', () => {
    for (const [nome, a] of Object.entries(ARMAS)) {
      if (a.nivel >= 2) expect(a.preco, nome).toBeGreaterThanOrEqual(5000);
      if (a.nivel === 5) expect(a.preco, nome).toBeGreaterThanOrEqual(80000);
    }
  });

  it('só arma branca é de nível 1', () => {
    expect(armasDoNivel(1).sort()).toEqual(['Facão', 'Faca', 'Soco inglês', 'Taco de beisebol'].sort());
  });

  it('arma que não está no catálogo fica no nível mais difícil', () => {
    expect(nivelDaArma('Arma nova sem cadastro')).toBe(5);
  });
});

describe('liberado', () => {
  it('arma branca não pede nada', () => {
    expect(liberado(nivel(1), zero).ok).toBe(true);
  });

  it('o Galego pede conhecer, relação e respeito, e diz o que falta', () => {
    expect(liberado(nivel(2), zero)).toEqual({ ok: false, falta: [`respeito ${nivel(2).respeito}+`, 'conhecer o Galego'] });
    const quase: Situacao = { ...zero, respeito: 50, contatos: { ...zero.contatos, galego: { conhecido: true, relacao: 5 } } };
    expect(liberado(nivel(2), quase).falta).toEqual([`relação ${nivel(2).relacao}+ com o Galego`]);
    const pronto: Situacao = { ...quase, contatos: { ...quase.contatos, galego: { conhecido: true, relacao: 40 } } };
    expect(liberado(nivel(2), pronto).ok).toBe(true);
  });

  it('arma pesada: cargo na facção ou bonde próprio; fuzil: cargo alto ou bonde Comando', () => {
    const base = { ...zero, respeito: 99 };
    expect(liberado(nivel(4), base).ok).toBe(false);
    expect(liberado(nivel(4), { ...base, cargo: nivel(4).faccao_cargo! }).ok).toBe(true);
    expect(liberado(nivel(4), { ...base, bonde: 1 }).ok).toBe(true);
    expect(liberado(nivel(5), { ...base, bonde: 2 }).ok).toBe(false);
    expect(liberado(nivel(5), { ...base, bonde: 3 }).ok).toBe(true);
    expect(liberado(nivel(5), { ...base, cargo: nivel(4).faccao_cargo! }).ok).toBe(false);
  });
});

describe('estoqueDoMes', () => {
  it('o contato só tem algumas armas por mês, sempre as mesmas no mesmo mês', () => {
    const n = nivel(3), nomes = armasDoNivel(3);
    const a = estoqueDoMes(n, nomes, 7);
    expect(a).toHaveLength(n.estoque!);
    expect(estoqueDoMes(n, nomes, 7)).toEqual(a);
    for (const x of a) expect(nomes).toContain(x);
  });

  it('o estoque troca com os meses e, ao longo do ano, tudo aparece', () => {
    const n = nivel(3), nomes = armasDoNivel(3), vistas = new Set<string>();
    for (let m = 0; m < 24; m++) estoqueDoMes(n, nomes, m).forEach(x => vistas.add(x));
    expect(vistas).toEqual(new Set(nomes));
  });

  it('sem limite (arma branca), tem tudo', () => {
    expect(estoqueDoMes(nivel(1), armasDoNivel(1), 3)).toEqual(armasDoNivel(1));
  });

  it('cada coisa do mercado (arma, colete, granada) tem um nível que existe', () => {
    const niveis = new Set(NIVEIS.map(n => n.nivel));
    for (const a of [...Object.values(M.armas), ...Object.values(M.coletes), M.granada]) expect(niveis.has(a.nivel)).toBe(true);
  });
});
