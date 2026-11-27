# Guia de arte: personagens

O nível que o jogo quer, nas palavras do dono: "no mínimo no nível dessas imagens: a qualidade dos
personagens, o estilo do corpo, o formato do corpo, a qualidade do rosto". As duas imagens de
referência (rapaz de camisa xadrez vermelha com fone; rapaz de bandana e xadrez verde) são só
referência: não entram no jogo.

## Como entra no jogo

1. Você gera a imagem no seu gerador, com o texto-base abaixo + a descrição do personagem.
2. Manda aqui no chat dizendo quem é (ex.: "esse é o Biel").
3. Eu rodo `node tools/importar-arte.mjs <imagem> <id> --origem ai --ferramenta "<gerador>"`: tira o
   fundo verde, reduz para o tamanho do pixel do jogo (corpo com 210 pixels de altura, caixa
   96×224), limita a 48 cores e acha a cabeça para o retrato.
4. Confiro a prévia, publico na página de teste, e você aprova ou pede outra.

Quem não tem imagem continua no desenho por código. Nada quebra se faltar alguma.

## Regras técnicas (é isso que deixa a imagem importável)

- **Corpo inteiro**, da cabeça aos pés, **em pé**, de frente ou levemente de lado.
- **Braços junto do corpo** (mão no bolso, braço cruzado ou segurando algo pequeno). Braço aberto
  ou mão pro alto deixa o personagem largo demais para a caixa, e ele fica menor.
