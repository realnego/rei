# O CORRE: RECIFE — LOTE 05: CORREÇÕES FINAIS DE PERSONAGEM E HUD NOVO

Oi! Os lotes 04A a 04F estão todos integrados e funcionando no jogo (idosos, crianças e adolescentes, roupas
infantis e escolares, vestuário feminino e masculino, uniformes, uniforme da cadeia, joias, aliança e as correções do
04F). Obrigado! Agora preciso de duas coisas, **em dois zips separados**:

## Parte 1 — `o_corre_lote_05a_correcoes.zip`

Leia `01_CORRECOES_E_PENDENCIAS.md`. Resumo:

1. **Pulseiras (obrigatório):** as 4 pulseiras vieram como uma barra horizontal de 148 px que vai do pulso até o
   quadril. Refaça contornando **só o pulso**, como o relógio. Arquivos em `correcoes/pulseiras/`.
2. **Regata infantil (obrigatório):** o braço nu foi pintado no formato da manga antiga (bloco chapado) e sobra um fio
   da barra no cotovelo. Refaça o braço com o contorno e o sombreado do braço do corpo, como o chinelo infantil faz com
   os pés. Arquivos em `correcoes/regata_infantil/`.
3. **Capacete de obra (novo):** capacete amarelo de pedreiro, por âncora, cortando o cabelo por cima.
4. Opcionais, se der: vestido no molde `adolescente_masc`, feições infantis, corpos de bebê, macacão jeans feminino com
   blusa incorporada.

**Mantenha os mesmos IDs e nomes de arquivo** nas correções e mande **só os PNGs que mudaram** + um
`substituicoes.json` (como no 04F: id, arquivo, sha256 antigo e novo). Peças novas vêm com `lote.json` normal.
Mesmas regras de sempre: 1024 × 1536, alfa 0/255, grade 4 × 4, cinzas certos nas tingíveis, adulto `idade: [18, 110]`,
nada em criança que não seja próprio de criança.

As âncoras de cada corpo (pulsos, cotovelos, ombros, tornozelos, cabeça) estão em
`referencias/ancoras_e_registros.json`, e os corpos-mestre em `referencias/corpos/`.

## Parte 2 — `o_corre_lote_05_hud.zip`

Quero **recriar o HUD** com identidade própria. Leia `02_HUD_ESPECIFICACAO.md` e veja as telas atuais em `hud/telas/`
e os elementos em `hud/elementos/`.

O mais importante:
- **Não escreva texto nem números nas imagens** — nome, dinheiro, datas e botões continuam em HTML. Você desenha
  molduras (9-slice com margens informadas), fundos, ícones (16 × 16) e enfeites.
- Pixel art 1×, contorno preto de 1 px, alfa 0/255, sem anti-aliasing.
- Cada botão com os estados normal, pressionado, desativado e selecionado.
- Celular primeiro (390 × 844, cabendo em 360).
- Contraste bom e informação que não dependa só de cor.
- Clima recifense: placa de rua, fita zebrada, lambe-lambe, azulejo, letreiro de bodega. **Nada de marca, órgão ou
  facção real.**
- Entregue `ui.json` dizendo o tipo, tamanho, margens e estado de cada imagem e a qual elemento da tabela ela pertence,
  e 3–4 prévias montadas só como referência.

Faça primeiro a Parte 1 (é rápida) e depois a Parte 2. No fim de cada uma, me diga em poucas linhas o que está no zip e
o que é protótipo.
