# Kit de personagens do ChatGPT — diagnóstico, processamento e o que refazer

Recebido em 29/11/2026: `anatomia_e_outfit.zip`, 9 imagens. Originais intactos em
`assets/characters/references/originals/`. Ferramentas usadas: `tools/kit-personagens/`.

## 1. Como os personagens são desenhados hoje (antes do kit)

- **Desenho por código** (`src/arte/desenho/pessoa.ts`, `aparencia.ts`): corpo, rosto, cabelo e roupas
  pintados em canvas e pixelizados pra 96×224. É o que o jogo usa pra todo mundo hoje.
- **Imagem pronta** (`src/arte/personagens.ts`, `data/arte_personagens.json`): um personagem inteiro
  numa imagem só (hoje, o Zeca). Não troca roupa.
- **Novo, isolado do jogo:** o motor modular (`src/arte/modular/`) e o Laboratório
  (`tools/laboratorio/`). O jogo ainda não usa nenhum dos dois.

## 2. As 9 imagens

| Arquivo | O que é | Transparência (verificada pixel a pixel) | Uso |
|---|---|---|---|
| Template Pixel Art de Personagem Modular | gabarito masculino, de cueca, com linhas e etiquetas | fundo alpha 0, mas nenhum pixel 100% opaco (máx. 254) e brilho semitransparente em volta | **referência**; o corpo foi limpo e virou o corpo provisório `masc_adulto` |
| Modelo Pixel Art de Personagem Modular | gabarito feminino, de top e calcinha, com tracejados por cima | igual ao de cima | **referência**; corpo provisório `fem_adulto` (os tracejados não saíram por inteiro) |
| Gemini_Generated_Image… (JPG) | gabarito infantil 6–10 anos, menino e menina, com roupa e fundo de parede | **nenhuma** (JPG) | **só referência** de proporção infantil |
| Biblioteca Pixel Art de Moda Urbana | 159 itens: camisetas, camisas de time, regatas, moletons, jaquetas, calças, bermudas, tênis, chinelos, bonés, toucas, bandanas, cabelos, óculos, bolsas, mochilas, correntes, relógios, anéis, brincos, luvas, meias | fundo alpha 0 + resíduo semitransparente; peças encostadas | **recortado: 177 peças** |
| Grade de Roupas Pixel Art em Transparência | 96: camisetas, regatas, moletons, jaquetas, puffers, camisas de time | igual | **recortado: 96 peças** |
| Guarda-Roupa Streetwear | 85: Cyclone/Seaway (camisetas, regatas, moletons, jaquetas, bermudas, calças, bonés, correntes) | igual | **recortado: 85 peças** |
| Sprite de Roupas Streetwear | 83: Cyclone/Seaway, bonés, correntes | igual | **recortado: 83 peças** |
| Cartela Pixel de Penteados Diversos | 40 penteados femininos numa cabeça-manequim sem rosto | **falsa**: o fundo é uma camada clara semitransparente (alpha 32–254 em tudo) | a processar: o cabelo vem colado na cabeça |
| Grade de rostos | formatos de rosto (8+8), olhos (12+12), sobrancelhas (12+12), narizes (12), bocas (12) | **falsa**, igual aos penteados; cada peça num quadradinho de pele | a processar: feições vêm sobre a pele |

Total recortado e organizado: **441 peças** em `assets/characters/` (`clothing/`, `hair/`, `accessories/`),
com metadados em `assets/characters/metadata/pecas.json` (id, categoria, arquivo, origem na folha,
corpos e idades compatíveis, status, nota).

## 3. O achado principal: as roupas estão "estendidas", não vestidas

As peças das 4 folhas de roupa foram desenhadas como **foto de loja** (peça aberta, mangas pros
lados, tênis de perfil), e não **na pose do gabarito**. Testei vestir cada categoria no corpo
(evidências em `production/qa/evidence/kit-*.png`):

| Categoria | Resultado | Status |
|---|---|---|
| Regata, calça, bermuda, corrente, cabelo (biblioteca), óculos, boné, touca, bucket | encaixa bem | ok |
| Camiseta, camisa de time | fica curta (parece cropped) e com a manga aberta | ajuste |
| Moletom, jaqueta | o braço do corpo aparece do lado da manga | ajuste |
| Durag, bandana, balaclava, relógio, brinco | posição a conferir no Laboratório | ajuste |
| Tênis, chinelo | de perfil: os dois pés apontam pro mesmo lado | incompatível |
| Bolsa, mochila, luva, meia, anel | ícone solto, não cabe no corpo de frente | incompatível |

Toda peça, mesmo a incompatível, **serve como ícone de loja e inventário**, que é justamente o
estilo da referência de inventário.

## 4. O motor e o Laboratório

- `assets/characters/metadata/corpos.json`: cada corpo com âncoras (topo, olhos, nariz, boca,
  queixo, pescoço, ombros, peito, cintura, quadril, virilha, pulsos, joelhos, tornozelos, pés,
  centro) e medidas (cabeça, pescoço, tronco, quadril).
- `assets/characters/metadata/encaixe.json`: ordem das camadas, slots (uma peça por slot) e a regra
  de encaixe de cada categoria (escala pela largura de uma medida ou pela altura entre duas
  âncoras, nunca deformando).
