# Motor de personagens v2 — especificação técnica dos assets

**Pra quem é:** a direção de arte (ChatGPT) que vai produzir os novos personagens de *O Corre: Recife* e quem
integra no jogo. Este documento diz **exatamente** em que formato cada imagem tem que vir para entrar no
jogo sem retoque: tamanho, posição, cores, camadas, âncoras, máscaras e o arquivo `lote.json` que
acompanha cada lote.

**Estética-alvo:** pixel art HD semi-realista, anatomia humana natural, rostos expressivos, diversidade de
corpos, tons de pele, idades e cabelos, roupa com caimento de verdade, identidade urbana brasileira
(periferia do Recife). Sem marca real, sem símbolo ou gesto de facção, sem arma.

---

## 1. Como funciona (resumo)

```
Mestre 1024×1536 (PNG)  →  importador de lotes  →  versão do jogo 256×384  →  manifesto.json
   (desenhado por você)      (valida, limpa,          (1 pixel do jogo =        (registra corpo,
                              reduz por bloco)          bloco de 4×4)             peças, âncoras…)
                                                                                     ↓
               Jogo: escolhe corpo + peças da pessoa  →  tinge (pele, cabelo, roupa)  →  empilha
               as camadas na ordem  →  aplica máscaras  →  recorta o corpo / o retrato  →  tela
```

- Cada pessoa é montada por **camadas** sobre um **corpo-base**. Nada é distorcido: as peças entram 1:1
  no corpo para o qual foram desenhadas, ou são posicionadas por **âncora** com escala uniforme.
- **Cor dinâmica:** pele, cabelo, olhos e roupa vêm **em tons de cinza**; o jogo pinta com a cor de cada
  pessoa (6 tons de pele, qualquer cor de cabelo e de roupa).
- **Identidade preservada:** o jogo traduz cada personagem que já existe (rosto, cabelo, roupa, idade,
  herança dos pais) para as peças novas equivalentes. Os saves não mudam.
- **Fallback:** quem ainda não tem corpo novo (ex.: criança, antes do lote de crianças) continua no desenho
  antigo. Em Ajustes → Personagens dá pra alternar entre o desenho atual e o motor novo.

---

## 2. Estrutura de pastas

```
assets/personagens2/
├── manifesto.json            ← registro central (corpos, peças, ordem das camadas, rampas de cor)
├── gabarito/
│   ├── gabarito_v2.png       ← guia de posição (grade, chão, centro, recorte, alturas de referência)
│   └── gabarito_v2_transparente.png
├── jogo/                     ← versões otimizadas (256×384) que entram no jogo — geradas pelo importador
│   ├── corpos/<id-do-corpo>/…png
│   └── itens/<slot>/<id-da-peça>/…png
├── mestres/<lote>/…png       ← mestres 1024×1536 originais (guardados, não entram no build)
└── lotes/<lote>/
    ├── lote.json             ← o que veio no lote
    └── relatorio.md          ← o relatório da importação (o que passou e o que precisa refazer)

src/arte/v2/        imagem.ts (tinta, redução, análise) · regras.ts (manifesto, âncoras, plano)
                    traduzir.ts (personagem existente → visual novo) · motor.ts (composição no navegador)
tools/personagens2/ importar-lote.ts · gabarito.ts
tools/laboratorio/  v2.html — laboratório do motor novo
```

**Como você entrega um lote:** uma pasta (ou .zip) com os PNGs mestres e um `lote.json` (seção 11).

---

## 3. Requisitos das imagens

| Item | Regra |
|---|---|
| Formato | PNG RGBA. |
| Tamanho | **Sempre 1024×1536**, todas as camadas, inclusive máscaras e peças pequenas (brinco, olho). |
| Fundo | **Transparente de verdade** (alfa 0). Aceito fundo verde chapado **#00FF00** (o importador tira). |
| Transparência | Alfa **0 ou 255**. Sem sombra suave, brilho, desfoque ou borda meio-transparente. |
| Grade | **1 pixel do jogo = bloco de 4×4 pixels do mestre.** Desenhe em blocos de 4×4 alinhados à grade (x e y múltiplos de 4). Detalhe menor que 4 px some. |
| Cores por peça | No máximo ~40 cores. Sombreamento chapado (sem degradê). Contorno escuro de 1 pixel do jogo (4 px no mestre). |
| Luz | Vem de cima à esquerda, em todas as peças. |
| Posição | A peça é desenhada **no lugar exato onde fica no corpo**, na tela inteira de 1024×1536. A imagem não é recortada. |
| Vista | Corpo de frente, em pé, braços soltos ao lado do corpo, um pouco afastados. |
| Proibido | Texto, número, linha-guia, sombra no chão, cenário, marca real, símbolo ou gesto de facção, arma. |
| Nome do arquivo | `minusculas_com_underline.png`, sem acento, sem espaço. |

