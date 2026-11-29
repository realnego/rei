# Game Brief: O Corre: Recife

> Lido do jogo trazido de `jogo-original/o-corre-recife/index.html` → `prototypes/o-corre-recife/` · tag `baseline/o-corre-recife`. O que o código não diz está marcado INTENT UNKNOWN.

## In your words
(de `COMECE-AQUI.md`)
Simulador de vida estilo BitLife misturado com gestão de corre de rua, num Recife fictício.
Começa com 18 anos em Abreu e Lima, devendo pro agiota. Tem: bairros com nível de perigo e presença de polícia, minimapa clicável; mercado com qualidade, demanda e pedidos de clientes por "WhatsApp"; facções fictícias (Comando Mangue, Bonde da Maré, Tropa do Morro, Família Litoral), guerra entre elas e feed "Rádio da Quebrada"; armas e combate por turnos; banco complexo (juros, empréstimo, score, cheque especial) e agiota que pode ser enfrentado; carros, concessionária e casas; NPCs com relacionamentos, namoro, família gerada aleatoriamente e rostos desenhados; empregos e carreira, educação (EJA, técnico, faculdade, concurso); investigação policial, ficha criminal e modo prisão jogável; economia com inflação e custo de vida; botão de passar o tempo (mês e ano).

**Pitch:** Uma vida inteira no Recife, dos 18 anos até o fim: trampo, estudo, família e o corre, com a polícia e as facções de olho. *(inferred (strong))*

**Genre:** simulador de vida em texto e menus + gestão (estilo BitLife) *(inferred (strong))*

**Controls:** toque/clique em botões; barra de abas embaixo (Corre, Cidade, Vida, Trampo, Rua, Grana) e o ⏳ no meio pra passar 1 mês ou 1 ano; mapa clicável. *(inferred (strong))*

**Question:**

**Hooks:** linguagem e geografia de Recife; uma vida inteira com consequência (ficha, prisão, família, morte); o mapa de facções que muda com as guerras. *(guessed)*

## Look and references
- Look: pixel art com fonte pixelada própria; fundo de parede de tijolo; cards escuros com destaques amarelos; personagem de corpo inteiro e rostos desenhados em SVG; mapa pixelado da Região Metropolitana com as cores das facções. *(inferred (strong))*
- References: BitLife (a vida em menus e o passar o ano) *(guessed)*
- Personagens hoje: o desenhista novo é temporário; "ainda continuam com muitas falhas, mas está bem melhor que antes" *(you said)*
- Personagens: "no mínimo no nível dessas imagens: a qualidade dos personagens, o estilo do corpo, o formato do corpo, a qualidade do rosto" (duas imagens de pixel art detalhada estilo arcade 16-bit; só referência) *(you said)*
- View: 2D · Camera: telas de menu, sem câmera

## First minute
Escolhe um de 8 rostos, um nome e um bairro sorteado; aperta "Começar a vida". Aparece o aviso "Bem-vindo ao Corre" com família, estudo e R$ 1.500 no bolso. Depois, o painel (bolso, conta, dívidas, saúde, humor, respeito, calor, polícia) e as abas. *(inferred (strong))*

**Start:** bairro sorteado, R$ 1.500 no bolso e sem dívida, como está no jogo, não como diz o COMECE-AQUI *(you said)*

## Challenge
Não tem pressão no primeiro minuto: o perigo chega quando o jogador entra no corre. A investigação sobe até 100 e vira operação com mandado; a dívida do agiota cresce todo mês; a saúde em 0 mata; a treta na rua pode matar; o cheque especial estourado suja o nome. *(inferred (strong))*

## Core loop
- Fazer o corre do mês (comprar, vender, encomendas, boca, trampo, estudo) → grana, respeito, calor e investigação
- Passar o tempo (⏳) → contas, juros, inflação, eventos, idade
- Lidar com as consequências (polícia, facções, família, banco) e decidir o próximo mês

