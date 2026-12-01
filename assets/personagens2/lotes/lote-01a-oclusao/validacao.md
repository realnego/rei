# Validação do lote 01A — máscaras de oclusão (Urban Pixel HD)

Recebido e importado em 01/12/2026 como **`teste`** (`--aplicar --estado=teste`). Nenhum desenho foi
alterado. Capturas: `production/qa/evidence/lote01a-*.png`. No laboratório v2 dá pra conferir em
**"Testar oclusão"** (marque as máscaras: o que some do corpo aparece como buraco).

## Correções pedidas no lote 00
| Item | Resultado |
|---|---|
| Pixel do rosto feminino | **ok.** Só o bloco 4×4 em (488–491, 264–267) mudou (tom 90 → 126, igual aos vizinhos). O resto do corpo e a máscara de pele estão idênticos ao lote 00. |
| Pulso feminino y=764 | **ok** no `lote.json`. |
| Corpo masculino | idêntico ao lote 00. |

## Formato das 16 máscaras
Todas estão em ordem:
- 1024×1536, alfa só 0 ou 255, alinhadas à grade 4×4;
- **0 pixel fora do corpo**;
- as bordas caem exatamente nas âncoras:

| Máscara | Faixa |
|---|---|
| `bracos_longo` | ombro (384) → pulso (788 masc / 764 fem) |
| `bracos_curto` | 384 → 520 |
| `tronco` | 384 → cintura |
| `pescoco` | queixo (332) → 384 |
| `pernas_longo` | cintura → tornozelo (1380) |
| `pernas_curto` | cintura → joelho (1040) |
| `pes` | 1380 → 1472 |
| `orelhas` | as duas orelhas |

## Transições (combinações de peça)
| Transição | Resultado |
|---|---|
| ombro × manga (tronco + bracos_curto / bracos_longo) | **ok**, sem fresta |
| pescoço × tronco | **ok** no meio. Nos lados, ver "trapézio" |
| cintura (tronco → pernas) | **ok**, sem fresta nem sobra |
| joelho (pernas_curto) | **ok** |
| tornozelo (pernas_longo → pes) | **ok** |
| máscaras de braço | **ok**: nenhum pixel no tronco |

## Problemas encontrados
1. **Tronco e pernas invadem braço e mão.** Onde o braço encosta no corpo, a máscara do tronco ou das
   pernas pega a borda interna do braço ou da mão. Com a peça vestida, essa borda some e o braço ou a mão
   fica "fatiado".

   | Corpo / máscara | Onde | Quanto |
   |---|---|---|
   | fem `tronco` | borda interna dos 2 braços, y 532–639 (pedaços em x 396–403 e 624–631) | 1232 px (77 px do jogo) — **o mais visível** |
   | fem `pernas_longo` e `pernas_curto` | antebraço interno, x 384–399 e 628–643, y 640–687 | 480 px (30 px do jogo) |
   | masc `pernas_longo` e `pernas_curto` | borda interna das mãos (polegar e dedos), x 356–363 e 660–667, y 828–915 | 272 px (17 px do jogo) |
   | masc `tronco` | borda interna do braço direito, x 632–635, y 552–579 | 96 px (6 px do jogo) |

   **Regra:** máscara de tronco ou perna nunca pega pixel de braço ou mão. Onde encostam, o contorno
   escuro pertence ao braço.

2. **Trapézio descoberto.** A rampa entre o pescoço e o ombro (masc y≈352–384, fem y≈368–384, fora de
   x 448–576) não está em nenhuma máscara. A roupa por cima normalmente cobre, mas fica uma fresta na
   cobertura. **Sugestão:** o `tronco` (ou o `pescoco`) sobe até cobrir essa rampa.

## Situação
O formato está aprovado e as transições também, menos o item 2. **Antes das roupas é preciso corrigir o
item 1** (máscaras novas de `fem tronco`, `fem pernas_longo` e `pernas_curto`, `masc pernas_longo` e
`pernas_curto`, `masc tronco`) e decidir o item 2.
