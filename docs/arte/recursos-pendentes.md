# Recursos gráficos e sonoros pendentes — Visual 2.0

Tudo o que o jogo mostra hoje funciona **offline e sem arquivo externo**: cenários, ícones, emblemas, veículos,
móveis, clima, mapa vivo, expressões, música e sons são **gerados por código** (placeholder de qualidade, no
estilo pixel art do jogo). Nenhuma arte desenhada à mão foi criada nesta atualização. A lista abaixo é o que
precisa ser **desenhado/composto por uma pessoa** para substituir o procedural. Catálogo completo com estado
de cada item: `data/arte_manifesto.json`.

Regras para toda arte nova: pixel art HD, contorno preto de 1 px no tamanho do jogo, paleta do jogo
(`data/arte_pixel.json` → PXP), sem anti-aliasing, PNG com transparência (exceto fundos), nomes em
`minusculas_com_underline`. Nada de marca, logo, pessoa ou facção real.

## 1. Cenários (prioridade alta)

| Id | Tamanho | Estilo | Formato | Uso |
|---|---|---|---|---|
| `cenario_<id>_base` (52 ids de `data/cenas.json`) | 320×180 (2× de 160×90) | pixel art, camadas separadas | PNG; 3 camadas: `fundo`, `meio`, `frente` | palco do Início, eventos cinematográficos, conversas, trabalho, casa, cadeia |
| `cenario_<id>_noite` | 320×180 | mesma cena com janelas e postes acesos | PNG (só a camada de luz, aditiva) | substitui a máscara de luz procedural |
| `cenario_casa_<nivel>_moveis` | 320×180 | móveis em camada própria | PNG transparente | mostrar melhorias da casa (cofre, câmeras etc.) |
| `cenario_cela_unidade_<1-4>` | 320×180 | frio, dessaturado mas legível | PNG | diferença visual entre unidades prisionais |

## 2. Personagens e rostos

| Id | Tamanho | Estilo | Formato | Uso |
|---|---|---|---|---|
| `expressao_<11 ids>_<m/f>` | 48×48 (rosto, 2×) | traços sobre o rosto base, sem cabelo | PNG transparente, folha 11×2 | substituir as expressões procedurais (hoje sutis em tela pequena) |
| `cabelo_<estilo>_<idade>` (novos cortes: tranças, black power curto, coque, raspado com desenho, careca parcial) | 192×448 | camada de cabelo | PNG | mais diversidade de cabelo |
| `barba_<4 tipos>`, `sobrancelha_<4 tipos>` | 192×448 | camada | PNG | mais variedade de rosto |
| `acessorio_<id>` (boné aba reta, viseira, lenço, óculos redondo, piercing, tatuagem de braço) | 192×448 | camada | PNG | acessórios novos |
| `corpo_<tipo>` (alto/baixo, magro/forte/gordo, cadeirante) | 192×448 | base + máscaras de roupa | PNG + JSON de âncoras | diversidade de corpos (o sistema de âncoras e máscaras já aceita) |
| `uniforme_<profissão>` (entregador, frentista, enfermagem, garçom, segurança, gari, professor) | 192×448 | roupa em camada | PNG | cena de trabalho com uniforme próprio |

## 3. Interface

| Id | Tamanho | Estilo | Formato | Uso |
|---|---|---|---|---|
| `moldura_marco_<9 marcos>` | 360×60 | faixa/fita decorada por marco (casamento, formatura, nascimento, separação, prisão, liberdade, aposentadoria, falecimento, novo capítulo) | PNG 9-slice | janela de marco da vida (hoje faixa em CSS) |
| `celular_moldura` | 400×760 | aparelho genérico sem marca | PNG 9-slice | moldura do Zapzinho (hoje CSS) |
| `tv_capibaribe_logo`, `apresentador_poses_<4>` | 96×96 / 96×224 | logo fictício + poses do apresentador | PNG | estúdio do Plantão da Quebrada |
| `icone_<id>` (os 37 de `src/arte/icones2.ts`) | 24×24 | revisão à mão dos ícones gerados | PNG | ícones finais |
| `emblema_<faccao>` | 32×32 | emblemas fictícios desenhados | PNG | ficha da facção (hoje gerados) |

## 4. Mapa e veículos

| Id | Tamanho | Estilo | Formato | Uso |
|---|---|---|---|---|
| `barco_<jangada/lancha/catamara>` | 16×12 | pixel art | PNG, 2 quadros | mapa vivo |
| `carro_<4 cores>`, `onibus`, `moto` | 12×6 (mapa) e 48×24 (viagem) | pixel art | folha de sprites, 2 quadros | mapa vivo e transição de viagem |
| `pedestre_<4>` | 4×8 | pixel art | folha, 4 quadros de andar | mapa vivo |
| `obra_marcador`, `festa_marcador_<carnaval/sao_joao/natal>` | 12×12 | ícone de mapa | PNG | obras e festas no mapa |

## 5. Som e música

| Id | Formato | Duração | Uso |
|---|---|---|---|
| `musica_<rap/brega/frevo/forro/maracatu>_<1-3>` | OGG 96 kbps, loop limpo | 60–90 s | trilha composta por músico (hoje procedural) |
| `amb_<cidade/chuva/mar/noite/cadeia/feira/paredao>` | OGG mono 64 kbps, loop | 30 s | ambientes gravados |
| `ui_<clique/abrir/fechar/moeda/alerta/tempo/conquista/perda>` | OGG curto | < 1 s | sons de interface finais |

Peso máximo sugerido para o pacote todo: **8 MB** (o jogo é um arquivo só e precisa abrir bem no celular).
