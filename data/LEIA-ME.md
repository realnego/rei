# Dados do jogo

Os números e textos do jogo, fora do código. Editar um arquivo daqui muda o jogo no próximo
`npm run dev` ou `npm run build`; JSON quebrado quebra o build (`npx tsc --noEmit` avisa).

## Dois formatos

**Regras novas (snake_case, documentadas campo a campo):** os sistemas que já saíram do código
antigo para `src/game/` em TypeScript. Hoje: `economia_regras.json`.

**Tabelas herdadas (formato antigo):** as 173 tabelas que estavam dentro do `index.html` do
protótipo, copiadas sem mudar nada (cada uma confere igual, valor por valor, ao que era no código).
Cada tabela é uma chave de topo com o NOME EM MAIÚSCULAS que o código antigo usa
(`src/main.ts`: `const PRODUCTS=dados_mercado_produtos.PRODUCTS;`), e os campos têm os nomes
curtos de lá. Quando um sistema sair do código antigo, as tabelas dele ganham nomes em snake_case
e um tipo em TypeScript, e este arquivo é atualizado.

Campos curtos que se repetem nas tabelas herdadas:

| Campo | Quer dizer |
|---|---|
| `n` | nome que aparece na tela |
| `e` | emoji |
| `d`, `ds` | descrição |
| `c` | custo em reais de jan/2026 (o jogo corrige pela inflação com `P()`), ou cor em `#hex` nas tabelas de arte |
| `rep` | respeito mínimo para liberar |
| `sal` | salário por mês, em reais de jan/2026 |
| `min`, `max` | faixa de preço (mercado) |
| `r` | proteção do colete (0 a 1), ou papel/cargo nas pessoas |

## Arquivos