### Peças que o jogo pinta (tingíveis)
Pele, cabelo, barba, sobrancelha, íris e roupa básica vêm **em tons de cinza**. O jogo troca cada cinza
pela cor da rampa na mesma claridade. Use estes 7 cinzas (do mais escuro ao mais claro), ou cinzas entre eles:

`#1e1e1e` sombra profunda · `#3c3c3c` sombra · `#5a5a5a` meio-escuro · `#7e7e7e` **tom base** ·
`#a0a0a0` meio-claro · `#c4c4c4` luz · `#e6e6e6` brilho

- O **tom base** (`#7e7e7e`) vira exatamente a cor escolhida (o meio da rampa).
- O contorno pode ser bem escuro (`#141414`): vira o tom mais escuro da cor.
- Parte que **não** deve ser pintada (fivela, zíper, cadarço, estampa, dente, branco do olho) vai numa
  **máscara de tinta** (seção 7.1) ou na peça como cor fixa com a máscara excluindo aquela área.
- Peça com cor própria (estampa colorida, tênis com várias cores fixas, joia) pode vir **colorida**,
  marcada no `lote.json` como sem tinta ou com tinta só numa área mascarada.

---

## 4. Resoluções

| Uso | Tamanho | Observação |
|---|---|---|
| Mestre (você desenha) | **1024×1536** | grade de 4 px |
| Versão do jogo (gerada) | **256×384** | 1 px = bloco 4×4 do mestre, redução por bloco (sem borrar) |
| Corpo no jogo (recorte) | **164×384** | área `x 184–840` do mestre (todo o corpo deve caber aí) |
| Retrato (gerado) | **96×96** e reduções 56 e 40 | quadrado do retrato de cada corpo (seção 6) |
| Em cena | 120 a 340 px de altura | mostrado com `image-rendering: pixelated`, nunca esticado |

O corpo **inteiro** (com cabelo volumoso, boné, sapato) precisa caber no **recorte do jogo**
(`x 184–840`, `y 0–1536`). O que sair disso não aparece.

---

## 5. Gabarito v2 (posições de referência)

Arquivo: `assets/personagens2/gabarito/gabarito_v2.png`.

| Referência (adulto padrão, 7,5 cabeças) | y no mestre |
|---|---|
| topo da cabeça | 176 |
| olhos | 262 |
| queixo | 349 |
| ombros | 400 |
| peito | 520 |
| cintura | 700 |
| quadril | 790 |
| virilha | 860 |
| joelhos | 1150 |
| tornozelos | 1430 |
| **chão (sola dos pés)** | **1472** |

- **Centro do corpo:** x = 512.
- **Criança de ~8 anos:** topo ≈ 612, olhos ≈ 690, ombros ≈ 800.
- Cada corpo novo pode variar (alto, baixo, criança, idoso). Os valores reais de cada corpo são as
  **âncoras** dele, que vêm no `lote.json`.
- **Todo corpo pisa no chão y = 1472** e fica centrado em x = 512.

---

## 6. Corpos-base, moldes e estruturas

Cada corpo-base é uma imagem 1024×1536 do corpo **de roupa íntima**, com a cabeça **sem cabelo**.
O rosto do corpo pode vir com feições, mas o ideal é sem: as feições vêm em camadas (seção 8).

