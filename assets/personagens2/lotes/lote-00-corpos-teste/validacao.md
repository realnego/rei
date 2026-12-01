# Validação do lote 00 — corpos-base de teste (Urban Pixel HD)

Recebido e importado em 01/12/2026 como **`teste`**: `--aplicar --estado=teste`. Nenhum desenho foi
alterado. Os demos anteriores (`masc_demo_adulto`, `fem_demo_adulto` e suas roupas) foram marcados como
`arquivado`: saem do sorteio do jogo e continuam no laboratório pra comparação. O motor antigo segue como
padrão, e o motor novo só liga em Ajustes → Personagens. O jogo não foi publicado na página de teste.

Capturas: `production/qa/evidence/lote00-*.png`.

## Técnica (importador)
| Corpo | Tamanho | Fundo / alfa | Cinza | Grade 4×4 | Tons | Caixa ocupada | Dentro do recorte do jogo (x 184–840) |
|---|---|---|---|---|---|---|---|
| masc_padrao_adulto | 1024×1536 | transparente, 0% meio-transparente | 100% | 100% | 8 | x 288–736, y 176–1472 | sim |
| fem_padrao_adulto | 1024×1536 | transparente, 0% meio-transparente | 100% | 100% | 7 | x 300–724, y 176–1472 | sim |

- **Chão e centro:** a sola dos dois corpos fica em y=1472 e o centro em x=512, como no gabarito v2.
- **Versão do jogo:** 256×384 (corpo recortado 164×384), sem distorção.

## Máscaras de pele
- Cobrem o corpo inteiro, contorno incluído, e não têm nenhum pixel fora do corpo.
- Ficam de fora só a roupa íntima (cueca, sutiã, calcinha) e o contorno e a sombra dela. Isso está certo.
- Testado nos 6 tons de pele: a coloração funciona e a musculatura continua legível do tom 0 ao 5.
- **Observação:** há um pixel escuro isolado no rosto feminino, em (488, 264) do mestre (tom 90 sobre tom 126).
  Parece uma pinta ou uma sobra. Fica como veio, a decidir.

## Âncoras
Todas estão na grade de 4 px. Conferidas contra a silhueta:

| Âncora | Resultado |
|---|---|
| topo, queixo, orelhas, olhos (linha das orelhas, meio do rosto), ombros, ombro_e/d, cintura, quadril, joelhos, tornozelos, pés | batem |
| `pes` (512, 1472) e `virilha` (masc) | ficam no vão, fora da silhueta. É o esperado: ponto do chão entre os pés e ponto entre as pernas. |
| `pulso_e/d` masc (y=788) | batem: o braço é mais fino em y≈776–788 |
| `pulso_e/d` fem | era y=788 (~6 px do jogo abaixo do ponto mais fino do braço, y≈752–776). **Ajustado pra y=764 em 01/12/2026, com autorização do dono** (só a âncora; o desenho não mudou). |

## Proporções e enquadramento
- **Altura:** 1296 px, com a cabeça de 156 px. Dá **8,3 cabeças**, um corpo atlético/heroico (o gabarito
  sugere 7,5). A largura da cabeça (112/108) é menor que a referência (≈150).
  - Na prática, a cabeça fica pequena no retrato de 40 px.
  - Peças por âncora feitas pra este corpo vão escalar pela `largura_cabeca` dele.
- **Decisão pendente (do dono):** manter este físico como `padrao` ou movê-lo pra `forte` e pedir um
  padrão menos musculoso.
- **Retrato** (x 380, y 128, lado 264): pega a cabeça inteira e o começo dos ombros. Funciona em 96, 56 e 40 px.
- **No jogo** (motor novo ligado): o protagonista, a família e a conversa usam os corpos novos.
  - Quem não tem corpo novo (criança, idoso 60+) continua no desenho antigo.
  - Como o lote não tem rosto, cabelo nem roupa, todo adulto aparece de roupa íntima e sem rosto.
