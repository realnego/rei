# Validação — lote 04B (corpos de criança e adolescente)

Estado: **teste**, não publicado (aguarda o dono). Capturas: `production/qa/evidence/l04b-*.png`.

- 42 PNGs (6 corpos, 4 peles, 32 máscaras): tamanho, alfa, grade e chão ok. Menino e menina com contorno idêntico nas duas faixas infantis (0 px de diferença).
- Corpo pela idade: 3–6 criança pequena, 7–11 criança, 12–17 adolescente, 18+ adulto, 60+ idoso. Bebê (0–2) continua no desenho de reserva.
- Ajuste técnico: o marcador de idade de criança (`kidA`) agora vai até 17 anos (antes 15), pra os adolescentes de 15–17 usarem o corpo adolescente. O desenho antigo continua tratando 15–17 como antes.
- Alturas: adulto 1296 px; adolescente 1160/1100 (≈ 90%/85%); criança 860 (66%); criança pequena 700 (54%).
- Rostos, expressões e os 32 cabelos encaixam por âncora; retratos 40/56/96 ok; 6 tons ok.
- Menores: sem barba, rugas, joias, gravata, roupa de adulto (não serve no molde), tinta/descoloração de cabelo; penteado pra trás só a partir de 14 e undercut de 12 (antes, o corte mais parecido).
- Máscaras de oclusão: cada uma remove a área certa (braços com mãos preservadas, tronco, pernas, pés, pescoço).

## Incompatibilidades / pendências

1. A roupa-base (camiseta, bermuda, tênis) está pintada no corpo: não há pele debaixo da manga, da bermuda nem do tênis. Regata, short curto e chinelo infantis precisam de camadas de pele substitutas (braço nu, perna nua, pé descalço) por molde no 04C.
2. Todo mundo usa a mesma roupa-base cinza até o 04C (ela faz parte do corpo e não pode ser pintada).
3. Feições (olhos, boca, sobrancelha) são as de adulto encaixadas por âncora: funcionam, mas um conjunto infantil deixaria as crianças pequenas com cara mais nova.
4. O corte muda aos 15 anos porque o visual antigo usa outra tabela pra jovem (mudança natural de adolescente).
5. O rabo de cavalo continua com a parte de trás ao lado da cabeça (correção pedida no 04F).