## Goal & fail state
- Não tem vitória fixa: o fim mostra um título pelo patrimônio (de "Zé ninguém" a "Lenda de Pernambuco" / "Dono de Recife") e um recorde. *(inferred (strong))*
- A vida acaba por saúde, velhice, violência ou aposentadoria; aí "Nova vida" recomeça do zero. *(inferred (strong))*

## Features
- [x] Criação de personagem: rosto, nome, bairro sorteado, família e estudo aleatórios
- [x] Tempo passando mês a mês e ano a ano, com inflação, contas, idade e eventos
- [x] Mercado, estoque, encomendas pelo zap, bocas, aviões e equipe
- [x] Facções fictícias, guerras, território no mapa e Rádio da Quebrada
- [x] Banco (conta, poupança, CDB, empréstimos, score, cheque especial) e agiota
- [x] Polícia, investigação, ficha criminal e prisão jogável
- [x] Pessoas: família, namoro, filhos, contatos com rosto e vida própria
- [x] Trampo, carreira e estudos (EJA, técnico, faculdade, concursos)
- [x] Armas e combate por turnos; carros, casas e bens
- [x] Save no navegador (localStorage) e código de save
- [x] Personagens no desenhista novo (src/arte/desenho): estilo temporário aprovado pelo dono "por enquanto", com variedade de sexo, idade, pele, cabelo, roupa e acessórios
- [ ] Personagens com arte em imagem no nível das referências do dono (o jogo já aceita: falta gerar as imagens, ver design/arte/guia-personagens.md)

## Your systems
- bairros, perigo, polícia e mapa · in the slice
- mercado e pedidos no zap · in the slice
- facções, guerra e Rádio da Quebrada · in the slice
- armas e combate por turnos · in the slice
- banco e agiota · in the slice
- carros e casas · in the slice
- NPCs, namoro e família · in the slice
- empregos e educação · in the slice
- investigação, ficha e prisão · in the slice
- economia com inflação · in the slice
- passar o tempo · in the slice
- vida nos bairros: reputação por bairro (Estranho → Cria do bairro), moradores fixos com conversa por escolhas (sem IA), atividades, eventos de cada lugar (frevo em Olinda, tubarão em Boa Viagem, maracatu no Recife Antigo, feira em Casa Amarela, jogos na Ilha e no Arruda) e o Zeca em Nova Descoberta · `data/bairros_vida.json`, `src/game/bairros.ts`

## Keep
-

## Avoid
- Nome de facção real: as facções continuam fictícias
- Golpe ou furto que funcione como tutorial da vida real
- Sair do português brasileiro com a linguagem de rua de Recife

## Out of scope
- Precisar de internet pra jogar: tem que continuar offline e rodando no celular

## Build order
1. O jogo como chegou, tudo [x] (baseline/o-corre-recife)
2. Virar projeto Web de verdade (Vite + TypeScript, valores em arquivos de dados, testes) · feito: tag `grown/o-corre-recife`; o núcleo antigo em `src/main.ts` sai sistema por sistema
3. As mudanças grandes, uma de cada vez

---
**Who it's for / what they feel:** INTENT UNKNOWN
**Games you love / don't:** BitLife (você citou como estilo)

## INTENT UNKNOWN / não lido
- O script tem 6.430 linhas. Li por seções o início, o novo jogo, o tempo, o fim e os índices de cada sistema. O resto foi lido pelos títulos das seções, não linha a linha.
- O jogo foi sendo remendado: umas 40 funções estão definidas 2 a 4 vezes (vale a última) e umas 15 são "embrulhadas" depois por outra versão (`render`, `save`, `passYear`, `travel`...). Por que cada versão antiga ficou lá: INTENT UNKNOWN.
- Possível bug visto na captura: o aviso de boas-vindas disse "Vitor Lima" e o painel "Vitor Tavares" no mesmo jogo.
- Save na nuvem: usa `window.claude` (só existe dentro do chat do Claude). Fora dele, fica só o localStorage.
- 471 usos de `Math.random` e nenhuma semente, então o jogo não repete igual com a mesma entrada.
- Se é divertido e o que você ama nele: não dá pra ler do código.
