# Validação — correção do lote 01A + lote 01B (rostos e expressões)

Importados em 01/12/2026 como `teste`. A correção do 01A foi aplicada primeiro (as 6 máscaras sobre o lote 01A, pasta mesclada); o 01B veio depois. Capturas: `production/qa/evidence/lote01a-oclusao-corrigida.png`, `lote01b-*.png`.

**Aprovado**
- **Máscaras corrigidas:**
  - masc: braço e mão livres, trapézio coberto;
  - fem: pernas e trapézio ok.
  - Transições de ombro, cintura, joelho e tornozelo continuam ok.
- **Feições (01B):** 34 PNGs em 1024×1536, cinza, grade 4×4, alfa 0/255, todas dentro da cabeça do corpo certo.
- **Expressões:** as 5 se distinguem em 96 e 56 px nos 6 tons.
- **Cor:** íris e sobrancelha pegam a cor.
- **Saves:** um save existente reaberto com `?motor=novo` ficou idêntico, sem erro.

**Corrigido na integração**
- `fem tronco`: tirados 880 px que ainda caíam no braço.
- `bracos_longo`: completado com os pixels do braço que nenhuma máscara cobria (fem +1712 px, masc +96 px). Sem isso, o moletom deixava fiapos.
- `boca_masc_01` / `boca_fem_01`: ganharam tinta `pele` com teto 200 (`ate`). Os lábios ficam na cor da pele e o dente (230) fica branco. O motor ganhou o campo `ate` na tinta.

**Pendente (arte)**
- Peles 4–5: a boca neutra e a sobrancelha ficam com pouco contraste; no retrato de 40 px a boca quase some.
- A sobrancelha só usa os tons 30 e 60, então todo cabelo vira sobrancelha escura (loiro = castanho escuro). Usar também 90/126 deixaria seguir a cor do cabelo.
- No retrato de 40 px, só "surpreso" e "feliz" leem com folga.

## Revisão de contraste (01/12/2026)
- **Importação:** as feições foram substituídas pelos arquivos revisados, com os mesmos IDs. O formato está ok e as correções de oclusão foram mantidas.
- **Boca:** tinta `pele` com `ate: 196`, compatível com o motor. O dente (230) fica branco e os lábios (≤160) pegam a cor da pele.
- **Sobrancelha:** agora usa os tons 60, 126 e 160 e segue a cor do cabelo (preto, loiro, ruivo, grisalho). Resolvido.
- **Peles 4 e 5:** a boca e a sobrancelha ganharam contraste. Triste e irritado leem em 96 e 56 px; em 40 px continuam sutis, mas legíveis.