| Campo | O que é |
|---|---|
| `id` | ex.: `masc_padrao_adulto`, `fem_curvilinea_adulto`, `masc_crianca_7a11` |
| `sexo` | `m` ou `f` |
| `idade` | faixa em anos, ex.: `[18, 59]` |
| `estrutura` | `padrao`, `magro`, `forte`, `gordo` (e outras que forem criadas) |
| `molde` | o "manequim" do corpo. Corpos com o **mesmo molde** têm a **mesma silhueta** e vestem as mesmas roupas sem ajuste. Ex.: `masc_padrao` serve pros corpos jovem e adulto padrão masculino. |
| `ancoras` | pontos anatômicos (seção 9) |
| `medidas` | `largura_cabeca`, `altura_cabeca`, `largura_ombros`, `largura_quadril` (em px do mestre) |
| `retrato` | `{x, y, lado}`: quadrado que vira o retrato. Cabeça inteira + começo dos ombros; múltiplos de 4. |
| `tinta` | `[{"canal": "pele", "mascara": "…_pele.png"}]`: a máscara marca o que é pele (o resto, como a cueca, não é pintado) |
| `mascaras` | máscaras de oclusão do corpo (seção 7.2) |

**Faixas de idade sugeridas pra cobrir a vida toda:** 0–3 (bebê), 4–9 (criança), 10–14 (pré-adolescente),
15–17 (adolescente), 18–34 (jovem), 35–59 (adulto), 60–74 (idoso), 75+ (idoso avançado).
O jogo escolhe o corpo pela idade da pessoa. A estrutura é sorteada de forma estável por pessoa, com pesos
`padrao 5, magro 2, forte 2, gordo 1,5`; quem tem barriga no jogo prefere `gordo`.

---

## 7. Máscaras

Uma máscara é um PNG 1024×1536 **preto/branco com alfa**: onde é opaco (alfa 255) vale, onde é
transparente não vale. A cor não importa, só o alfa.

### 7.1 Máscara de tinta (o que é pintado)
- **Corpo:** `…_pele.png` marca a pele. A roupa íntima, as unhas e os dentes ficam de fora.
- **Olhos:** `…_iris.png` marca só a íris (pintada com a cor dos olhos). O branco do olho fica fora.
- **Roupa com duas cores:** `…_cor2.png` marca a área da segunda cor (canal `roupa2`), por exemplo as
  listras de uma camisa de time ou a sola de um tênis.

### 7.2 Máscaras de oclusão do corpo (o que some debaixo da roupa)
Vêm com o **corpo**. Uma peça pede pra esconder uma parte com `"esconde_corpo": ["bracos_longo"]`, e o
jogo apaga essa parte do corpo antes de desenhar a peça. É isso que impede o braço de aparecer do lado
da manga, o pé de vazar pelo tênis ou a orelha de passar pelo gorro.

Nomes padronizados (entregue as que fizerem sentido pra cada corpo):

| Nome | Área |
|---|---|
| `bracos_longo` | braços do ombro ao pulso (manga comprida, moletom, jaqueta) |
| `bracos_curto` | braços do ombro até o meio do braço (camiseta) |
| `tronco` | do pescoço à cintura (roupa colada, sem mostrar contorno do corpo) |
| `pernas_longo` | da cintura ao tornozelo (calça) |
| `pernas_curto` | da cintura até o joelho (bermuda) |
| `pes` | pés inteiros (calçado fechado) |
| `orelhas` | orelhas (touca, capuz) |
| `pescoco` | pescoço (gola alta) |

### 7.3 Recortes de uma peça em outra camada
A peça pode cortar outra camada: `"recorta": [{"camada": "cabelo_frente", "mascara": "bone_recorte.png"}]`.
Exemplo: o boné apaga o cabelo que ficaria por cima da copa. A máscara vem com a peça.

---

## 8. Camadas, slots e ordem de desenho

Ordem (de trás pra frente):

```
sombra · cabelo_tras · acessorio_tras · corpo · idade_corpo · roupa_intima · calcado · roupa_baixo ·
roupa_cima · uniforme · jaqueta · cinto_bolsa · gravata · corrente · relogio · cabeca · orelha ·
idade_rosto · marca · olhos · sobrancelha · nariz · boca · expressao_extra · barba · cabelo_frente ·
brinco · chapeu · oculos · acessorio_frente
```

Cada peça ocupa um **slot**. A pessoa tem no máximo uma peça por slot. Uma peça pode ter **várias partes
em camadas diferentes**: por exemplo, o cabelo longo tem `cabelo_tras` (atrás do corpo) e `cabelo_frente`.

