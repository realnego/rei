# Roupas que estão faltando — por gênero

Hoje o motor novo tem 75 peças, mas quase todas têm corte unissex (camiseta, moletom, bermuda, calça,
tênis, boné). Só 2 são femininas (cropped e blusa canelada). Não tem saia, vestido, sandália, sapato social,
óculos, brinco, bolsa nem uniforme de trabalho. Esta lista é o que mais falta, em ordem de prioridade dentro
de cada grupo.

**Formato:** `id` · tingível (T) ou cor fixa (F) · lugar (slot) · `equivale` quando houver.
Feminino = molde `fem_padrao`. Masculino = molde `masc_padrao`. Unissex = um arquivo pra cada molde.

## Feminino (molde `fem_padrao`)

**Vestidos e saias** (slot `roupa_cima` com `substitui: ["roupa_baixo"]` quando for peça inteira)

1. `vestido_alca_curto` · T · vestido de alcinha até o meio da coxa
2. `vestido_midi_estampado` · F · estampa de chita/floral nordestina, até a canela
3. `vestido_tubinho` · T · social, até o joelho, manguinha
4. `vestido_longo_alca` · T · até o tornozelo
5. `saia_jeans_curta` · F · slot `roupa_baixo`
6. `saia_midi_plissada` · T · slot `roupa_baixo`
7. `short_saia` · T · slot `roupa_baixo`

**Partes de cima**

8. `blusa_alca_fina` · T · regata feminina de alcinha (equivale `topo:regata`)
9. `blusa_ciganinha` · T · ombro a ombro
10. `top_esportivo` · T · academia
11. `camisa_social_feminina` · T · de botão, acinturada (equivale `topo:camisa`)
12. `body_manga_longa` · T
13. `cardiga_aberto` · T · slot `jaqueta`
14. `kimono_estampado` · F · slot `jaqueta`

**Partes de baixo**

15. `legging` · T · (equivale `baixo:calca`)
16. `calca_pantalona` · T · cintura alta, perna larga
17. `macacao_jeans` · F · peça inteira (equivale `baixo:jardineira`)
18. `short_cintura_alta` · T

**Praia** (adulta, sem sensualizar a pose)

19. `maio_liso` · T
20. `saida_de_praia` · F · slot `jaqueta`

**Calçados** (slot `calcado`)

21. `rasteirinha` · T (equivale `calcado:chinelo`)
22. `sandalia_salto_bloco` · T
23. `sapatilha` · T
24. `tamanco_plataforma` · F
25. `tenis_plataforma` · T (equivale `calcado:tenis`)

**Acessórios** (por âncora)

26. `brinco_argola_ouro` · F · slot `brinco` · material ouro
27. `brinco_pequeno_prata` · F · slot `brinco` · material prata
28. `bolsa_transversal` · T · slot `bolsa` (camada `cinto_bolsa`)
29. `bolsa_de_mao` · T · slot `bolsa`
30. `faixa_cabelo` · T · slot `chapeu` (não corta cabelo)
31. `oculos_gatinho` · F · slot `oculos` (equivale `oculos:escuro`)

## Masculino (molde `masc_padrao`)

**Partes de cima**

1. `regata_canelada` · T · regata "machão" (equivale `topo:regata`)
2. `camisa_botao_manga_curta` · T · lisa (equivale `topo:camisa`)
3. `camiseta_gola_v` · T (equivale `topo:camiseta`)
4. `camisa_time_listrada` · F · camisa de time genérica, sem escudo nem patrocínio
5. `regata_dry_academia` · T

**Partes de baixo**

6. `calca_social` · T · alfaiataria (equivale `baixo:calca`)
7. `bermuda_sarja` · T (equivale `baixo:bermuda`)
8. `short_academia` · T
9. `bermuda_dagua` · F · estampada, praia (sem sunga por enquanto)

**Social**

10. `blazer` · T · slot `jaqueta`
11. `colete_social` · T · slot `jaqueta`
12. `gravata_lisa` · T · slot `gravata` (equivale `acc:gravata`)

**Calçados** (slot `calcado`)

13. `chinelo_dedo` · T (equivale `calcado:chinelo`)
14. `sapato_social` · F · couro preto/marrom
15. `sapatenis` · T
16. `sandalia_papete` · T
17. `botina_trabalho` · F (equivale `calcado:coturno`)

**Acessórios** (por âncora)

18. `oculos_escuro_aviador` · F · slot `oculos` (equivale `oculos:escuro`)
19. `oculos_escuro_quadrado` · F · slot `oculos` (equivale `oculos:escuro`)
20. `pochete` · T · slot `bolsa`
21. `bone_aba_reta` · T · slot `chapeu` (equivale `chapeu:bone`, com `corta_acima` igual ao boné atual)
22. `touca_gorro` · T · slot `chapeu` (equivale `chapeu:touca`)
23. `bucket_hat` · T · slot `chapeu` (equivale `chapeu:bucket`)
24. `bandana` · T · slot `chapeu` (equivale `chapeu:bandana`)

## Unissex (um arquivo por molde: `masc_padrao` e `fem_padrao`)

1. `jaqueta_couro` · F · slot `jaqueta` (equivale `jaqueta:couro`)
2. `jaqueta_bomber` · T · slot `jaqueta` (equivale `jaqueta:bomber`)
3. `jardineira_jeans` · F · slot `roupa_baixo` (equivale `baixo:jardineira`)
4. `mochila_costas` · T · slot `bolsa` com parte `acessorio_tras`
5. `oculos_grau_redondo` · F · slot `oculos` (equivale `oculos:grau`) — por âncora, serve nos dois
6. `capacete_moto` · T · slot `chapeu` (equivale `chapeu:capacete`)

## Uniformes de trabalho (unissex, slot `uniforme`)

Todos fictícios, sem brasão, logo ou nome de empresa real.

1. `uniforme_prisional` (cima + baixo) · F · camiseta clara listrada + calça bege · equivale `topo:listrado` ← **o jogo precisa desse**
2. `jaleco_branco` · F · equivale `topo:jaleco` (médico, dentista)
3. `farda_policial_ficticia` · F · azul-escuro, sem brasão real · equivale `topo:farda`
4. `uniforme_gari` · F · laranja com faixa refletiva
5. `uniforme_entregador` · F · jaqueta com faixa refletiva
6. `uniforme_frentista` · F
7. `scrub_enfermagem` · T
8. `uniforme_garcom` · F · camisa branca + colete preto
9. `uniforme_seguranca` · F · camisa preta
10. `uniforme_cozinha` · F · dólmã branco + touca (equivale `chapeu:touca`)

## Joias que ainda faltam (por âncora, cor fixa)

1. `pulseira_grumet_ouro`, `pulseira_prata` · slot `pulseira`
2. `anel_ouro`, `anel_prata`, `alianca_ouro` · slot `anel`
3. `tornozeleira_prata` · slot `tornozeleira`
