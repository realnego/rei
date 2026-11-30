# Cadeia 2.0 — Sistema Carcerário

## 1. Visão geral
A cadeia é um simulador de vida dentro do jogo. O preso vive numa unidade prisional com características próprias, divide uma cela superlotada com presos que têm vida própria, lida com agentes de personalidades diferentes, recebe (ou não) visitas e só sabe da rua por visita, carta, advogado ou rádio. Ele constrói posição e fama pelos próprios atos, a cabeça sente o tempo, e quando sai a rua estranha ele.

## 2. Fantasia do jogador
Passar dez anos preso e sentir que viveu: amizades, rixas, perdas, histórias que duram anos, gente que sai e reaparece na rua, e o peso de cada mês.

## 3. Regras
- **Unidades** (`data/cadeia2.json → unidades`): seis unidades fictícias. Capacidade e população dão a superlotação, que pesa no estresse, na lotação da cela e nos preços. Infraestrutura muda o preço da cantina. Comida ruim exige rancho extra, senão o preso passa fome. Trabalho e estudo são a chance de ter vaga no mês. Distância diminui as visitas. Influência das facções é a chance do colega de cela ser da mesma facção. Semiaberto vai pra colônia. Transferência troca a cela e os agentes, e as histórias com quem ficou acabam.
- **Hierarquia**: a consideração é respeito, mais tempo de casa, mais atos de solidariedade, palavra e desenrolo, menos palavra quebrada e caguetagem. As posições são Novato, Conhecido, Respeitado, Referência e Frente da facção. Frente exige facção, ser Referência, relação 60+ com a facção, 12 meses de casa e o convite. A posição dá desconto na cantina, faz as relações melhorarem todo mês e libera eventos (mediar, organizar, disciplina).
- **Fama** (`reputacao.tags`): Palavra firme, Solidário, Encrenqueiro, Desenrolado, Interesseiro, Reservado, Língua solta, Confiável e Arrogante. Nasce da contagem de atos, ninguém escolhe. Mexe na relação dos presos, na chance de rixa e nos favores.
- **Cabeça** (`psico`): mente, esperança, saudade, solidão, estresse e adaptação. Visita, carta, chapas, atividades, notícias, superlotação, rixas e PAD mexem nela. Estresse alto dá insônia, mente baixa tira disposição (2 turnos no mês) e piora os testes, e a mente no fundo leva a crise. A adaptação alta faz a rua estranhar o preso depois.
- **Economia**: kit de higiene, rancho, chinelo, roupa, livro, baralho, material e artesanato. Cada mês consome 1 kit de higiene e 1 rancho (este só quando a comida da unidade é ruim). O preço varia com a unidade, a escassez, o mês e a posição. A visita traz jumbo, o artesanato vira peça e a família vende. Os presos têm riqueza própria; quem não tem nada pede emprestado e paga, ou não, no prazo.
- **Coletivos**: falta de água, falta de energia, surto de doença, visitas suspensas, mudança na direção, reforma, superlotação crescente, inspeção judicial, oficinas paradas, comida melhor, novas vagas, São João e Natal. Cada um dura meses e muda os sistemas de verdade: preço, saúde, estresse, visitas, vagas, lotação, troca de agentes e revisão de pena.
- **Presos vivos**: cada um tem objetivo, medo, esperança, dinheiro, rotina, memória e relações com os outros presos. Adoecem, recebem visita, progridem e saem sozinhos. O jogador descobre o crime e a pena na primeira conversa, o jeito na segunda, o objetivo na terceira e o medo na quarta.
- **Agentes**: idade, histórico, humor do dia, fama entre os presos e postura (correto, molha a mão, ganancioso, carrasco, tranquilo). Podem ser transferidos, afastados ou substituídos.
- **Eventos** (`data/cadeia_eventos.json`): 64 que saem sozinhos e 6 que são continuação. Cada um tem raridade, intervalo, requisitos, consequência na hora e no futuro, e o resultado pode depender do jeito ou da relação do preso.
- **Histórias** (`data/cadeia_historias.json`): 16 histórias em capítulos, salvas no save. Fecham sozinhas se o personagem some, pra não ter contradição. As que terminam em amizade ou inimizade podem virar reencontro na rua.
- **Notícias da rua**: o que acontece lá fora enquanto o jogador tá preso vai pra uma fila e só chega por visita, carta, advogado ou rádio.
- **Jurídico**: a falta grave abre PAD e o juiz decide se o preso perde de 0 a 1/3 da remição (art. 127 da LEP), se a data-base da progressão recomeça (Súmula 534 do STJ, que não vale pro livramento pela Súmula 441) e se o semiaberto regride. A progressão e o livramento contam sobre a pena total, não sobre o limite de 40 anos (Súmula 715 do STF). A remição é de 1 dia por 3 trabalhados, 1 por 12 horas de estudo e 4 por livro com resenha aprovada (até 12 livros por ano), e o ENCCEJA vale 133 dias. A progressão exige exame criminológico (Lei 14.843/24).
- **Saída**: quem ficou muito tempo ou se adaptou estranha a rua por meses (Pix, ônibus, bairro mudado). Curso e estudo ajudam no emprego. Ao sair, o jogador escolhe o caminho: trabalho, família, largar o crime ou voltar pro corre. As promessas feitas lá dentro são cobradas, e os ex-presos reaparecem.

## 4. Fórmulas
- Consideração = respeito×1 + meses×0,8 + solidariedade×3 + palavra×4 + desenrolo×5 + briga×1 − quebra×5 − língua×8.
- Chance de visita = 0,55 × (relação/100) × (1 − (distância−1)×0,14) × (0,7 se a família é pobre) + 0,15 se é a parceira + bônus de coletivo (de 0 a 0,95).
- A mente se aproxima de 95 − 0,45×estresse − 0,25×solidão − 0,15×saudade + 0,25×esperança, andando 30% do caminho por mês.
- Preço = base × (1 + (3 − infraestrutura)×0,08 + superlotação acima de 1,5×0,06) × escassez × (1 ± 15%) × (1 − desconto da posição).

## 5. Casos especiais
Save antigo sem unidade é migrado pelo nome do presídio velho. Uma história cujo preso saiu, morreu ou foi transferido fecha sozinha. Evento agendado com preso que sumiu não acontece. Evento único não se repete. No "Cumprir o resto", o PAD é decidido sozinho com a Defensoria e o preso malha e come quando a saúde cai.

## 6. Dependências
Código penal e sentença (`src/game/penal.ts`), rotina da cadeia (`src/game/cadeia.ts`), presos e agentes (`src/game/presos.ts`), família e parceira, investigação, jornal e o mês do jogo (`src/main.ts`).

## 7. O que dá pra ajustar
Tudo fica em `data/cadeia2.json`, `cadeia_eventos.json`, `cadeia_historias.json`, `cadeia_falas.json` e `cadeia_rotina.json`: pesos, limites, chances, preços, durações, raridades e intervalos.

## 8. Critérios de aceitação
Testes em `tests/unit/cadeia2.test.ts`, `cadeia.test.ts` e `presos.test.ts`, e no navegador em `tests/integration/cadeia.spec.ts`: save antigo migra, as cinco abas abrem, os meses passam sem erro e há pelo menos 60 eventos, 15 histórias, 100 falas de presos e 50 de agentes.