| Arquivo | O que tem |
|---|---|
| `economia_regras.json` | inflação ao mês, juros do banco por score, consignado e habitacional, faixas do INSS, custo de vida, títulos do fim da vida (lido por `src/game/economia.ts`) |
| `equipamentos.json` | roupas e acessórios (lido por `src/game/equipamento.ts`; **gerado** por `tools/gerar-catalogo-roupas.py`: edite o gerador e rode de novo, não o JSON): `slots` (lugar no corpo e `ancora`, o ponto do corpo no quadro, de 0 a 1), `marcas` (`estilo_extra` por peça; `oleo` = óleo fixo por peça **enquanto estiver vestida**: Ciclone 3, SemWay 2, as outras 0; `logo` = símbolo: redemoinho, folha 🍁, ☑️), `itens` (`preco` em reais de jan/2026, `estilo`, `oleo` = óleo fixo a mais da própria peça, como as correntes grossas; `visual` = o que muda no boneco, com `logo: {marca, cor}` na peça de marca e `espessura` fina/media/grossa/pesada na corrente; `icone` = forma e cores do ícone), `inicial` (o que se ganha ao começar), `estilo_respeito_divisor` (respeito ganho × 1 + estilo ÷ isso), `estilo_role_divisor` (interesse a mais no rolê = estilo ÷ isso). `escama_estilo_min` e `escama_oleo_min`: com estilo e óleo da roupa nesses mínimos, o jogador anda **na escama** (chique e no óleo): selo no card, aviso ao vestir e os NPCs sabem. O óleo da roupa soma no óleo do jogador ao vestir, sai ao tirar, e o óleo não cai abaixo dele com os meses; na cadeia, zero |
| `bairros_vida.json` | vida nos bairros (lido por `src/game/bairros.ts`): `reputacao` (`niveis` com o `min` de 0 a 100, `desconto` e as portas que abrem: `convite_festa`, `indicacao_emprego`, `apresenta_gente`; `historia_niveis` = a partir de que nível cada parte da história do morador sai; quanto rende conversar e ajudar; `atividades_por_mes`; esquecimento de quem some; chances por mês de evento, convite, indicação e gente nova; `peso_mes_forte` = peso dos eventos na época deles, como o frevo em jan/fev), `tipos` (efeito de cada tipo de atividade: `feliz`, `saude`, `rep`, e as chances de vitória no jogo, peixe e lesão na pelada), `bairros` (as atividades de cada bairro, pelo nome do bairro; `preco` em reais de jan/2026), `atividades_gerais` (pra bairro sem atividade própria), `moradores` (nome, papel, bairro, rosto, jeito, uma saudação por nível, três partes de história, papo, um serviço e uma ajuda), `eventos` (do bairro, com `meses` em que pode acontecer, de 0 = jan a 11 = dez, e escolhas com efeito, `risco` e `aposta`), `zeca` (chance por mês em Nova Descoberta e as missões, cada uma só uma vez), `convites` e `indicacoes` (que vaga cada bairro indica, pelo id da carreira) |
| `armas_mercado.json` | quem vende cada arma (lido por `src/game/arsenal.ts`): `niveis` (1 ferragem, 2 Galego, 3 Paraguaio, 4 arsenal de facção ou bonde, 5 fuzil; o que cada um exige: `respeito`, `contato` e `relacao`, `faccao_cargo` = índice da hierarquia de facção, `bonde_nivel` = 1 Bonde, 2 Tropa, 3 Comando; `estoque` = quantas armas o contato tem por mês), `armas` e `coletes` (nível e preço de mercado, em reais de jan/2026, por nome), `granada`, `oleo_por_nivel` e `investigacao_por_nivel` (o que sobe ao comprar: × (nível − 1)) |
| `arte_visual.json` | pesos de cabelo, roupa e calçado por sexo e idade, e as paletas de cor do desenhista de pessoas (lido por `src/arte/desenho/aparencia.ts`) |
| `arte_personagens.json` | imagens prontas de personagens (vazio por enquanto; `tools/importar-arte.mjs` registra) |
| `girias.json` | glossário das gírias do Recife que os NPCs do Claude recebem (`null` = ainda sem significado, fica de fora) e as frases em rodízio: `sem_grana`, `na_escama` (ao entrar na escama), reações (lido por `src/game/girias.ts`) |
| `cidade_mapa.json` | meses, bairros (`PLACES`: `n` nome, `dg` perigo, `pol` polícia, `pm` multiplicador de preço, `party` tem festa, `g` facção dona no início, `x`/`y` no mapa), ligações do mapa, pontos de referência, meios de transporte e viagens, desenho do mapa pixelado |
| `mercado_produtos.json` | produtos e preços, clientes, mensagens do zap, mochilas, produto de cada facção, marketing e faixas de preço |
| `negocios_bocas.json` | níveis e melhorias da boca, papéis e traços da equipe, laboratório e funcionários, empresas e lavagem, contador, ações de venda e contenção, rivais |
| `faccoes_hierarquia.json` | facções fictícias (`GANGS`), patentes, bondes parceiros, propostas, perguntas de entrada, negócios, hierarquia do fornecedor, organograma, parceiros |
| `armas_combate.json` | armas (`WEAP`), coletes, melhorias do bonde, munição, tipos de inimigo e intenções no combate por turnos |
| `bens_investimentos.json` | carros, casas, luxo, bens e status, ações da bolsa, startups, perfis de investimento |
| `pessoas_nomes.json` | nomes e sobrenomes, apelidos, contatos fixos (`CDEFS`), traços, profissões, filhos, estilos de mensagem, presentes e passeios, rolês |
| `pessoas_mente_fala.json` | personalidade (Big Five, apego, conflito, vícios, medos, gatilhos), vozes e frases, reações faladas, pensamentos |
| `trampo_estudos.json` | chefes e colegas, vantagens de profissão, cursos livres, técnicos e faculdades, modos de estudar |
| `policia_cadeia.json` | presídios, tipos de crime e penas, causas de morte |
| `ui_abas.json` | sub-abas da Rua |
| `arte_pixel.json` | cores e partes dos rostos e corpos em pixel art (pele, cabelo, olhos, nariz, boca, roupas) e ícones |

Fica no código por enquanto: `LCAT` (não cabe igual em JSON), e as tabelas que têm funções dentro
(eventos, missões, carreiras, concursos...): elas mudam junto com o sistema delas.
