# O CORRE: RECIFE — PEDIDO DO LOTE 04: IDOSOS, CRIANÇAS, ROUPAS POR GÊNERO E CORREÇÕES

Oi! Seguimos com os personagens do jogo **O Corre: Recife** (pixel art HD, pt-BR, Recife). O motor de
personagens já está funcionando no jogo com o que você mandou: 2 corpos adultos (masculino e feminino padrão),
rostos com 5 expressões, 6 tons de pele, máscaras de oclusão, 75 peças de roupa e joias (lotes 02A e 02B) e
32 cabelos (lote 03). **Não refaça nada disso.** Agora preciso do que ainda falta.

Os arquivos que estou mandando junto:

- `02_motor-personagens-v2.md` — a especificação técnica completa (formato, camadas, âncoras, máscaras, `lote.json`). **Siga ela.**
- `03_manifesto_resumo.json` — os corpos atuais com âncoras, medidas e retrato, a ordem das camadas, os slots e a lista de IDs que já existem (não repita IDs).
- `04_lote_exemplo.json` — o formato exato do `lote.json` de um lote que deu certo.
- `referencias/` — os corpos adultos atuais (mestre 1024×1536), as máscaras de pele e de oclusão, o gabarito v2 e exemplos de peças já aprovadas (roupa, calçado, cabelo com frente e trás).
- `capturas/` — como as peças aparecem no jogo hoje, e os 3 problemas pra corrigir.
- `01_lista_roupas_por_genero.md` — a lista do que está faltando de roupa, por gênero.

## Regras que valem pra tudo

1. PNG **1024×1536**, fundo transparente, **alfa só 0 ou 255**, desenhado na **grade 4×4** (cada "pixel" do jogo = bloco 4×4).
2. Corpo pisa em **y = 1472**, centrado em **x = 512**, inteiro dentro de x 184–840.
3. Peça **tingível** (o jogador escolhe a cor) vem em **cinza**, usando os 7 cinzas: 30, 60, 90, 126, 160, 196, 230. **O tom principal do tecido deve ser o 126**; sombra nos de baixo, brilho nos de cima. Estampa, metal, couro e jeans de cor fixa vêm coloridos e marcados como não tingíveis.
4. Roupa e calçado: **um arquivo por molde de corpo**, vestido no corpo daquele molde (confira sobrepondo no corpo de referência). Rosto, cabelo, chapéu e óculos encaixam por âncora (servem em qualquer corpo).
5. Peça com parte que fica atrás do corpo (cabelo longo, mochila, capuz caído, rabo de cavalo) vem com arquivo `_tras` e camada de trás.
6. Toda peça curta ou sem manga declara `esconde_corpo` **só** com as máscaras que realmente cobre (não esconda braço em regata nem perna em short).
7. Preencha `equivale` quando a peça representa um tipo do jogo antigo (lista em cada lote abaixo) — é isso que mantém a identidade dos personagens que já existem.
8. Nomes `minusculas_com_underline`, IDs novos e estáveis. **Nada de marca real, logo real, texto, facção, arma ou brasão real.** Marcas só as 5 fictícias do jogo (Mike, Ciclone, SemWay, Kebrada, Mangue Wear) e **só quando eu pedir**.
9. **Um .zip por lote**, nome `o_corre_lote_04X_<tema>.zip`, com `lote.json` + PNGs + `LEIA-ME.txt` curto (o que tem, o que é protótipo). **Não mande o mesmo arquivo duas vezes** nem em dois zips.
10. Crianças e adolescentes: só roupa comum de família, escola, brincadeira e esporte. Nada de maquiagem, joia, roupa curta/justa sensual ou pose adulta. Os corpos infantis são neutros e simples.

## Ordem dos lotes (mande um de cada vez, nessa ordem)

### Lote 04A — Corpos idosos (2 corpos) ← mais urgente

Hoje quem tem 60+ ainda aparece no desenho antigo.

- `corpo_masc_idoso.png` e `corpo_fem_idoso.png` + as máscaras de pele (`_pele`).
- **Mesmo molde dos adultos** (`masc_padrao` e `fem_padrao`): **o contorno tem que ser idêntico ao do corpo adulto**, pixel por pixel, pra todas as 75 roupas atuais servirem. O envelhecimento fica **por dentro** do contorno: pele com manchas, veias nas mãos, braço e pescoço mais marcados, postura no desenho interno.
- As mesmas 8 máscaras de oclusão (`bracos_longo`, `bracos_curto`, `tronco`, `pernas_longo`, `pernas_curto`, `pes`, `orelhas`, `pescoco`) — podem ser cópias das adultas se o contorno for igual.
- No `lote.json`: `"idade": [60, 110]`, `"estrutura": "padrao"`, `"molde": "masc_padrao"` / `"fem_padrao"`, âncoras e retrato.
- Camadas de idade do rosto (slot `idade_rosto`, por âncora `olhos`, medida `largura_cabeca`), uma por corpo, tingidas com a pele: `rugas_leves` (equivale `rugas:1`), `rugas_marcadas` (`rugas:2`), `rugas_idoso` (`rugas:3`).
- Opcional: `bengala` (slot `acessorio`, camada `acessorio_frente`) e `oculos_grau_redondo` (slot `oculos`, equivale `oculos:grau`).

