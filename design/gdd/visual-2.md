# Visual 2.0 — Interface, Cenários, Personagens e Imersão

## 1. Visão geral
A identidade continua a mesma: pixel art HD, preto e amarelo com fita zebrada, fonte CorrePx, roupa em camadas e o Recife.
O que mudou foi a forma de mostrar.
- O HUD tem três estados. A barra de baixo tem seis abas e a ampulheta.
- As subabas viraram faixas que rolam de lado, e os ícones de interface são em pixel.
- Um motor de cenários em camadas (`src/ui/cenas.ts`) põe o protagonista e as outras pessoas num lugar, com luz do período, clima e festa.
- O mapa ganhou vida: mar, barcos, carros, chuva, luz de noite e festas.
- Os rostos mostram 11 expressões e envelhecem sem perder quem são.
- As telas de casa, trampo, TV, facção, Zap, círculo próximo, árvore e cadeia ganharam cena própria.
- A trilha é original e gerada na hora, com volumes separados.
- Nada disso depende de arquivo externo: tudo roda offline e no celular.

## 2. Fantasia do jogador
Abrir o jogo e ver o teu personagem no teu quarto, de noite, com chuva na janela. Ou no balcão da loja onde ele trabalha, de uniforme.
Sentir que o Recife está vivo: barco no mar, ônibus na avenida, bandeirinha no São João, frevo tocando no Carnaval.
Ver a mãe sorrir quando tu fala com carinho, e o rosto do teu filho com o mesmo tom de pele teu.

## 3. Regras
### HUD (`header` em `src/main.ts`, bloco v30)
- **Compacto** (padrão no celular, cerca de 13% da altura): retrato, nome, idade, data, bairro, dinheiro no bolso, saúde em 5 segmentos, rosto do humor, botão de avisos com contador e botão de menu.
- **Expandido**: tocar no retrato ou no nome abre o painel antigo completo (banco, dívidas, respeito, óleo, polícia, mochila, arma, transporte e trabalho).
- **Contextual**: uma faixa abaixo do HUD muda com a aba.

| Situação | O que a faixa mostra |
|---|---|
| Cadeia | Pena que falta, regime e saúde |
| Vida | Humor, conversas sem ler e compromissos |
| Grana | Patrimônio, renda e gastos do mês, com seta de tendência |
| Rua | Respeito, óleo e polícia |
| Trampo | Cargo e salário líquido |
| Início e Cidade | Data, período, tempo e festa ou bairro |

- **Desktop** (≥ 1024 px): o HUD expandido vira um painel lateral com os avisos e a faixa de contexto. O conteúdo fica com até 880 px, o mapa fica maior e a barra de abas fica no canto.

### Navegação
- Início, Cidade, Vida, ⏳, Trampo, Rua e Grana. Fábrica, Diário, Salvar e Ajustes vão pro Menu (☰ no HUD).
- Badges: Vida mostra as conversas sem ler, Rua os pedidos no zap e Grana a conta no vermelho.
- Na cadeia a barra tem Cadeia, Vida, ⏳ e Diário.
- As subabas (`.rseg` e `.gseg`) rolam de lado e centralizam a aba ativa.

### Ícones
- 37 ícones novos de 12×12 com contorno automático (`src/arte/icones2.ts`), na mesma paleta dos antigos.
- `iconizar()` troca o emoji por ícone em subabas, títulos de card, sheets, eventos, botões de escolha, KPIs e pílulas.
- O Zap fica com os emojis.

