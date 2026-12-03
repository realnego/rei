# Validação — lote 04C (roupas infantis e escolares)

Estado: **teste**. Capturas: `production/qa/evidence/l04c-*.png`.

- 71 PNGs (47 sprites, 24 máscaras), 18 registros (regata e chinelo têm um por molde): formato, alfa, grade ok. Nada adulto alterado.
- Só nos 4 moldes infantis e de 3 a 17 anos; nenhuma peça adulta serve neles e nenhuma infantil serve em adulto.
- O motor já aplica `recorta` na camada do corpo: a regata tira a manga e o chinelo tira o tênis da roupa-base; mangas e tênis antigos não atravessam.
- Correção técnica: a pele desenhada dentro de roupa (braço da regata, pé do chinelo) agora é igualada à pele do próprio corpo (mesmo perfil de claridade), nos 6 tons.
- Tradutor: peça que tem um id por molde (regata, chinelo) escolhe a variante do molde do corpo; quando a criança cresce, a mesma peça troca de molde sozinha; sem arte pro molde novo (vestido no adolescente masc.), fica a roupa-base — nada é esticado.
- Golas, mangas, barras, calças, vestido (substitui a parte de baixo) e saia: ok nos 4 moldes. Cores da paleta ok.
- Jogo: guarda-roupa dos filhos (kit pela condição da família, farda a partir de 6 anos), roupa pela ocasião (escola com farda em dia letivo de manhã/tarde, casa à noite com chinelo, brincar/esporte/passeio), chuva puxa moletom e calça, preferência só pesa, compra de peças com cor na ficha do filho.

## Problemas

1. **Regata infantil (arte):** a pele do braço foi pintada no formato da manga antiga — um bloco chapado, mais largo que o braço, sem o sombreado do antebraço — e sobra um fio claro da barra da manga no cotovelo. Fica fora da loja e das roupas automáticas até ser redesenhada (braço com o formato e o sombreado do braço do corpo, sem o fio).
2. Vestido não tem arte pro molde `adolescente_masc` (fica a roupa-base se escolhido).
3. A farda tem saia e bermuda pra todos; o sorteio prefere saia pra menina e bermuda pra menino, sem proibir.
