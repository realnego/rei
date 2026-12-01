# Gerações 2.0 — Sistema Social, Família, Personalidade e Gerações

## 1. Visão geral
Toda pessoa importante do jogo vive num registro único (`src/game/gente.ts`), com id persistente, personalidade própria que muda com a vida, memórias por categoria e laços com as outras pessoas, não só com o jogador. A família, os amigos, os ex e os filhos seguem a vida sozinhos (`src/game/vidas.ts`): estudam, trabalham, namoram, casam, têm filhos, se mudam, são presos e morrem. Quando o protagonista morre ou passa o bastão, o jogador continua com um descendente adulto, no mesmo ano e na mesma cidade, com herança dividida pela lei (`src/game/geracoes.ts`).

## 2. Fantasia do jogador
Começar aos 18 anos no Recife, construir uma família, errar, envelhecer e ver os netos assumirem a história. Daqui a cem anos, alguém do bairro ainda lembra do teu nome.

## 3. Regras
- **Registro único**: um id por pessoa, nunca o nome. Saves antigos migram família, parceiro, filhos, ex, amigos, amante e paqueras pra árvore. O pai que tinha sumido vira uma pessoa com situação "sumido", que pode voltar.
- **Personalidade unificada**:
  - Big Five, inteligência emocional, maturidade, empatia, impulsividade, orgulho, ambição e paciência.
  - Apego, conflito, comunicação, humor e linguagem do amor.
  - Valores, inseguranças, medos, sonhos, traumas, limites, preferências, hábitos e crenças.
  - Os tipos antigos (parceiro, filho, colega, integrante, traço de família) viram arquétipos que só empurram os números.
- **Evolução**: casamento, separação, filhos, luto, prisão, desemprego, sucesso, aperto, traição, amizade, terapia, mudança e idade mudam a personalidade aos poucos, e nem sempre.
- **Memórias** em dez categorias, com intensidade, data, quem estava junto e importância. A importância cai pela meia-vida de cada categoria: a cotidiana dura meses, a promessa e a traumática duram décadas. As fracas viram contagem no resumo, e cada pessoa guarda no máximo 24.
- **Laços** entre quaisquer duas pessoas: amizade, confiança, intimidade, ressentimento, respeito e afinidade. A rede tem 12 tipos de acontecimento entre NPCs sem IA: melhores amigos, rompimento, pazes, sogra que implica, ex com teu amigo e outros.
- **Vida dos NPCs**: quem é família até o 3º grau, descendente, amigo ou ex é simulado em detalhe; o resto só envelhece e morre. Morto antigo fora da linhagem é apagado. A linhagem dos protagonistas fica pra sempre.
- **Conversa offline**: 16 assuntos e 11 jeitos de falar. A resposta depende do interesse, do encaixe com a personalidade, do humor, da amizade, da mágoa e das lembranças em comum. Repetir rende cada vez menos, e são 4 conversas por pessoa por mês.
- **Romance** com dez dimensões e onze fases. Cada pessoa tem necessidades próprias. Presente não apaga ofensa grave: traição, agressão, mentira, ausência, prisão e crime escondido deixam um piso de mágoa que cai com os anos. Há 12 eventos de convivência pra casal que mora junto.
- **Divórcio**: metade do que o casal juntou no tempo da união fica com quem foi casado ou viveu junto.
- **Repetição**: as ações de família, amigos e filhos rendem menos quando repetidas, até não render nada.
- **Árvore**: subaba 🌳 Árvore na aba Vida, de bisavós a bisnetos, com quem já morreu, perfis, crônica por geração, legado, biografias e o botão de passar o bastão. O perfil mostra só o que o protagonista sabe.
- **Fim da vida**: o óbito mostra idade, causa, tempo jogado, profissões, patrimônio, dinheiro, relacionamento, amigos, filhos, netos, tempo preso, conquistas, erros, momentos e legado. Depois vêm os descendentes adultos com idade, profissão, estudo, patrimônio, residência, relacionamento, filhos, saúde, situação judicial e objetivo. Se não houver descendente adulto, aparecem irmãos, sobrinhos ou primos. Nunca um menor.
- **Troca de protagonista**:
  - O mundo fica: ano, cidade, facções, notícias e árvore. A vida pessoal é remontada a partir da árvore. O que era do corre não passa.
  - Passar o bastão em vida exige 55 anos, um descendente adulto e 10 anos desde a última troca. O antigo protagonista continua vivo com o patrimônio, as dívidas e os processos dele.