### Cenários (`src/ui/cenas.ts`, `src/ui/cenas-regras.ts`, `data/cenas.json`)
- 52 cenários de 160×90 em 6 grupos: casa, cidade, social, instituição, trabalho e cadeia.
- Cada cenário é desenhado em camadas: céu ou parede, fundo, chão, objetos, festa, luz do período, luzes acesas e clima.
- O cache usa a chave cenário|período|clima|festa|frio.
- **Período**: sorteado uma vez por mês, com os pesos de `periodos`.
- **Clima**: vem do texto do calendário de `bairros_mundo.json`.
- **Festa**: vem do mês (Carnaval, São João e Natal).
- **Palco do Início**: mostra o protagonista onde ele está agora.
  - Na cadeia, a cena roda entre cela, pátio, pavilhão, corredor e refeitório, mais oficina ou sala de aula se ele trabalha ou estuda lá.
  - De dia, com emprego, ele aparece no lugar do trabalho.
  - De noite ele aparece em casa, no nível da moradia.
  - Fora disso, aparece na rua típica do bairro.
- **Acontecimentos** usam três formatos:
  - Compacto, quando nenhum cenário casa com o texto.
  - Cinematográfico, quando o título casa com uma regra de `evento`.
  - **Marco da vida**: casamento, formatura, nascimento, separação, prisão, liberdade, aposentadoria, falecimento e novo capítulo. O marco ganha uma faixa com o nome e uma expressão própria.
- A pessoa que faleceu aparece neutra e em cinza.

### Mapa vivo (`mapaVivo()`)
- Camadas por cima do mapa de dados, sem pegar toque: brilho do mar, 3 barcos no mar e no rio, 9 veículos nas avenidas reais (`EDGES`) e gente nas praças.
- A gente some de madrugada e no temporal.
- A noite escurece o mapa e acende as janelas. A chuva desenha um padrão animado.
- As festas também aparecem: confete no Recife Antigo, bandeirinhas e luzes de Natal.
- O cache é por mês, período, clima e modo calmo.

### Deslocamento
- Mudar de bairro mostra uma transição de 1,1 s: a pé, de ônibus quando é longe, ou de carro e moto se tiver veículo.
- Tocar pula a transição. Ela não aparece se "Pular animação de viagem" ou "Reduzir animações" estiverem ligados.

### Personagens
- **Expressões**: `expr` em `RostoDoJogo` e `Aparencia` muda sobrancelha, olhos, olhar, boca, bochecha e lágrima. A expressão não entra na semente, então a pessoa continua a mesma.
- **Na conversa**: a expressão vem do tom da resposta e do jeito que o jogador falou (`expressao_conversa` em `cenas.json`). Nunca vem do sentimento escondido.
- **Envelhecimento**:
  - O corte de cabelo é escolhido pela idade de base, e a cor do olho também vem da idade de base. Os dois ficam iguais pra vida toda.
  - O grisalho aparece aos poucos a partir dos 40.
  - Rugas: nível 1 aos 45, nível 2 aos 55 e nível 3 aos 60 ou mais.
  - Os NPCs envelhecem pela idade do registro, em degraus de 4 anos.
- **Semelhança de família**: o bebê pega o tom de pele médio dos pais (às vezes um tom acima ou abaixo), e o cabelo, o olho, a sobrancelha e a boca de um dos dois.
- **Conversa em cena**: o cenário vem do parentesco (mãe na cozinha, amigo no bar, neto no quintal). Os dois aparecem de corpo inteiro, com o nome embaixo, uma caixa de fala e um ícone de reação.

### Telas especiais
- **Casa**: o cenário segue o nível da moradia (casa da família, quarto, kitnet, casa, apartamento ou mansão), com quem mora junto.
- **Trampo**: o cenário segue a profissão, com o uniforme e até 2 colegas.
- **TV Capibaribe**: estúdio com apresentador e um letreiro com esporte, cultura, economia, tempo e festa (`data/jornal_variedades.json`), mais o card "Outras notícias". Clubes e lugares são fictícios.
- **Facção**:
  - Emblema fictício gerado pela identidade (`src/ui/emblema.ts`): forma, símbolo e faixa.
  - Organograma com o comando no topo e os cargos por nível, com "tu tá aqui" pra quem é membro.