| Slot | Camadas | Exemplos |
|---|---|---|
| `cabeca` | cabeca, orelha | formatos de rosto (oval, quadrado, fino…) |
| `olhos` | olhos | 6+ formatos; íris tingível |
| `sobrancelha` | sobrancelha | 6+ formatos; tinta `cabelo` |
| `nariz` | nariz | 4+; tinta `pele` |
| `boca` | boca | 4+ formatos |
| `expressao_extra` | expressao_extra | lágrima, rubor, suor |
| `idade_rosto` / `idade_corpo` | idem | rugas nível 1–3, manchas, postura curvada |
| `marca` | marca | cicatriz, sinal |
| `cabelo` | cabelo_tras, cabelo_frente | todos os cortes |
| `barba` | barba | rala, cavanhaque, cheia, bigode, por fazer |
| `roupa_cima` / `jaqueta` / `roupa_baixo` / `calcado` | idem | roupas |
| `uniforme` | uniforme (+ roupa_cima, roupa_baixo) | substitui as roupas comuns (`"substitui": ["roupa_cima","roupa_baixo"]`) |
| `chapeu` · `oculos` · `brinco` · `corrente` · `relogio` · `bolsa` · `gravata` · `acessorio` | idem | acessórios |

### 8.1 Expressões
As peças de rosto (olhos, sobrancelha, boca e, se precisar, cabeça) podem ter **uma imagem por expressão**
(`"expr": {"feliz": {"*": "olhos_02_feliz.png"}, …}`). Se não houver a variante, vale a neutra.

As 11 expressões são: `neutro`, `feliz`, `sorridente`, `triste`, `irritado`, `surpreso`, `preocupado`,
`cansado`, `envergonhado`, `desconfiado`, `emocionado`.

Elas precisam continuar legíveis no retrato de **40 px**, então exagere a forma (sobrancelha, abertura do
olho, boca), não o detalhe. Lágrima e rubor vão em `expressao_extra`.

### 8.2 Duas formas de encaixe
- **`"ajuste": "tela"`**: a peça foi desenhada **sobre um molde** e entra 1:1 nos corpos desse molde
  (`"moldes": ["masc_padrao"]`). Para outros moldes, mande **outro arquivo da mesma peça** desenhado sobre o
  outro molde: `"arquivos": {"*": "camiseta.png", "masc_forte": "camiseta_forte.png", "fem_padrao": "camiseta_fem.png"}`.
  **Roupa é sempre assim:** nunca esticamos roupa de um corpo pro outro.
- **`"ajuste": "ancora"`**: a peça foi desenhada sobre **um corpo de referência** (`"feito_para"`) e o jogo a
  leva pra qualquer corpo alinhando uma **âncora** (`"ancora": "topo_cabeca"`), com escala **uniforme** pela
  razão de uma medida (`"medida": "largura_cabeca"`, limitada entre 0,6 e 1,4). Serve pra cabelo,
  chapéu, óculos, feições, barba e rugas, que precisam servir em adulto, criança e idoso sem redesenhar.

---

## 9. Âncoras

Pontos `{x, y}` em pixels do **mestre**, em múltiplos de 4, declarados em cada corpo.

**Obrigatórias:** `topo_cabeca`, `olhos`, `queixo`, `ombros`, `cintura`, `pes`.

**Recomendadas:** `centro_cabeca`, `nariz`, `boca`, `orelha_e`, `orelha_d`, `pescoco`, `ombro_e`, `ombro_d`,
`peito`, `quadril`, `virilha`, `cotovelo_e`, `cotovelo_d`, `pulso_e`, `pulso_d`, `joelho_e`, `joelho_d`,
`tornozelo_e`, `tornozelo_d`.

`_e` e `_d` são os lados **da imagem** (esquerda e direita de quem olha). `olhos` é o ponto entre os dois
olhos, na altura das pupilas. `pes` é o ponto do chão entre os pés (normalmente 512, 1472).

**Como o jogo usa:** peça de âncora desenhada no corpo A com âncora `olhos` em (512, 262), indo pro corpo B
com `olhos` em (512, 690) e `largura_cabeca` 120 contra 150 em A:
escala = 120/150 = 0,8 → posição = (512 − 512×0,8, 690 − 262×0,8) = (102,4, 480,4). A peça fica no
lugar certo, menor, sem esticar.

