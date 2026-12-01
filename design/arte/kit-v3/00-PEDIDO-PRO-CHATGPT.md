# Pedido pro ChatGPT — nova estética dos personagens de "O Corre: Recife"

Anexe junto deste texto:
- **todas as imagens da pasta `1-como-esta-hoje`** (17 folhas, uma por parte);
- as 4 da pasta `2-no-jogo` (onde e em que tamanho os personagens aparecem);
- da pasta `3-gabarito`: `corpo_masc_adulto.png`, `corpo_fem_adulto.png`, `gabarito_masc_adulto.png` e `exemplo_camada_camiseta.png`.

Se não der pra anexar tudo de uma vez, mande em 2 ou 3 mensagens e escreva "espera, ainda tem imagem" até a última.

---

## TEXTO PRA COLAR

Oi! Sou o dono de um jogo de celular em pixel art chamado **O Corre: Recife**. É um simulador de vida na periferia do Recife, em Pernambuco, nos dias de hoje. Você começa aos 18 anos, trabalha, estuda, namora, tem filhos e envelhece. Seus filhos e netos podem continuar a história por gerações.

Os personagens aparecem no jogo em três tamanhos:
- **retrato pequeno** de 40 a 56 px, no HUD, nas listas e na árvore da família;
- **corpo inteiro** com cerca de 100 a 200 px de altura, em cena (casa, trabalho, conversa);
- **ficha da pessoa**, no tamanho médio.

Hoje cada pessoa é desenhada por código, em camadas (corpo → calça → calçado → camisa → jaqueta → corrente → cabeça → olhos → sobrancelha → nariz → boca → barba → cabelo → chapéu → óculos), numa caixa de 96×224 pixels. O jogo pinta a pele (6 tons), o cabelo (8 cores) e a roupa por código. Também é por código que ele envelhece a pessoa (grisalho aos poucos depois dos 40, rugas aos 45, 55 e 60), faz o filho parecido com os pais e muda a expressão (11 expressões).

As imagens anexadas mostram **cada parte como está hoje**:
1. Elenco
2. Corpos por sexo e idade
3. Tons de pele
4–5. Cabelos masculino e feminino
6. Cores de cabelo
7. Barba e acessórios do rosto
8–9. As 11 expressões
10. Envelhecimento
11. Parte de cima
12. Jaquetas
13. Parte de baixo
14. Calçados
15. Chapéus
16. Estampas
17. Acessórios de corpo

Também mandei prints do jogo e o **gabarito**: o corpo base em 1024×1536, que é o molde onde toda peça nova tem que encaixar.

**O que eu quero:** deixar os personagens mais bonitos, mais expressivos e com mais cara de Recife, sem perder o que já é a identidade do jogo:
- pixel art HD com contorno escuro;
- interface preta e amarela;
- roupa em camadas trocáveis;
- gente diversa, de todas as idades e tons de pele.

Quero que você faça isso em 4 partes, **uma de cada vez**. No fim de cada parte, espere eu escrever "continua".

### PARTE A — Diagnóstico e ideias (só texto)
Olhando cada folha, me diga:
1. O que está bom e deve ficar.
2. O que está fraco em cada parte: corpo, proporção, cabeça, rosto, olhos, boca, cabelo, barba, expressões, envelhecimento, crianças, idosos, cada tipo de roupa, calçados, chapéus e acessórios.
3. Pelo menos 15 ideias concretas de melhoria. Exemplos do tipo de coisa que quero:
   - expressões que dão pra ler num retrato de 40 px;
   - mais tipos de corpo;
   - cabelos que faltam;
   - roupas e uniformes típicos do Recife;
   - como mostrar a idade sem perder quem a pessoa é;
   - como fazer o filho parecer com os pais.
4. Uma proposta de **guia de estilo**:
   - proporção (quantas cabeças de altura);
   - espessura do contorno;
   - quantos tons por material;
   - de que lado vem a luz;
   - paleta base;
   - como desenhar olhos e boca pra continuarem legíveis em tamanho pequeno.

### PARTE B — Imagens de conceito (pra eu aprovar o estilo)
Faça 4 imagens, **cada uma com 4 personagens lado a lado** de corpo inteiro, de frente, em pé, braços junto ao corpo, no estilo novo que você propôs, com fundo verde liso **#00FF00**:
- **B1**: rapaz de 18 anos (pele 3, cabelo crespo curto, camiseta larga, bermuda, tênis), moça de 18 anos (pele 2, cabelo cacheado preso, cropped, short jeans, tênis), rapaz de 19 anos (pele 4, tranças nagô, regata, bermuda tactel, chinelo) e moça de 19 anos (pele 5, tranças longas, moletom, calça cargo).
- **B2**: a mesma pessoa (homem de pele 3) aos 18, 35, 55 e 75 anos, reconhecível nas quatro.
- **B3**: pai (pele 1), mãe (pele 4) e dois filhos de 8 e 12 anos que pareçam com os dois.
- **B4**: um rosto grande (busto) com 6 expressões: neutro, feliz, triste, irritado, surpreso e envergonhado.

Regras das imagens: **sem arma**, sem marca real, sem símbolo ou gesto de facção (as facções do jogo são inventadas), sem texto, sem cenário e sem sombra no chão.

