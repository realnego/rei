# Grow: o-corre-recife

O protótipo `prototypes/o-corre-recife/` (tag `baseline/o-corre-recife`, sem nenhuma mudança) virou
um projeto Web: Vite 8.3.4 + TypeScript, dados em `data/`, testes em `tests/`. Começou do commit
`244302c` (tag `one-shot/o-corre-recife`).

| Passo | O que fez | Resultado |
|---|---|---|
| 1. Referência | Jogou o protótipo 2 vezes com as mesmas entradas | `exact yes` · 0 erros · `reference.tsv`, `reference.png` |
| 2. Cópia (JS) | Script → `src/main.js` como módulo ES: 100 declarações de função sobrescritas removidas (809 linhas; sempre valia a última), 3 globais implícitas declaradas (`has`, `eq`, `lock` no primeiro `tabRua`), ponte no `window` para os 303 nomes que os `onclick` alcançam | `match yes` · 0 erros · `copy.tsv` |
| 3. TypeScript | `src/main.ts` (núcleo antigo, `@ts-nocheck`); 173 tabelas → 13 arquivos em `data/`; `src/game/economia.ts` tipado (inflação, juros, INSS, custo de vida, título final), valores em `data/economia_regras.json` | `match yes` · 0 erros · `typescript.tsv`, `typescript.png` |
| 4. Testes | Vitest: 11 testes de `economia.ts` (vistos falhando com a fronteira do score quebrada). Playwright: `@boot` e uma partida com sorte fixa que se repete igual | 13/13 passando |
| 5. Registro | `project.yaml` engine Web 8.3.4; `CLAUDE.md` aponta para `docs/engine-reference/web/VERSION.md` | `npm run build` ok · `test-run.sh web` `web:pass` (13) · `npm run smoke` ok |

## O que a comparação provou, e o que não

- **O replay do script (`match yes`) cobre pouco:** o jogo não tem `window.game`, então ele roda
  sem gancho (`hookless`) e compara telas. As entradas só chegaram ao aviso de boas-vindas (tela
  `247a2631` no fim das três rodadas). As capturas `reference.png` e `typescript.png` foram tiradas
  em momentos diferentes da mesma tela final: uma pegou o aviso, a outra já a tela principal.
- **A prova forte é a partida com sorte fixa:** `Math.random` e `Date.now` fixados, 200–400
  cliques sorteados por todas as abas, passando um mês a cada 12 cliques, no protótipo e nas builds.
  Os 5 sorteios terminaram com o **save idêntico byte a byte** e 0 erros, tanto na build JS
  (passo 2) quanto na build TypeScript (passo 3). A build final, depois de 3 tabelas mudarem de
  arquivo, foi conferida de novo no sorteio 2: save igual.

  | Sorteio | Meses passados | Save (sha256, 16) | Protótipo | JS | TS |
  |---|---|---|---|---|---|
  | 1 | 2 | `04fcb628a9351446` | ✓ | ✓ | ✓ |
  | 2 | 4 | `9c65a6cc959e431f` | ✓ | ✓ | ✓ |
  | 3 | 0 | `61c656e21daec6ed` | ✓ | ✓ | ✓ |
  | 4 | 0 | `f61b239eaecdf0b6` | ✓ | ✓ | ✓ |
  | 5 | 4 | `12ebb18589b92ff2` | ✓ | ✓ | ✓ |

  No sorteio 4 da build JS, a lista de cliques teve um item a menos (um clique que estourou o
  tempo com 9 navegadores abertos); o save saiu igual.
- **NOT ASSESSED:** sistemas que nenhuma dessas partidas alcançou (prisão, combate até o fim,
  morte e tela final, facção). A ponte cobre todo nome citado em texto do código, mas um caminho
  não jogado não foi visto rodando.

## O que ainda não é tipado

- `src/main.ts` inteiro (`@ts-nocheck`): o núcleo antigo, ~5.400 linhas. Cada mudança grande tira
  um sistema dele para `src/game/` e as tabelas desse sistema para o formato snake_case.
- As tabelas herdadas em `data/` usam os nomes curtos antigos (`n`, `e`, `c`...), descritos em
  `data/LEIA-ME.md`.
- `LCAT` e as tabelas com funções dentro (eventos, missões, carreiras, concursos) ficaram no código.