---

## 10. Cor: rampas e canais

| Canal | De onde vem a cor |
|---|---|
| `pele` | um dos 6 tons do jogo (`manifesto.rampas.pele[0..5]`, do mais claro ao mais escuro) |
| `cabelo` | cor do cabelo da pessoa, com grisalho que aumenta depois dos 40. Barba e sobrancelha usam o mesmo canal. |
| `olhos` | cor da íris da pessoa |
| `roupa` / `roupa2` | cor principal e secundária da peça, sorteada ou escolhida no equipamento |
| `ouro` / `prata` | rampas fixas de metal (corrente, relógio, brinco) |

A rampa tem 7 paradas do escuro ao claro, com a cor escolhida no meio. Por isso o cinza `#7e7e7e`
("tom base") vira a cor exata.

---

## 11. Formato do `lote.json` (o que você entrega)

```json
{
  "lote": "lote-01",
  "autor": "ChatGPT",
  "corpos": [
    {
      "id": "masc_padrao_adulto",
      "arquivo": "corpo_masc_padrao_adulto.png",
      "sexo": "m", "idade": [18, 59], "estrutura": "padrao", "molde": "masc_padrao",
      "tinta": [{ "canal": "pele", "mascara": "corpo_masc_padrao_adulto_pele.png" }],
      "ancoras": {
        "topo_cabeca": {"x": 512, "y": 176}, "olhos": {"x": 512, "y": 262}, "nariz": {"x": 512, "y": 296},
        "boca": {"x": 512, "y": 320}, "queixo": {"x": 512, "y": 348}, "pescoco": {"x": 512, "y": 372},
        "ombros": {"x": 512, "y": 400}, "ombro_e": {"x": 412, "y": 404}, "ombro_d": {"x": 612, "y": 404},
        "peito": {"x": 512, "y": 520}, "cintura": {"x": 512, "y": 700}, "quadril": {"x": 512, "y": 788},
        "virilha": {"x": 512, "y": 860}, "joelho_e": {"x": 468, "y": 1152}, "joelho_d": {"x": 556, "y": 1152},
        "tornozelo_e": {"x": 472, "y": 1428}, "tornozelo_d": {"x": 552, "y": 1428}, "pes": {"x": 512, "y": 1472}
      },
      "medidas": { "largura_cabeca": 148, "altura_cabeca": 172, "largura_ombros": 200, "largura_quadril": 150 },
      "retrato": { "x": 384, "y": 140, "lado": 256 },
      "mascaras": {
        "bracos_longo": "m_bracos_longo.png", "bracos_curto": "m_bracos_curto.png",
        "pernas_longo": "m_pernas_longo.png", "pes": "m_pes.png", "orelhas": "m_orelhas.png"
      }
    }
  ],
  "itens": [
    {
      "id": "olhos_02", "slot": "olhos", "categoria": "olhos", "ajuste": "ancora",
      "feito_para": "masc_padrao_adulto", "ancora": "olhos", "medida": "largura_cabeca",
      "partes": [{
        "camada": "olhos",
        "arquivos": { "*": "olhos_02.png" },
        "tinta": [{ "canal": "olhos", "mascara": "olhos_02_iris.png" }],
        "expr": { "feliz": { "*": "olhos_02_feliz.png" }, "triste": { "*": "olhos_02_triste.png" } }
      }]
    },
    {
      "id": "cabelo_black_power", "slot": "cabelo", "categoria": "cabelo", "ajuste": "ancora",
      "feito_para": "masc_padrao_adulto", "ancora": "topo_cabeca", "medida": "largura_cabeca",
      "partes": [
        { "camada": "cabelo_tras",   "arquivos": { "*": "black_power_tras.png" },   "tinta": [{ "canal": "cabelo" }] },
        { "camada": "cabelo_frente", "arquivos": { "*": "black_power_frente.png" }, "tinta": [{ "canal": "cabelo" }] }
      ],
      "equivale": ["cabelo:black"]
    },
    {
      "id": "moletom_capuz", "slot": "roupa_cima", "categoria": "moletom", "ajuste": "tela",
      "moldes": ["masc_padrao", "masc_forte", "fem_padrao"],
      "partes": [{
        "camada": "roupa_cima",
        "arquivos": { "masc_padrao": "moletom_masc.png", "masc_forte": "moletom_masc_forte.png", "fem_padrao": "moletom_fem.png" },
        "tinta": [{ "canal": "roupa" }, { "canal": "roupa2", "mascara": "moletom_cordao.png" }]
      }],
      "esconde_corpo": ["bracos_longo", "tronco"],
      "equivale": ["topo:moletom"]
    },
    {
      "id": "bone_aba_reta", "slot": "chapeu", "categoria": "bone", "ajuste": "ancora",
      "feito_para": "masc_padrao_adulto", "ancora": "topo_cabeca", "medida": "largura_cabeca",
      "partes": [{ "camada": "chapeu", "arquivos": { "*": "bone_aba_reta.png" }, "tinta": [{ "canal": "roupa" }] }],
      "recorta": [{ "camada": "cabelo_frente", "mascara": "bone_aba_reta_recorte.png" }],
      "equivale": ["chapeu:bone"]
    },
    {
      "id": "rugas_2", "slot": "idade_rosto", "categoria": "rugas", "ajuste": "ancora",
      "feito_para": "masc_padrao_adulto", "ancora": "olhos", "medida": "largura_cabeca", "idade": [55, 120],
      "partes": [{ "camada": "idade_rosto", "arquivos": { "*": "rugas_2.png" }, "tinta": [{ "canal": "pele" }] }],
      "equivale": ["rugas:2"]
    },
    {
      "id": "jaleco_medico", "slot": "uniforme", "categoria": "jaleco", "ajuste": "tela", "moldes": ["masc_padrao", "fem_padrao"],
      "partes": [{ "camada": "uniforme", "arquivos": { "masc_padrao": "jaleco_masc.png", "fem_padrao": "jaleco_fem.png" } }],
      "substitui": ["roupa_cima"], "esconde_corpo": ["bracos_longo"], "equivale": ["topo:jaleco"]
    }
  ]
}
```

