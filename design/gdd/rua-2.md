# Rua 2.0 — Facções Vivas e Cidade que Muda

## 1. Visão geral
As facções e a cidade andam sozinhas, com o jogador por perto ou não. Cada organização tem história, código, chefe com personalidade, indicadores, diplomacia e linha do tempo. Chefes envelhecem, são presos, morrem, somem ou são afastados, e cada queda abre uma crise de sucessão. Da crise pode sair um chefe novo, uma disputa, um racha, um comando provisório, uma facção enfraquecida ou o fim da organização. Os integrantes têm vida própria e decidem sozinhos. Os 26 bairros têm atributos que mudam com os anos, lojas que abrem e fecham, moradores que lembram do jogador e memória do que aconteceu. O jogador vive tudo isso por eventos de facção, de rua, de diplomacia, de sucessão e de reintegração.

## 2. Fantasia do jogador
Voltar à mesma esquina depois de dez anos e encontrar outra cidade: o chefe é outro, a padaria fechou, o vizinho mudou e quem te conhecia lembra do que tu fez.

## 3. Regras
- **Mundo das facções** (`src/game/faccoes2.ts`, `data/faccoes_mundo.json`): seis identidades fictícias (fundação, fundadores, chefes antigos, história, cultura, código, fala, reputação), dez perfis de chefe (carismático, autoritário, orgulhoso, impulsivo, desconfiado, ganancioso, tradicionalista, ambicioso, temperamental, conciliador). O perfil pesa na guerra, na diplomacia, na estabilidade e na união. Uma facção sem território por 18 meses, ou fraca e sem território, acaba. Organização nova surge sozinha ou por racha, com 4 vivas no mínimo e 9 no máximo. Dois chefes vivos nunca têm o mesmo vulgo.
- **Diplomacia**: aliança, amizade, neutra, desconfiança, rivalidade, hostilidade, conflito, trégua e acordo rompido. Guerra entre aliados, amigos ou em trégua não começa. A vontade de guerra do chefe decide se o ataque sai.
- **Jogador patrão**: o jogador é o chefe da facção no mundo (o destino do chefe é ele quem decide). Se largar o comando ou for preso, abre crise de sucessão. Com a facção sem chefe, o braço direito pode reivindicar o comando, e qualquer integrante pode apoiar um candidato. Quem apoiou o vencedor ganha moral; quem apoiou o perdedor perde.
- **Integrantes** (`src/game/integrantes.ts`, `data/integrantes.json`): confiança, amizade, respeito, medo e lealdade separados. A lealdade nunca aparece na tela; ela decide se uma desconfiança era verdade. Cada integrante tem grupo (leais, veteranos, ambiciosos, velhos amigos, arrependidos, críticos), vida pessoal (família, relacionamento, finanças, hobby, estudo, objetivo, arrependimento, sonho, medo) revelada aos poucos pela convivência, e decide sozinho: sair, mudar de lado, se entregar, ser preso, morrer em guerra, subir ou questionar o comando. Preso fica numa lista própria, aparece na cadeia se o jogador também tiver preso, e volta quando a pena acaba. Morto não volta. Ferimento e trauma vêm da guerra.
- **Promoção**: precisa de tempo no cargo, vaga no cargo de cima e avaliação. Sem vaga, outro integrante pode passar na frente. Cada cargo é uma fase narrativa (recém-chegado até patrão).
- **Cidade** (`src/game/bairros2.ts`, `data/bairros_mundo.json`): 26 bairros com custo de vida, infraestrutura, comércio, serviços, vida noturna, saneamento, confiança e tensão. Violência e troca de dono marcam o bairro. Os atributos voltam devagar ao normal. Há 20 acontecimentos coletivos, o calendário pernambucano (Carnaval, Semana Santa, São João, eleição e outros), quatro períodos do dia (só narrativos), lojas com dono e morador com ofício, jeito, idade e opinião sobre o jogador.
- **Reputações**: respeito de rua, confiança pessoal, reputação no bairro, notoriedade, credibilidade profissional, influência social e moral na facção. São separadas, e cada uma muda com um tipo de atitude.
- **Eventos** (`src/game/eventos-mundo.ts`, `data/eventos_*.json`): 60 de facção, 88 de rua, 15 de diplomacia, 10 de sucessão e 20 de reintegração, mais 20 histórias em cadeia que continuam meses depois e param se a pessoa morre, muda ou sai. Cada evento tem raridade, intervalo, requisitos e papéis ({p}, {m}, {f}, {f2}, {l}, {b}). As falas (`data/falas_rua.json` e os arquétipos) somam mais de 200.
- **Cadeia**: o mundo continua enquanto o jogador tá preso. O que acontece com a própria facção chega pela fila de notícias da Cadeia 2.0. Na saída, um resumo mostra chefes novos, facções que acabaram, lojas que fecharam e vizinhos que foram embora. Um integrante preso e um ex-chefe preso podem aparecer no pavilhão (é a mesma pessoa: sai da cadeia quando sai da pena).
- **Negócios legítimos**: lava-jato, salão, entregas, loja de roupas, oficina, padaria, conveniência, restaurante e produtora, além dos que já existiam.