- **Herança**:
  - Ordem de quem herda, meação, quinhão do cônjuge, representação, colaterais e herança vacante.
  - Dívida não passa do valor herdado, e o que veio do crime fica de fora.
  - Decisões sobre a casa da família e o negócio da família, com um acordo entre irmãos pago aos poucos.
  - Um objeto de valor sentimental fica com quem herda.
  - Quando morre um parente com patrimônio, a parte do jogador chega pelo inventário.
- **Legado**: a reputação do sobrenome sai da média dos protagonistas anteriores. Pesa na primeira impressão do bairro e some com o tempo. Há eventos de quem conheceu os antepassados.
- **Menores**: só aparecem em família, escola, lazer e proteção. O recrutamento de adolescente pro crime foi tirado.

## 4. Fórmulas
- Mortalidade anual = 0,0007 × e^(0,085 × (idade − 30)), dobrada com saúde abaixo de 35, no máximo 45%.
- Afinidade = 50 + 10 por valor em comum + 6 por gosto em comum + 6 se o humor é igual − 0,15×|ΔA| − 0,1×|ΔE| − 0,1×|ΔO|.
- Rendimento da repetição na janela de 6 meses: 1 / 0,7 / 0,45 / 0,25 / 0,1 / 0.
- Conversa = interesse×0,9 + encaixe×0,8 + (humor−50)/120 + (amizade−40)/200 − mágoa/90 + sorte. Acima de 0,45 cai bem; abaixo de 0,05 cai mal.
- Amor = satisfação×0,3 + intimidade emocional×0,2 + atração×0,15 + admiração×0,15 + companheirismo×0,1 + compatibilidade×0,1 − mágoa×0,45.
- Herança: líquido = bens lícitos − dívidas (mínimo 0). Meação = bens comuns/2. O cônjuge concorre só nos particulares, com parte igual à dos filhos e no mínimo 1/4 se for ascendente dos herdeiros. ITCMD simplificado: 4% acima de R$ 80 mil por quinhão.

## 5. Casos especiais
- Ninguém pode assumir: dá pra encerrar e começar uma família nova.
- O herdeiro tá preso: assume dentro da cadeia, com o tempo que falta.
- O parceiro morre: viuvez, com evento de luto e casa vazia.
- Save antigo sem registro: migra na hora, e cada pessoa ganha um id só.

## 6. Dependências
Cadeia 2.0 (o mundo segue enquanto o jogador tá preso, e as notícias chegam pela fila da cadeia), Rua 2.0 (reputações, facções, motor de eventos), família, namoro e filhos que já existiam, empregos, banco e empresas.

## 7. Ajustes
`data/gente.json`, `data/vidas.json`, `data/heranca.json`, `data/conversas.json`, `data/romance.json`, `data/eventos_familia.json` e `data/eventos_afeto.json`.

## 8. Critérios de aceitação
- Simulação pura de 10, 50, 100 e 200 anos sem ressuscitar ninguém, com filhos sempre mais novos que os pais, sem duplicar morte, com menos de 500 pessoas e save abaixo de 1,5 MB (`tests/unit/gente.test.ts`).
- 100 anos no navegador com três gerações, o ano preservado em cada troca, uns 380 KB de save e nenhum erro.
- Herdeiro assume no mesmo mês, com as facções intactas, o antepassado falecido na árvore e com biografia (`tests/integration/geracoes.spec.ts`).
- Evento com menor só em família ou filhos, sem tema de crime (`tests/unit/eventos-mundo.test.ts`).
- Evidência: `production/qa/evidence/geracoes-*.png`.