### Campos das peças

| Campo | Obrigatório | O que é |
|---|---|---|
| `id` | sim | nome único da peça |
| `slot` | sim | seção 8 |
| `categoria` | sim | tipo, livre (`camiseta`, `bone`, `rugas`…) |
| `ajuste` | sim | `tela` ou `ancora` (seção 8.2) |
| `partes` | sim | uma ou mais partes: `camada`, `arquivos`, `tinta`, `expr` |
| `moldes` | se `tela` com `"*"` | moldes em que o arquivo `*` serve |
| `feito_para` · `ancora` · `medida` | se `ancora` | corpo de referência, âncora e medida de escala |
| `sexo` · `idade` | não | restringe (`"f"`, `[60,120]`) |
| `esconde_corpo` · `recorta` · `substitui` | não | seção 7 e 8 |
| `equivale` | **muito recomendado** | o que a peça representa no jogo de hoje (seção 12), pra trocar o visual de quem já existe |
| `peso` | não | chance relativa no sorteio (padrão 1) |
| `estado` · `nota` | não | `ok`, `provisorio`, `teste` e observação |

Os nomes de arquivo no `lote.json` são os da pasta do lote. O importador renomeia pras pastas do jogo.

---

## 12. Equivalências (pra manter a identidade de quem já existe)

O jogo já sabe o cabelo, a roupa e os acessórios de cada pessoa. Marque em `equivale` qual valor
antigo a peça nova representa.

| Prefixo | Valores |
|---|---|
| `cabelo:` | `franja`, `raspado`, `black`, `twists`, `nago`, `careca`, `lateral`, `longo`, `cacheado`, `trancas`, `coque`, `chanel` |
| `barba:` | `rala`, `cavanhaque`, `cheia` |
| `topo:` | `camiseta`, `moletom`, `camisa`, `regata`, `puffer`, `jaleco`, `farda`, `listrado` (uniforme da cadeia) |
| `jaqueta:` | `moletom`, `bomber`, `cortavento`, `puffer`, `college`, `couro` |
| `baixo:` | `calca`, `cargo`, `bermuda`, `moletom`, `jardineira` |
| `calcado:` | `tenis`, `coturno`, `chinelo`, `cano`, `runner`, `molinha` |
| `chapeu:` | `bone`, `bandana`, `quepe`, `capacete`, `touca`, `bucket`, `touca_listrada` |
| `oculos:` | `grau`, `escuro` |
| `corrente:` | `ouro`, `prata`, `contas` |
| `bolsa:` | `transversal`, `pochete` |
| `acc:` | `brinco`, `relogio`, `gravata` |
| `rugas:` | `1`, `2`, `3` |
| `rosto:` | `cicatriz` |