- **Fundo verde liso** (#00FF00), sem cenário, **sem sombra no chão**, sem texto, sem moldura.
- Nada encostando nas bordas da imagem; um pouco de verde em volta.
- Formato **vertical** (2:3 ou 1:2). Qualquer tamanho a partir de ~800 px de altura.
- **Sem armas, sem símbolo ou nome de facção real, sem gesto de facção, sem marca real** nas
  roupas. As facções do jogo são fictícias.

## Texto-base (use sempre o mesmo, para todos saírem no mesmo estilo)

> Pixel art detalhada no estilo de jogo de luta de arcade dos anos 90 (16-bit), alta qualidade.
> Personagem de corpo inteiro, em pé, da cabeça aos pés, braços junto ao corpo. Proporções
> realistas de adulto, rosto detalhado com expressão, sombreamento com luz vindo da esquerda,
> contorno escuro, dobras no tecido. Ambientação: periferia do Recife, Pernambuco, Brasil, dias de
> hoje. Fundo verde liso (#00FF00), sem cenário, sem sombra no chão, sem texto. Formato vertical.
> Personagem: **[descrição]**

Dica: gere todos na mesma conversa do gerador e, a partir do segundo, anexe uma imagem já aprovada
pedindo "no mesmo estilo desta".

## Lista, por prioridade

O `id` é o nome que vai no arquivo. Pele de 0 (bem clara) a 5 (negra retinta), a mesma escala
do jogo.

### Lote 1: o que mais aparece (6 imagens)

| id | Quem | Descrição para o gerador |
|---|---|---|
| `jogador_m_1` | Rosto de jogador | rapaz de 18 anos, pele morena (3), cabelo crespo curto, camiseta lisa larga, bermuda, chinelo ou tênis |
| `jogador_m_2` | Rosto de jogador | rapaz de 18 anos, pele negra (4), cabelo com tranças curtas, camisa de time genérica sem marca, calça jeans, tênis |
| `jogador_f_1` | Rosto de jogadora | moça de 18 anos, pele morena clara (2), cabelo cacheado preso, cropped, short jeans, tênis |
| `jogador_f_2` | Rosto de jogadora | moça de 18 anos, pele negra (5), tranças longas, camiseta larga, calça cargo, tênis |
| `biel` | Biel, o melhor amigo | rapaz de 19 anos, pele morena (3), boné aba reta, camiseta regata, bermuda tactel, sorriso de canto de boca |
| `barbosa` | Seu Barbosa, o agiota | homem de uns 60 anos, pele clara (1), barba grisalha cheia, sobrancelha grossa, cara fechada, camisa social aberta no peito, corrente de ouro grossa, barriga, relógio dourado |

Os rostos de jogador entram no banco com `--tipo banco --sexo m|f --idade jovem --pele N --jogador`.

### Lote 2: contatos e chefes (17 imagens)

| id | Quem | Descrição |
|---|---|---|
| `galego` | Galego, fornecedor da rua | rapaz de 25 anos, pele bem clara (0), cabelo loiro platinado curto, bermuda, chinelo, pochete |
| `paraguaio` | Paraguaio, atacadista | homem de 40 anos, pele clara (1), barba feita, óculos escuros, camisa florida, mochila |
| `sgt` | Sargento Lima, PM corrupto | homem de 45 anos, pele morena (3), barba por fazer, farda azul de policial militar genérica sem brasão real, quepe |
| `delegado` | Delegado Moura | homem de 60 anos, pele clara (1), cabelo grisalho penteado, óculos, terno escuro e gravata, distintivo genérico no cinto |
| `adv` | Dr. Henrique, advogado | homem de 35 anos, pele bem clara (0), terno cinza bem cortado, gravata, pasta de couro |
| `dalva` | Enfermeira Dalva | mulher de 60 anos, pele negra (4), cabelo grisalho preso, jaleco branco, estetoscópio, olhar acolhedor |
| `cabeca` | Cabeça, mecânico do desmanche | homem de 30 anos, pele morena clara (2), cabeça raspada, macacão sujo de graxa aberto até a cintura, chave de boca na mão |
| `nando` | Tio Nando, dono de bar | homem de 60 anos, pele morena (3), careca, bigode, barriga, regata branca, pano de prato no ombro |
| `pastor` | Pastor Cícero | homem de 65 anos, pele negra (4), cabelo grisalho baixo, camisa social, gravata, bíblia na mão |
| `marcos` | Marcos, repórter policial | homem de 35 anos, pele clara (1), óculos, colete de jornalista com crachá, caderninho |
| `playboy` | Thiago Playboy, rival | rapaz de 25 anos, pele bem clara (0), cabelo loiro com topete, óculos escuros, corrente de prata, camisa polo cara sem marca |
| `chefe_CM` | Jacaré, Comando Mangue | homem de 40 anos, pele negra (4), cicatriz no rosto, barba, corrente grossa, camisa verde |
| `chefe_BDM` | Tubarão, Bonde da Maré | homem de 40 anos, pele morena (3), óculos escuros, corrente, camisa azul de botão aberta |
| `chefe_TDM` | Caveira, Tropa do Morro | homem de 35 anos, pele morena clara (2), bandana vermelha, brinco, barba rala, regata vermelha |
| `chefe_FL` | Madame, Família Litoral | mulher de 45 anos, pele clara (1), cabelo preto liso longo, óculos escuros, brincos grandes, corrente, vestido roxo |
| `chefe_CA` | Gibão, Comando Agreste | homem de 50 anos, pele morena (3), gibão de couro de vaqueiro, chapéu de couro, corrente, barba |

### Lote 3: banco da família (12 imagens)

Pai, mãe, avós, tios e irmãos adultos são sorteados deste banco pelo sexo, idade e pele mais
próxima. Importar com `--tipo banco --sexo m|f --idade adulto|velho --pele N`.

| id | Descrição |
|---|---|
| `familia_m_adulto_1` | homem de 40 anos, pele clara (1), camisa de botão, calça social |
| `familia_m_adulto_3` | homem de 40 anos, pele morena (3), camiseta de trabalho, boné |
| `familia_m_adulto_4` | homem de 40 anos, pele negra (4), camisa polo, bermuda |
| `familia_f_adulto_1` | mulher de 40 anos, pele clara (1), blusa, calça jeans, bolsa |
| `familia_f_adulto_3` | mulher de 40 anos, pele morena (3), cabelo cacheado, vestido simples |
| `familia_f_adulto_4` | mulher de 40 anos, pele negra (4), cabelo preso em coque, uniforme de trabalho |
| `familia_m_velho_1` | homem de 70 anos, pele clara (1), cabelo branco, camisa de botão para dentro da calça |
| `familia_m_velho_3` | homem de 70 anos, pele morena (3), chapéu, bengala |
| `familia_m_velho_4` | homem de 70 anos, pele negra (4), careca, suspensório |
| `familia_f_velho_1` | mulher de 70 anos, pele clara (1), cabelo branco curto, óculos, cardigã |
| `familia_f_velho_3` | mulher de 70 anos, pele morena (3), vestido florido, avental |
| `familia_f_velho_4` | mulher de 70 anos, pele negra (4), lenço na cabeça, vestido |

## Ainda no desenho por código

Crianças (o desenho por código já faz elas crescerem), paqueras, colegas de trabalho e NPCs de
fundo. Uma imagem não envelhece: quem tem imagem fica com a mesma aparência a vida toda.
