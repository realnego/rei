/**
 * Painel do jogador (lote 05, parte 3): preferências, central de acontecimentos, pendências antes do mês e resumo.
 */
import { describe, it, expect } from 'vitest';
import { normalizarUi, alternar, montarCentral, pendenciasImportantes, resumoDoMes, limparVistos, chaveSecao, PAINEL, type Item, type FotoMes } from '../../src/game/painel';
import { cronica, marcoNaCronica, novaGente } from '../../src/game/gente';

const item = (k: string, cat: Item['cat'], pri?: number): Item => ({ k, cat, t: k, ir: "go('vida')", ...(pri != null ? { pri } : {}) });
const foto = (o: Partial<FotoMes> = {}): FotoMes => ({ m: 10, liquido: 1000, renda: 0, custo: 0, health: 80, happy: 60, rep: 10, heat: 5, inv: 0, familia: [], mortos: [], trampo: '', nivel: 0, contatos: [], marcos: 0, ...o });

describe('preferências do painel', () => {
  it('save antigo sem nada ganha os padrões e mantém o modo que já tinha', () => {
    const u = normalizarUi({ hud: 'e' });
    expect(u.hud).toBe('e'); expect(u.hudPref).toBe('c'); expect(u.campos).toEqual(PAINEL.hud.campos_padrao); expect(u.atalhos).toEqual(PAINEL.atalhos_padrao);
  });
  it('limpa campos e atalhos inválidos ou repetidos e respeita o teto', () => {
    const u = normalizarUi({ hud: 'x', campos: ['saude', 'saude', 'xx', 'humor', 'respeito', 'dinheiro', 'compromissos'], atalhos: ['zap', 'nada'] });
    expect(u.hud).toBe(PAINEL.hud.padrao); expect(u.campos).toEqual(['saude', 'humor', 'respeito', 'dinheiro']); expect(u.atalhos).toEqual(['zap']);
  });
  it('alternar liga até o teto e nunca deixa a lista vazia', () => {
    expect(alternar(['a'], 'b', 2)).toEqual(['a', 'b']); expect(alternar(['a', 'b'], 'c', 2)).toEqual(['a', 'b']); expect(alternar(['a'], 'a', 2)).toEqual(['a']); expect(alternar(['a', 'b'], 'a', 2)).toEqual(['b']);
  });
});

describe('central de acontecimentos', () => {
  it('agrupa por categoria, mais urgente primeiro, sem item repetido', () => {
    const c = montarCentral([item('msg', 'mensagens'), item('preso', 'judicial'), item('msg', 'mensagens'), item('conta', 'contas'), item('niver', 'aniversarios')], {}, 5);
    expect(c.grupos.map(g => g.cat)).toEqual(['judicial', 'contas', 'aniversarios', 'mensagens']);
    expect(c.grupos.find(g => g.cat === 'mensagens')!.itens).toHaveLength(1); expect(c.novos).toBe(4);
  });
  it('"visto" some da contagem no mês e volta no mês seguinte se ainda estiver pendente', () => {
    const L = [item('conta', 'contas'), item('msg', 'mensagens')];
    const agora = montarCentral(L, { conta: 5 }, 5), depois = montarCentral(L, { conta: 5 }, 6);
    expect(agora.novos).toBe(1); expect(agora.vistos.map(i => i.k)).toEqual(['conta']); expect(depois.novos).toBe(2);
    expect(limparVistos({ conta: 5, msg: 6 }, 6)).toEqual({ msg: 6 });
  });
  it('categoria lotada mostra o teto e conta o resto', () => {
    const L = Array.from({ length: PAINEL.max_por_categoria + 3 }, (_, i) => item('b' + i, 'bairro'));
    const c = montarCentral(L, {}, 1); expect(c.grupos[0].itens).toHaveLength(PAINEL.max_por_categoria); expect(c.resto.bairro).toBe(3);
  });
  it('antes de virar o mês, só o que é importante (contas, cadeia) é lembrado', () => {
    const p = pendenciasImportantes([item('msg', 'mensagens'), item('conta', 'contas'), item('juiz', 'judicial'), item('niver', 'aniversarios', 95)]);
    expect(p.map(i => i.k)).toEqual(['niver', 'juiz', 'conta']);
  });
});

describe('resumo da virada do mês', () => {
  it('mostra o que entrou, o que saiu, o saldo real e os atributos que mudaram', () => {
    const r = resumoDoMes(foto(), foto({ liquido: 1800, renda: 2500, custo: 1700, health: 70, heat: 9 }));
    expect(r.dinheiro).toEqual({ entrou: 2500, saiu: 1700, saldo: 800 }); expect(r.atributos.map(a => [a.k, a.d])).toEqual([['health', -10], ['heat', 4]]);
  });
  it('família, trampo e gente nova viram linhas; com bastante coisa o resumo espera o toque', () => {
    const r = resumoDoMes(foto({ familia: ['Ana'], contatos: ['Biel'] }), foto({ familia: ['Ana', 'Davi'], mortos: ['Vó Lúcia'], trampo: 'Pedreiro', contatos: ['Biel', 'Rafa'] }));
    expect(r.linhas.map(l => l.t)).toEqual(['Chegou na família: Davi', 'Se foi: Vó Lúcia', 'Começou a trabalhar: Pedreiro', 'Gente nova na tua vida: Rafa']);
    expect(r.importante).toBe(true); expect(resumoDoMes(foto(), foto()).importante).toBe(false);
  });
});

describe('seções recolhíveis', () => {
  it('a chave não muda quando o número do título muda', () => {
    expect(chaveSecao('rua', 'Bocas (3)')).toBe(chaveSecao('rua', 'Bocas (12)')); expect(chaveSecao('rua', 'Bocas')).not.toBe(chaveSecao('vida', 'Bocas'));
  });
});

describe('crônica da família', () => {
  it('no teto, as linhas comuns saem primeiro e os marcos de todas as gerações ficam', () => {
    const G = novaGente();
    marcoNaCronica(G, 1, 'casamento', 'Casamento', 'Casou com Ana.', 3, []);
    for (let i = 0; i < 450; i++) cronica(G, i + 2, 'evento ' + i, 'evento');
    expect(G.cronica.length).toBeLessThanOrEqual(400); expect(G.cronica[0].tipo).toBe('marco'); expect(G.cronica[0].d).toBe('Casou com Ana.');
  });
});