## 4. Fórmulas
- Influência da facção busca min(100, 12 + 9×bairros + 0,25×estabilidade), andando 6% por mês.
- Notoriedade da facção busca min(100, 8 + 7×bairros + 25 em guerra), andando 8% por mês.
- Força no mapa (GANGS.pow) = clamp(15, 95, influência×0,55 + estabilidade×0,25 + bairros×2).
- Confiança e reputação no bairro voltam 2% por mês em direção a 50; a credibilidade volta 1,2% por mês em direção a 40 e ganha 0,4 por mês de trampo.
- Chance de um evento = base + Σ coeficiente × reputação, presa entre 5% e 95%. Quando o evento usa `verdade_p`, o resultado vem da lealdade escondida do integrante (35 ou mais é inocente), não da sorte.
- O ataque entre facções só acontece se a diplomacia permitir e se o sorteio for menor que 0,3 + a vontade de guerra do chefe.

## 5. Casos especiais
- Save antigo: o mundo é criado na hora a partir das facções, dos territórios e das facções extintas do save. A cidade ganha os 6 bairros novos sem repetir id. Quem já era membro recebe 24 meses de casa.
- Facção do jogador acaba: o jogador fica sem facção, e um evento único conta o fim.
- Bairro sem dono depois do fim de uma facção pode ser ocupado por outra (5% por mês).
- Facção nova recebe um bairro livre, um bairro da facção mãe (se for racha) ou um bairro da maior.

## 6. Dependências
Cadeia 2.0 (fila de notícias, convívio), guerra por quarteirão, mapa e territórios (`s.terr`), hierarquia (`CRANK`), jornal do mês (lê o rádio), empregos e empresas.

## 7. Ajustes
`data/faccoes_mundo.json` (chances de queda de chefe, desfechos de sucessão, limites de facções, nomes), `data/integrantes.json` (vagas, meses no cargo, autonomia), `data/bairros_mundo.json` (bairros, calendário, coletivos, lojas, reputações), `data/eventos_*.json` (pesos, intervalos, efeitos).

## 8. Critérios de aceitação
- 40 anos de simulação no navegador sem erro: de 4 a 9 facções vivas, chefes únicos, save abaixo de 1,5 MB e moradores até 320 (`tests/integration/rua2.spec.ts` e `tests/unit/faccoes2.test.ts`).
- Integrante preso aparece na cadeia uma vez só, e quem sai vê o resumo do que mudou.
- O jogador patrão é o chefe no mundo e, se larga o comando, abre crise.
- Pedir subida sem tempo no cargo não promove, e com tempo promove.
- Evidência: `production/qa/evidence/rua2-*.png`.