Peça nova sem equivalente antigo (ex.: `camisa_florida`) entra no sorteio do slot dela.

As **feições** (cabeça, olhos, sobrancelha, boca) são escolhidas pela **genética do jogo**: o índice que o
filho herda dos pais aponta pra peça na ordem alfabética dos ids. Por isso use nomes numerados e estáveis
(`olhos_01`, `olhos_02`…) e **não renomeie** peças já entregues.

---

## 13. Exemplo de importação de um personagem completo

**Lote:** `lote-01`, um homem adulto padrão.

```
lote-01/
├── lote.json
├── corpo_masc_padrao_adulto.png          corpo de cueca, cabeça careca sem feições
├── corpo_masc_padrao_adulto_pele.png     máscara: tudo que é pele
├── m_bracos_curto.png  m_bracos_longo.png  m_pes.png  m_orelhas.png
├── cabeca_oval.png                        formato do rosto + orelhas (tinta pele)
├── olhos_01.png  olhos_01_iris.png  olhos_01_feliz.png  olhos_01_triste.png
├── sobrancelha_01.png  sobrancelha_01_feliz.png  sobrancelha_01_triste.png
├── nariz_01.png
├── boca_01.png  boca_01_feliz.png  boca_01_triste.png
├── black_power_tras.png  black_power_frente.png
├── barba_cavanhaque.png
├── camiseta_larga.png
├── bermuda_tactel.png
├── tenis_cano_baixo.png  tenis_cano_baixo_sola.png   (máscara da 2ª cor)
└── bone_aba_reta.png  bone_aba_reta_recorte.png
```

**Passo a passo:**
1. Você entrega a pasta, ou o .zip, com `lote.json` no formato da seção 11.
2. O integrador roda `node tools/personagens2/importar-lote.ts lote-01`. É só conferência: gera
   `assets/personagens2/lotes/lote-01/relatorio.md`, com, por imagem, o tamanho, a área ocupada, o
   meio-transparente, o verde, o percentual em cinza, a fidelidade à grade de 4 px e as observações.
3. Problema grave (tamanho errado, imagem vazia, arquivo faltando) volta pra você refazer.
   Aviso (borda, grade, cor numa peça tingível) é conferido no laboratório.
4. `node tools/personagens2/importar-lote.ts lote-01 --aplicar`:
   - tira o verde e binariza o alfa;
   - reduz cada mestre pra 256×384;
   - grava em `assets/personagens2/jogo/`, guarda os mestres e registra tudo no `manifesto.json`.
5. **Laboratório v2** (`npm run dev` → `/tools/laboratorio/v2.html`):
   - escolhe o corpo, o tom de pele, a idade e a expressão, e veste as peças;
   - liga âncoras, recorte, retrato, grade e máscaras;
   - usa a "cebola" pra ver o corpo por cima da roupa;
   - confere os tamanhos reais (HUD 40 px, lista 56, ficha 96, corpo em cena, no cenário);
   - compara antigo × novo nas mesmas pessoas.
6. No jogo: Ajustes → Personagens → **Motor novo**. Todo homem adulto do jogo passa a usar esse corpo,
   com a pele, o cabelo, a roupa e as cores que já tinha. Quem ainda não tem corpo novo continua no desenho atual.

---

## 14. Checklist de cada lote (antes de mandar)

