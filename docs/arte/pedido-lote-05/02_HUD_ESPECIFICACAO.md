# HUD do O Corre: Recife — como é hoje e o que recriar

O HUD atual é **feito em HTML/CSS com ícones pixel gerados por código** (veja `hud/telas/` e `hud/elementos/`).
Funciona, mas é genérico. Quero um HUD com **identidade própria de pixel art recifense**: placa de rua, faixa de
obra/fita zebrada, lambe-lambe, azulejo, letreiro de bodega, tudo sem marca nem órgão real.

## Regras técnicas (importante pra eu conseguir encaixar)

1. **Texto e números ficam no HTML.** Não escreva texto nem números nas imagens (nomes, dinheiro, datas, botões):
   o jogo muda esses valores e precisa ler em leitor de tela. As imagens são **molduras, fundos, ícones e enfeites**.
2. **Molduras em 9-fatias (9-slice):** cada moldura/botão/card vem num PNG com as bordas desenhadas e o meio
   repetível, e você informa as margens (topo, direita, baixo, esquerda) em pixels. Exemplo: `card_fundo.png` com
   margens 12/12/12/12.
3. **Pixel art:** grade de 1 px, sem anti-aliasing, alfa 0 ou 255, PNG. Desenhe em **1×** (tamanho real em pixel de
   CSS); o jogo amplia 2× e 3× sem borrar. Contorno preto de 1 px como o resto do jogo.
4. **Estados** de cada botão: `normal`, `pressionado`, `desativado`, `selecionado` (mesmo tamanho, arquivos separados).
5. **Ícones:** 16 × 16 px (1×), fundo transparente, legíveis também em 24 e 32. Lista dos ícones que existem hoje
   (pode redesenhar todos e propor novos): bag, bank, book, brief, cash, debt, factory, flame, gun, heart, hour, jail,
   money, person, pin, save, siren, smile, star, ajustes, alerta, amizade, amor, arvore, bola, calendario, carro, casa,
   celular, cidade, comida, confianca, empresa, escola, faculdade, familia, ficha, grana, halter, higiene, igreja,
   justica, legado, menu, msg, mudo, musica, onibus, praia, predios, reputacao, roupa, som — e os 6 da navegação:
   inicio, cidade, vida, trampo, rua, grana, mais o botão central **passar o mês** (ampulheta).
6. **Cores:** pode propor paleta nova, mas mantenha contraste AA (texto claro sobre fundo escuro) e **não dependa só
   de cor** pra dar informação (daltonismo). Cores atuais: fundo `#0e0b10`, superfície `#1a161d` / `#241f29`, borda
   `#000`, texto `#f1ecf4`, texto apagado `#a49bb0`, destaque amarelo `#ffc93c`, bom `#3ddc84`, ruim `#ff5a5f`,
   informação `#4da3ff`, roxo `#b67cff`.
7. **Fonte:** o título usa uma fonte pixel própria (CorrePx); o corpo é a fonte do sistema. Pode sugerir, mas texto
   corrido continua em fonte legível.
8. **Celular primeiro:** a tela de referência é 390 × 844 (também precisa caber em 360). No computador o jogo usa
   colunas (capturas `40_` e `41_`).

## Elementos para recriar (com o que cada um mostra)

| # | Elemento | Onde ver | O que tem dentro (fica em HTML) |
|---|---|---|---|
| 1 | **Cabeçalho compacto** | `02_inicio_hud_compacto.png`, `elementos/10_` | retrato do personagem (moldura quadrada), nome, idade · mês/ano · bairro, dinheiro, barra de saúde (5 gomos), humor (carinha), botão de alertas (com número), botão menu |
| 2 | **Cabeçalho expandido** | `03_inicio_hud_expandido.png` | tudo do compacto + título/apelido (ex.: "Zé Ninguém"), 3 caixas de dinheiro (Bolso, Conta, Dívidas), 5 medidores (Saúde, Humor, Respeito, Óleo, Polícia) com barra, chips (mochila 0/200, arma, transporte), botão recolher |
| 3 | **Faixa do momento** | topo das telas | chips de calendário (mês + período do dia), tempo (clima), bairro; e na cadeia: meses que faltam, regime, saúde |
| 4 | **Palco / cena** | `02_` | moldura da cena com etiqueta "lugar · período · clima" (a cena em si já é desenhada pelo jogo) |
| 5 | **Card padrão** | todas as abas | título com ícone e faixa tracejada embaixo; conteúdo livre. Precisa de variações: normal, destaque (amarelo), alerta (vermelho), positivo (verde) |
| 6 | **Card de notícia / TV** | `02_` (Plantão da Quebrada) | selo "AO VIVO", logo fictício da TV Capibaribe, tarja de manchete |
| 7 | **Navegação inferior** | `elementos/11_` | 6 botões com ícone + nome (Início, Cidade, Vida, Trampo, Rua, Grana) e o botão central grande **passar o mês** (ampulheta); estado selecionado e com aviso (número vermelho) |
| 8 | **Abas internas** (sub-abas) | `21_aba_vida_pessoas.png` | faixa rolável de abas com ícone + nome, selecionada com destaque |
| 9 | **Botões** | todas | primário (amarelo), secundário (escuro), perigo (vermelho), pequeno (chip), desativado |
| 10 | **Barras de medida** | fichas e cabeçalho | barra de 0–100 com cor por tipo (amor, confiança, saúde...), versão gomos (5 partes) |
| 11 | **Janela de evento** | `34_evento_escolhas.png` | moldura de diálogo com retrato, título, fala em balão, botões de escolha (um pode ser "arriscado") |
| 12 | **Folha/janela inferior** (sheet) | `30_menu_mais.png`, `32_ajustes.png`, `36_ficha_pessoa.png` | moldura de painel que sobe de baixo, botão fechar (X), cabeçalho com retrato grande |
| 13 | **Aviso rápido (toast)** | `35_aviso_toast.png` | faixa curta com ícone e texto, some sozinha |
| 14 | **Painel de alertas** | `31_alertas.png` | lista de pendências com ícone e prioridade |
| 15 | **Tela de equipamento** | `33_equipamento_mochila.png` | já tem estilo de card de papel com etiqueta amarela — pode manter a ideia e só refinar molduras e caixas de lugar do corpo |
| 16 | **Loja / vitrine** | `25_`, `26_` | chips das lojas, cartão de produto (ícone, nome, marca, estrelas, preço, botões Provar/Comprar) |
| 17 | **Tela inicial e criação** | `00_`, `01_` | logo "O Corre: Recife" (fictício), fundo, botões |

## O que entregar

Um zip `o_corre_lote_05_hud.zip` com:
- `hud/` — os PNGs (nomes `minusculas_com_underline`, ex.: `card_fundo.png`, `botao_primario_normal.png`,
  `nav_fundo.png`, `nav_botao_selecionado.png`, `icone_casa.png`);
- `ui.json` — para cada imagem: tipo (`9slice`, `icone`, `fundo`, `enfeite`), tamanho, margens do 9-slice, estado e onde
  ela vai (número do elemento da tabela acima);
- `previa_*.png` — 3 ou 4 telas de exemplo montadas (início compacto, início expandido, evento, loja) mostrando o
  HUD aplicado, **só como referência visual** (eu monto as telas de verdade em HTML com as suas peças);
- `LEIA-ME.txt` curto.

Nada de marca, logo, órgão público ou facção real. A TV e o jornal do jogo são fictícios (TV Capibaribe, Plantão da
Quebrada).