- `src/arte/modular/encaixe.ts` (regra, testada em `tests/unit/encaixe-modular.test.ts`) e
  `desenho.ts` (canvas, troca de tom de pele no corpo, imagens carregadas sob demanda e em cache).
- **Laboratório** (`npm run dev` → `/tools/laboratorio/`, ou a página publicada): escolhe corpo,
  tom de pele, peças com miniatura; ajusta x, y, escala e ordem de cada camada; mostra âncoras e
  caixas; fundos (escuro, claro, xadrez, rua, verde); zoom; sortear; salvar; exportar os ajustes no
  formato de `pecas.json`.

## 5. O que precisa ser refeito (pedido pro ChatGPT)

Regras pra todas: **PNG com transparência real** (fundo alpha 0; dentro da peça alpha 255; sem
brilho, sombra no chão, linha, ponto, número ou texto), **mesmo tamanho de tela que o gabarito
(1024×1536)**, peça desenhada **na posição em que fica no corpo do gabarito**, de frente.

| # | Peça | Corpo | Problema hoje | Pedido |
|---|---|---|---|---|
| 1 | Corpo base masculino adulto | masc_adulto | o único corpo vem com linhas, pontos e etiquetas por cima; a limpeza deixa traços | o mesmo corpo do gabarito, na mesma posição (topo da cabeça y≈85, sola y≈1410, centro x≈400), de cueca, sem nenhuma marcação |
| 2 | Corpo base feminino adulto | fem_adulto | tracejados amarelo, laranja e vermelho por cima da pele | o mesmo corpo do gabarito feminino, na mesma posição, de top e calcinha, sem marcação |
| 3 | Cabeça sem feições (m e f) | os dois | os corpos e os formatos de rosto já vêm com olhos, nariz e boca, então as feições modulares iam ficar dobradas | a cabeça careca de cada corpo, na mesma posição, só com orelhas, **sem** olhos, sobrancelhas, nariz e boca |
| 4 | Olhos, sobrancelhas, narizes, bocas | os dois | cada um num quadradinho de pele | cada feição sozinha em PNG transparente, desenhada no lugar dela no rosto do gabarito (tela 1024×1536) |
| 5 | Penteados femininos (os 40) | fem_adulto | o cabelo vem colado numa cabeça-manequim | só o cabelo, no lugar da cabeça do gabarito; cabelo longo em duas imagens (a parte de trás, que fica atrás do corpo, e a da frente) |
| 6 | Tênis e chinelos | os dois | de perfil | o par de frente, no lugar dos pés do gabarito |
| 7 | Camisetas e camisas de time (as mais usadas) | os dois | estendidas: curtas e com manga aberta | vestidas no gabarito: manga caindo sobre o braço, barra cobrindo o cós |
| 8 | Moletons e jaquetas | os dois | manga estendida | vestidos no gabarito, com a manga sobre o braço até o pulso |
| 9 | Bolsa transversal, pochete, mochila | os dois | ícone de frente | no corpo: bolsa com a alça cruzando o peito; mochila só com as alças na frente (e a mochila inteira numa imagem de costas, pra camada de trás) |
| 10 | Corpos infantis (6–10) e idosos | novos | o gabarito infantil é JPG com roupa e fundo | corpo base limpo, de roupa de baixo, em PNG transparente, na mesma tela, um por faixa etária (primeira infância, infância, adolescência, meia-idade, idoso, idoso avançado), com proporções próprias da idade |
| 11 | Barbas, bigodes, rugas e marcas de expressão | os dois | não vieram | cada um sozinho, transparente, no lugar do rosto do gabarito |

## 6. Ajustes manuais anotados

- `bib-09-13` (bolsa marrom): um risquinho solto em cima.
- `bib-10-38` e `bib-10-40` (luva, meia): um traço fino na borda de cima.
- Corpos provisórios: traços fracos das linhas-guia (masculino: cabeça, pescoço, braço; feminino:
  joelhos e tornozelos visíveis).

## 7. Correção do encaixe (29/11/2026, depois do kit de referência)

O encaixe passou a medir **a própria peça** (`geom` em `pecas.json`: a largura do alto, cós ou gola,
e a do corpo da roupa abaixo das mangas), em vez da caixa inteira, e ganhou duas garantias na
regra de cada categoria (`encaixe.json`): `cobrir` (a peça desce pelo menos até uma âncora) e
`min_*` (largura mínima de uma parte). Os corpos não foram alterados.

- Calça: começa no cós da roupa de baixo e vai até o tornozelo; o cós da calça cobre o da cueca.
- Bermuda: escala pelo cós e desce até cobrir a roupa de baixo (a faixa branca não aparece mais).
- Camiseta, regata, camisa de time: escalam pelo corpo da roupa (sem contar a manga) e descem até o cós.
- Moletom e jaqueta: continuam com o ombro do corpo aparecendo do lado da manga dobrada; não dá pra
  esconder sem cortar o braço, então seguem na lista de refazer.
- Peças novas na tela padrão (1024×1536, `"tela": true` em `pecas.json`) entram 1:1, sem regra.

Kit de referência técnica pra encomendar peças novas: `design/arte/kit/kit-referencia-o-corre.zip`
(gerado por `tools/kit-personagens/posicoes.cjs` + `kit-referencia.py`).