- **Zap**: dentro de um celular do jogo chamado "Zapzinho", com cores próprias.
- **Vida → Pessoas**: o card "Teu círculo" mostra até 6 pessoas próximas com retrato maior, corações de afeto (0 a 5) e o rosto do humor que a pessoa mostra.
- **Cadeia**: cenário frio e dessaturado, com um tom diferente por unidade (4 variações).
- **Árvore**: zoom de 60% a 160%, atalhos por geração e moldura dourada com ★ no protagonista. Os mortos aparecem em cinza.
- **Álbum da família**: os mortos aparecem em sépia.
- **Novo capítulo**: um cartão aparece quando o protagonista muda.

### Tempo, festa e luto
- **Passar o mês** mostra a ampulheta virando, a data velha riscada e a nova, o período, o tempo e o resumo do que mudou (bolso, saúde, humor, respeito e óleo).
  - Dura 1,7 s, ou 0,9 s com "Reduzir animações", e um toque pula.
  - Não aparece no "Passar 1 ano", que já tem resumo próprio.
- **Marcos bons** mostram confete e tocam o som de conquista.
- **Marcos duros** tiram o confete, tocam um som baixo e deixam a janela em cinza.

### Som (`src/audio/musica.ts`, `data/som.json`)
- **Canais**: música, ambiente e efeitos, cada um com volume próprio, além do "Sem som nenhum".
  - Os sons antigos da interface agora passam pelo canal de efeitos.
  - O som só começa depois do primeiro toque na tela.
- **Trilha**: 5 estilos originais, cada um com andamento, escala, levada de 16 passos e timbre.
  - Carnaval toca frevo e São João toca forró.
  - Na aba Rua toca rap, e de noite toca brega.
  - No resto, os estilos se revezam pelo mês.
  - Na cadeia não tem trilha.
- **Ambiente**: cidade, chuva, mar, noite (grilos) e cadeia (eco).
- **Efeitos**: clique, abrir, fechar, moeda, alerta, tempo, conquista e perda.

### Acessibilidade (Ajustes)
- Tamanho do texto: P, M, G ou GG (90%, 100%, 115% e 130%).
- Reduzir animações. Também liga sozinho com `prefers-reduced-motion`.
- Efeitos de briga reduzidos.
- Pular viagem e esconder cenários.
- Informação nunca só por cor: os segmentos contam, os rostos mudam de forma, os corações são contáveis e as setas mostram tendência.

## 4. Fórmulas
- **Segmentos de saúde**: aceso = ⌈saúde / 20⌉, de 0 a 5. Vermelho com 1 ou menos, laranja com 2.
- **Corações de afeto**: n = round(rel / 20), de 0 a 5.
- **Rugas**: 0 abaixo de 45; 1 de 45 a 54; 2 de 55 a 59; 3 com 60 ou mais, ou se a pessoa já nasceu velha.
- **Grisalho**: mistura = min(0,8; (idade − 40) / 24), a partir dos 40.
- **Pele do bebê**: round(média(peles dos pais) ± 1), mas o ±1 só entra com 30% de chance e só quando os pais diferem mais de 1 tom. O resultado fica entre 0 e 5.
- **Período do mês**: pesos amanhecer 1, manhã 3, tarde 3, pôr do sol 1,5, noite 3 e madrugada 1. Exemplo: P(noite) = 3 / 12,5 = 24%.
- **Clima**:

| Texto do calendário | Resultado |
|---|---|
| "chuva forte" | temporal ou chuva, 50% cada |
| "chuva" | chuva 60%, nublado 40% |
| "vento" ou "nubl" | nublado |
| enchente | temporal |
| outro | limpo |

- **Passo da música**: duração = 60 / bpm / 4 s. Exemplo: frevo a 150 bpm dá 0,1 s por passo.