- [ ] Todas as imagens têm 1024×1536, PNG, fundo transparente (ou #00FF00 liso).
- [ ] Alfa só 0 ou 255. Nada de sombra suave nem brilho em volta.
- [ ] Desenhado na grade de 4×4.
- [ ] Peça no lugar exato do corpo (confira sobrepondo no corpo-base ou no `gabarito_v2.png`).
- [ ] Corpo pisa em y = 1472, centrado em x = 512, inteiro dentro de x 184–840.
- [ ] Peças tingíveis em cinza (7 cinzas da seção 3). Partes de cor fixa ou da 2ª cor com máscara.
- [ ] Cabelo longo e mochila com parte de trás (`cabelo_tras` / `acessorio_tras`).
- [ ] Roupa: um arquivo por molde (masc padrão, masc forte, fem padrão…), vestida no corpo daquele molde.
- [ ] Máscaras de oclusão do corpo entregues (braços, pernas, pés, orelhas).
- [ ] Âncoras e retrato de cada corpo no `lote.json`.
- [ ] `equivale` preenchido quando a peça representa algo que já existe no jogo.
- [ ] Nomes em `minusculas_com_underline`, ids estáveis (não renomear depois).
- [ ] Sem marca real, sem facção, sem arma, sem texto.

---

## 15. Ordem sugerida dos lotes

1. **Corpo masculino adulto padrão:** corpo, máscaras, cabeça sem feições, 1 de cada feição com as 11
   expressões, 1 cabelo curto e 1 longo (frente e trás), 1 barba, camiseta, bermuda, tênis, boné. Serve pra validar o encaixe.
2. **Corpo feminino adulto padrão:** o mesmo conjunto.
3. Estruturas: forte, magro e gordo (m e f), com as roupas básicas em cada molde.
4. Crianças, adolescentes e idosos (corpo e roupas básicas). As feições e cabelos por âncora já servem.
5. Feições: 6 olhos, 6 sobrancelhas, 4 narizes, 4 bocas, com as expressões.
6. Os 18 cabelos e as 5 barbas, mais rugas 1–3 e marcas.
7. Roupas do dia a dia e calçados.
8. Uniformes e acessórios.

Os corpos do lote `demo-kit-antigo` que estão hoje no manifesto (`masc_demo_adulto`, `fem_demo_adulto`) são
**provisórios**, só pra testar o motor. Saem quando chegarem os corpos novos.

---

## 16. Novidades do motor (do lote 03 em diante)

- **`corta_acima`** (peça): lista de camadas que somem acima da borda de cima da peça, sem precisar de máscara.
  Todo boné usa `"corta_acima": ["cabelo_frente", "cabelo_tras"]` — cabelo volumoso não fura o boné. Use em
  qualquer chapéu, touca, capacete ou bucket novo.
- **Tinta de cabelo por degraus**: no canal `cabelo`, cada um dos 7 cinzas vira exatamente o tom correspondente
  da cor (`"degraus": [30, 60, 90, 126, 160, 196, 230]` na tinta do cabelo). Por isso o cabelo tem que usar **só**
  esses 7 cinzas: o mais escuro é a sombra e o contorno, os claros são as mechas e o brilho.
- **Tinta de roupa centrada**: nos canais `roupa`/`roupa2`, o tom mais comum da peça vira a cor escolhida. Mesmo
  assim, desenhe o tecido principal no cinza 126 (`#7e7e7e`).
- **Lugares novos**: `pulseira` (camada `pulseira`, depois do relógio), `anel` (camada `anel`) e `tornozeleira`
  (camada `tornozeleira`, logo acima do calçado). Encaixe por âncora (`pulso_e`/`pulso_d`, `tornozelo_e`/`tornozelo_d`).
- **Cabelo e rosto servem em qualquer corpo** (encaixe por âncora com `medida: "largura_cabeca"`). Roupa e calçado
  são por molde: corpo com contorno novo precisa da roupa desenhada nele.
- **Equivalências novas aceitas**: `topo:regata`, `topo:camisa`, `topo:puffer`, `topo:listrado`, `topo:jaleco`,
  `topo:farda`, `baixo:moletom`, `baixo:jardineira`, `calcado:chinelo`, `calcado:coturno`, `chapeu:touca`,
  `chapeu:bucket`, `chapeu:bandana`, `chapeu:capacete`, `jaqueta:couro`, `jaqueta:bomber`, `jaqueta:college`,
  `jaqueta:cortavento`, `jaqueta:moletom`, `jaqueta:puffer`, `oculos:grau`, `oculos:escuro`, `acc:gravata`,
  `rugas:1`, `rugas:2`, `rugas:3`.
