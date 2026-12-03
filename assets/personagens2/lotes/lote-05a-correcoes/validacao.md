# Validação — lote 05A (correções + capacete de obra)

Estado: **teste** (aguarda aprovação artística). Capturas em `production/qa/evidence/lote05a-*-2026-12-03.png`.

## Como entrou
- 20 PNGs trocados por `importar-lote.ts --patch` (os 20 SHA-256 originais conferiram com os mestres dos lotes 04C e 04E; o manifesto ficou intacto). O importador agora também aceita máscaras de recorte do corpo (`recorta`) no modo patch.
- `capacete_obra` entrou pelo `lote.json` (lote `lote-05a-capacete-obra`, estado teste).

## Pulseiras (4)
- Agora 48 × 12 px no mestre (12 × 3 no jogo), centradas na âncora `pulso_e` do corpo: contornam só o pulso. Teste automático confere tamanho e posição.
- Com relógio, a pulseira ficava escondida embaixo dele (mesmo pulso). **Correção técnica:** variante espelhada `pulseira_*_direita` (mesma arte, virada) no pulso direito, usada só quando há relógio. Não é vendida à parte.
- Conferido com relógio, anel, aliança e camisa de manga longa (masc e fem) e nos seis tons. Voltaram à Joalheria Rua Nova e à loja de bijuteria.

## Regatas infantis (4 moldes)
- Braço contínuo do ombro ao pulso, sem a manga antiga nem o fio da barra; pele tingida nos seis tons sem degrau.
- O autor avisa que o braço foi reconstruído por estimativa (a manga antiga escondia o original). No tamanho do jogo fica natural; no zoom o sombreado é mais simples que o do corpo, mas sem defeito visível.
- Liberada de novo na loja infantil, nos kits e nas roupas automáticas.

## Capacete de obra
- Profissões: carreiras do jogador `obra`, `engenheiro` (construtora) e `sst`; NPCs com profissão de pedreiro, servente, mestre de obras, construção civil etc.; e a marca antiga `hardhat`.
- Só no expediente (amanhecer, manhã, tarde), por cima da roupa pessoal; na folga sai. Menor de idade nunca recebe. Não é vendido (é peça de uniforme).
- Corta o cabelo por cima; o black power deixa umas mechas aparecendo embaixo da aba, o que parece natural.
- O capacete de moto continua separado, fechado, só por escolha.
