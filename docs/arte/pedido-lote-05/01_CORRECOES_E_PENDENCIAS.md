# O que falhou ou ainda falta — lote 05

Tudo o que já veio nos lotes 00 a 04F está integrado e funcionando. Esta lista é só o que precisa voltar
pra prancheta, em ordem de prioridade. **Mantenha os mesmos IDs e nomes de arquivo** nas correções.

## A. Correções obrigatórias (arte com erro)

### A1. Pulseiras — `correcoes/pulseiras/`

| Arquivo | Problema |
|---|---|
| `pulseira_grumet_ouro_masc.png` | Desenhada como uma **barra horizontal de 148 × 16 px** (x 292–440, y 784–800) que sai do pulso esquerdo e atravessa até o quadril. |
| `pulseira_grumet_ouro_fem.png` | Mesma barra (x 312–440, y 760–776). |
| `pulseira_prata_masc.png` | Mesma barra (x 292–440, y 784–800). |
| `pulseira_prata_fem.png` | Mesma barra (x 312–440, y 760–776). |

**Como deve ficar:** uma pulseira que **contorna só o pulso** (o pulso tem uns 40 px de largura no mestre), logo
acima da mão, como o relógio que já funciona. Use as âncoras `pulso_e` / `pulso_d` de cada corpo em
`referencias/ancoras_e_registros.json` (masc: pulso esquerdo em x 316, y 788; fem: x 336, y 764). Uma pulseira
num pulso só (o esquerdo do personagem, mesmo lado do relógio) já basta. Veja `captura_problema_pulseira.png`.

### A2. Regata infantil — `correcoes/regata_infantil/`

Arquivos: `regata_infantil_crianca_pequena*.png`, `regata_infantil_crianca*.png`,
`regata_infantil_adolescente_masc*.png`, `regata_infantil_adolescente_fem*.png` (cada um com `_pele`, `_tecido`
e `_recorte_corpo`).

**Problema:** o braço nu foi pintado **no formato da manga antiga** — um bloco chapado, mais largo que o braço,
sem o sombreado do antebraço — e sobra um **fio claro da barra da manga** na altura do cotovelo. Parece uma manga
cor de pele (veja `captura_problema_braco.png` e `captura_regata_6_tons.png`).

**Como deve ficar:** o braço com o **mesmo contorno e o mesmo sombreado do braço do próprio corpo** (ombro,
bíceps, cotovelo), continuando o antebraço sem degrau; o recorte do corpo tirando a manga inteira, inclusive a
barra. Os cinzas da pele no braço devem ser os mesmos cinzas da pele do corpo (o corpo usa quase só 30 e 126).
O **chinelo infantil** (`exemplo_que_funciona/`) faz isso certo com os pés — siga o mesmo método.

## B. Peças novas que faltam

1. **Capacete de obra** (`capacete_obra`, slot `chapeu`, por âncora `topo_cabeca`, `equivale: ["chapeu:capacete"]`,
   `corta_acima: ["cabelo_frente","cabelo_tras"]`, cor fixa amarela `#e8b52c`, adulto 18–110). É o capacete de pedreiro do
   jogo antigo; hoje ninguém usa porque o de moto é fechado e esconde o rosto.
2. **Vestido no molde `adolescente_masc`** — opcional, só pra completar (hoje, se escolhido, fica a roupa-base).

## C. Melhorias sugeridas (opcionais, se der tempo)

1. **Feições infantis** (olhos um pouco maiores, boca e nariz menores, sem marca de expressão) para 3–11 anos, por
   âncora `olhos`, `idade: [3, 11]`, nas 5 expressões. Hoje as crianças pequenas usam as feições de adulto encaixadas
   e ficam com o rosto um pouco maduro.
2. **Corpos de bebê** (0–2 anos, molde `bebe`, menino e menina com o mesmo contorno) com pele, máscaras e âncoras.
   Hoje o bebê ainda usa o desenho antigo.
3. **Macacão jeans feminino** (`macacao_jeans`): igual à jardineira do 04E, com uma blusa neutra incorporada e
   `substitui: ["roupa_cima"]` na camada `roupa_baixo`, pra não ocupar o lugar da parte de cima.