### PARTE C — Kit de peças (pro jogo usar de verdade)
Depois que eu aprovar o estilo, desenhe as peças **uma por imagem**, seguindo estas regras técnicas (sem elas a peça não encaixa):
- Tela de **1024×1536**, igual à do `corpo_masc_adulto.png` / `corpo_fem_adulto.png`.
- Peça desenhada **exatamente no lugar onde ela fica no corpo do gabarito**: topo da cabeça em y≈118, olhos em y≈226, ombros em y≈373, cintura em y≈638, chão em y≈1440, centro em x=512. Use o `exemplo_camada_camiseta.png` como modelo de como uma peça sozinha deve vir.
- Mesma pose do gabarito, de frente. A roupa tem que vir **vestida**: manga em volta do braço, gola em volta do pescoço, barra cobrindo o cós, caimento e dobras. Não pode vir estendida como foto de loja.
- Calçados vêm **em par, de frente**, nunca de perfil.
- **Fundo transparente de verdade**: PNG com alpha 0 fora da peça e alpha 255 dentro. Se não der, fundo verde liso #00FF00. Sem sombra no chão, sem linha, ponto, número ou texto.
- Pixel art limpa: contorno escuro, sombreamento chapado, no máximo uns 40 tons por peça, sem degradê borrado.
- **Pele, cabelo e barba em tons de cinza**, porque o jogo pinta a cor. Roupa pode vir colorida, mas lisa (sem estampa) quando for peça básica.
- Cabelo longo vem em 2 imagens: a parte da frente e a parte de trás, que fica atrás do corpo.

Lista, em lotes. Faça o **Lote 1** e espere eu testar antes dos outros. O nome da peça é o que vai no arquivo.

**Lote 1 — teste (12 peças, masculino):**
- `corpo_masc_adulto_v2`: o corpo limpo de cueca, na pose do gabarito.
- `cabeca_masc_sem_feicoes`
- `olhos_masc_1`, `sobrancelha_masc_1`, `nariz_1`, `boca_1`
- `cabelo_crespo_curto`
- `barba_cheia`
- `camiseta_larga`
- `bermuda_tactel`
- `tenis_cano_baixo`
- `bone_aba_reta`

**Lote 2 — corpos e cabeças:**
- Corpos: `corpo_fem_adulto_v2`, `corpo_masc_forte`, `corpo_masc_gordo`, `corpo_fem_curvilineo`, `corpo_fem_gorda`, `corpo_crianca_m`, `corpo_crianca_f`, `corpo_adolescente_m`, `corpo_adolescente_f`, `corpo_idoso_m`, `corpo_idoso_f`.
- Cabeças sem feições, uma por corpo.

**Lote 3 — rosto:**
- `olhos_` (6 formatos), `sobrancelha_` (6), `nariz_` (4), `boca_` (4).
- `barba_` (rala, cavanhaque, cheia, bigode, por_fazer).
- `rugas_1`, `rugas_2`, `rugas_3`.
- **11 expressões** (`expr_neutro`, `feliz`, `sorridente`, `triste`, `irritado`, `surpreso`, `preocupado`, `cansado`, `envergonhado`, `desconfiado`, `emocionado`): cada uma é o conjunto olhos + sobrancelha + boca no lugar do rosto, uma vez no masculino e outra no feminino.

**Lote 4 — cabelos** (cada um nos dois sexos quando fizer sentido): `raspado`, `crespo_curto`, `black_power`, `cacheado`, `dread`, `trancas_nago`, `box_braids_longas`, `twists`, `liso_curto`, `liso_longo`, `ondulado_medio`, `moicano`, `low_fade_com_risco`, `coque_alto`, `rabo_de_cavalo`, `franja`, `chanel`, `careca_parcial_idoso`.

**Lote 5 — roupas:**
- Parte de cima: `camiseta_larga`, `oversized`, `regata`, `cropped`, `camisa_de_time_generica`, `camisa_de_botao`, `camisa_florida`, `moletom_capuz`, `corta_vento`, `puffer`, `jaqueta_college`.
- Parte de baixo: `calca_jeans_larga`, `calca_cargo`, `calca_moletom_faixa`, `bermuda_jeans`, `bermuda_tactel`, `short`, `saia`, `vestido`.
- Calçados: `tenis_cano_baixo`, `tenis_cano_alto`, `chinelo`, `sandalia`, `sapato_social`.
- Chapéus e cabeça: `bone_aba_reta`, `bone_aba_curva`, `bucket`, `touca`, `bandana`.
- Acessórios: `oculos_grau`, `oculos_escuro`, `corrente_fina`, `corrente_grossa`, `relogio`, `brinco_argola`, `bolsa_transversal`, `pochete`.

**Lote 6 — uniformes de trabalho:**
- `entregador`, `frentista`, `enfermagem`, `jaleco_medico`, `garcom`, `seguranca`, `gari`, `professor`, `pedreiro_com_capacete`, `caixa_de_mercado`, `policial_generico_sem_brasao_real`, `uniforme_da_cadeia`.

### PARTE D — Lista do que você entregou
No fim de cada lote, me dê uma tabela com: nome do arquivo, tipo de peça, camada (fundo, corpo, roupa_baixo, calcado, roupa_cima, jaqueta, cabeca, rosto, cabelo, chapeu, acessorio), qual corpo serve (masc, fem, os dois, criança, idoso) e uma observação. Se puder, me mande as imagens de cada lote num **.zip**.

Obrigado! Pode começar pela **Parte A**.