### Lote 04B — Corpos de criança e adolescente

Rostos e cabelos já encaixam por âncora; o corpo é que precisa ser novo. **Cada faixa é um molde novo:**

| Molde | Corpos | Idade |
|---|---|---|
| `crianca_pequena` | `corpo_crianca_pequena_m`, `corpo_crianca_pequena_f` | 3–6 |
| `crianca` | `corpo_crianca_m`, `corpo_crianca_f` | 7–11 |
| `adolescente_masc` | `corpo_adolescente_m` | 12–17 |
| `adolescente_fem` | `corpo_adolescente_f` | 12–17 |

- Nas duas faixas de criança, menino e menina **usam o mesmo contorno** (mesmo molde): assim uma roupa infantil serve nos dois.
- Cabeça proporcionalmente maior, mas com a **largura da cabeça declarada** em `medidas.largura_cabeca` e as âncoras `topo_cabeca` e `olhos` certas, pra os rostos e cabelos atuais encaixarem.
- Pele em máscara, as 8 máscaras de oclusão, âncoras e retrato de cada um.
- Bebê (0–2) fica pra depois.

### Lote 04C — Roupas infantis (por molde do 04B)

Um arquivo por molde (`crianca_pequena`, `crianca`, `adolescente_masc`, `adolescente_fem`):

- `camiseta_infantil` (tingível, equivale `topo:camiseta`), `regata_infantil` (tingível, `topo:regata`), `moletom_infantil` (tingível, `topo:moletom`)
- `bermuda_infantil` (tingível, `baixo:bermuda`), `calca_infantil` (tingível, `baixo:calca`), `short_infantil` (tingível)
- `vestido_infantil` (tingível, comprido até o joelho, de alça larga ou manguinha) — só nos moldes de criança e no `adolescente_fem`
- **farda escolar** fictícia: `farda_escolar_camisa` (branca com gola, sem brasão) + `farda_escolar_bermuda` e `farda_escolar_saia` (azul-marinho)
- `tenis_infantil` (tingível, `calcado:tenis`), `chinelo_infantil` (tingível, `calcado:chinelo`)

### Lote 04D — Roupas femininas adultas (molde `fem_padrao`)

Veja `01_lista_roupas_por_genero.md`, parte **Feminino**. Prioridade: vestidos, saias, legging, blusas de alça, calçados (rasteirinha, sandália, sapatilha) e bolsa.

### Lote 04E — Roupas masculinas adultas, calçados, acessórios e uniformes

Veja `01_lista_roupas_por_genero.md`, partes **Masculino**, **Unissex**, **Uniformes** e **Acessórios**. Inclua o **uniforme da cadeia do jogo** (`uniforme_prisional_cima` + `uniforme_prisional_baixo`: camiseta clara listrada e calça bege, slot `uniforme`, equivale `topo:listrado`) — hoje ele não existe no motor novo.

### Lote 04F — Correções (pode vir junto com o 04E)

Veja as imagens em `capturas/`:

1. `cabelo_rabo_cavalo_liso`: a parte de trás (`cabelo_rabo_cavalo_liso_tras.png`) aparece **pendurada ao lado da cabeça**. Ela tem que ficar **atrás da cabeça, centralizada**, aparecendo só um pouco pelos lados do pescoço. Mesmo ID, mesmo nome de arquivo.
2. `jaqueta_college_kebrada`: tem um **"M"** no peito. Troque pelo símbolo da Kebrada ou por um número de college sem letra de outra marca. Mesmo ID.
3. Bermudas e shorts (`bermuda_*`, `short_*`): a **barra tem uma faixa escura** (parece o forro da perna). Clareie pra ficar como a barra do tecido. Mesmos IDs.

## No fim de cada lote, me diga em poucas linhas

- o que está no zip (corpos, peças, quantas imagens);
- o que é protótipo e precisa de conferência;
- se alguma regra não deu pra seguir, qual e por quê.