## 5. Casos de borda
- **Save antigo**: abre normal. O HUD começa compacto, sem volume salvo vale o padrão de `som.json`, e o período é sorteado na primeira tela.
- **Quem já é adulto num save antigo** pode trocar o corte de cabelo uma vez, porque o corte agora vem da idade de base. Depois disso o corte fica fixo pra sempre.
- **NPC marcado como velho** mantém o sorteio antigo do grisalho.
- **Cenário desconhecido**: cai na rua. Sem DOM (testes), o cenário devolve vazio.
- **Cenários desligados**: o palco, os eventos cinematográficos, as conversas em cena, a casa, o trampo, a TV e o mapa vivo somem. As telas voltam ao formato anterior.
- **Passar 1 ano**: não empilha 12 telas de passagem.
- **Viagem com reduzir animações**: não mostra transição.
- **Marco ruim logo depois de um bom**: o confete é removido.
- **Falecimento**: a pessoa aparece neutra e em cinza, sem expressão triste no rosto de quem morreu.
- **Rugas da testa**: só são desenhadas onde o pixel é pele. A franja e o chapéu ficam por cima.
- **Celular estreito (320 px)**: os rótulos da faixa de contexto somem e o número fica. Nenhuma aba rola de lado (há teste).

## 6. Dependências
- **Arte de pessoas**: `src/arte/desenho/*`. Expressões, rugas e cor de olho estável estão em `aparencia.ts` e `pessoa.ts`. O cache em `jogo.ts` separa a base da expressão.
- **Calendário e bairros**: `src/game/bairros2.ts` (clima e festa) e `data/cenas.json` (`bairro_ext`).
- **Gerações 2.0**: `faceDe`, `conversaG`, `arvoreTab` e `assumir` (`design/gdd/geracoes-2.md`).
- **Rua 2.0**: `faccaoSheet` e o mundo das facções (`design/gdd/rua-2.md`).
- **Cadeia 2.0**: `tabCadeia` e a unidade da prisão (`design/gdd/cadeia-2.md`).
- **Som dos tiros**: `src/audio/tiros.ts`, que divide o mesmo AudioContext.

## 7. Botões de ajuste
- `data/cenas.json`:
  - `periodos`: pesos de 0 a 5 cada.
  - `festas`: mês → festa.
  - `casa_por_moradia`, `trabalho`, `bairro_ext`, `evento` e `conversa`: cena por situação.
  - `expressao_conversa`.
- `data/som.json`:
  - `volumes_padrao`, de 0 a 1.
  - Por estilo: `bpm` (80 a 160), `escala`, levadas, `melodia` (0 a 0,6, densidade da melodia) e `timbre`.
  - `contexto` e `ambiente.*` (ruído de 0 a 0,2, corte em Hz).
- `data/jornal_variedades.json`: as frases por editoria.
- CSS: `--fz` (0,9 a 1,3); `.cena{max-height}`; quebra do desktop em 1024 px.

## 8. Critérios de aceitação
- Em 320, 360, 390, 430, 768 e 1280 px, nenhuma aba rola de lado (`tests/integration/visual2.spec.ts`).
- No celular, o HUD ocupa no máximo 18% da altura e a barra tem 7 botões.
- O Início mostra o palco com o protagonista. O mapa tem a camada viva. A conversa mostra 2 pessoas em cena.
- Texto GG aplica `--fz: 1.3`. "Reduzir animações" liga `body.calmo`.
- O save salvo reabre com o HUD novo.
- Os ícones novos têm 12×12, só a paleta e contorno, e todo emoji mapeado aponta pra um ícone que existe (`tests/unit/visual2.test.ts`).
- A expressão não muda a semente nem a roupa. Aos 40, 48, 56, 64 e 72 anos o corte, o olho, a pele e a semente são os mesmos, e as rugas sobem por faixa.
- O mesmo id gera sempre o mesmo emblema, e ids diferentes variam.
- A escolha da trilha segue a festa, a cadeia, a aba e a noite. Os compassos são determinísticos e a melodia fica dentro da escala (`tests/unit/musica.test.ts`).
- Capturas em `production/qa/evidence/visual2-*.png`.
