# Validação — lote 04E (masculino adulto, uniformes e acessórios) e 04F (correções)

Estado: **teste** (aguarda aprovação artística). Capturas: `production/qa/evidence/l04e-*.png`, `l04f-antes-depois.png`.

## 04E
- 91 PNGs, 47 itens: formato, alfa, grade ok; nada anterior alterado.
- Ajuste: os 47 ganharam `idade: [18, 110]` (só as joias declaravam; óculos e chapéus encaixam por âncora e serviriam em criança). Servem em adultos e idosos; nunca em criança ou adolescente.
- Catálogo: 36 peças à venda (masculinas, unissex, joias); ids únicos (140 no catálogo). Uniformes ficam fora da loja.
- Jardineira: traz camiseta e substitui a parte de cima (vestir tira a camisa e vice-versa); no compositor nenhuma camiseta aparece por cima. Jaleco mantém a parte de baixo.
- Uniformes de trabalho (`data/uniformes.json`): carreira do jogador e profissão do NPC escolhem o uniforme; só no expediente (turnos por profissão); fora dele volta a roupa pessoal; mudou de emprego, muda o uniforme; NPCs que o visual antigo vestia de médico/polícia/chef também tiram na folga; menor não usa. Cozinha leva a touca junto.
- Uniforme da cadeia: camiseta listrada + calça bege num item só; protagonista preso, todo preso adulto (antes só os de facção), ficha, cela, visitas e transferências usam; ao sair volta a roupa pessoal; guarda-roupa intacto.
- Aliança: par de alianças na ficha do casal (só adultos); quem tá contigo passa a usar; a tua vai pro guarda-roupa (usa se quiser) com nota sentimental, e fica mesmo se o casal acabar.
- Chapéus cortam o cabelo por cima (`corta_acima` + recorte); óculos, mochila, pochete, bolsa, anel, aliança, tornozeleira e relógio com manga longa: ok.

## Problema grave (pro ChatGPT)
- **Pulseiras** `pulseira_grumet_ouro_masc/fem.png` e `pulseira_prata_masc/fem.png`: desenhadas como uma barra horizontal de 148×16 px que vai do pulso até o quadril (masc x 292–440, y 784–800; fem x 312–440, y 760–776). Precisam contornar só o pulso (~40 px). Fora da loja até a correção.

## Observações artísticas
- Capacete de moto é fechado e esconde o rosto inteiro: só por escolha. O "capacete" do visual antigo é o de obra (pedreiro), que ainda não tem arte — tirei a equivalência pra pedreiro não aparecer de capacete de moto.

## 04F
- Aplicado como patch (`importar-lote.ts --patch`): 23 PNGs trocados nos mesmos caminhos, hashes originais conferidos, manifesto intacto (metadados recentes preservados).
- Rabo de cavalo atrás da cabeça; Kebrada com "07"; barras das bermudas e shorts clareadas. As bermudas dos lotes 04C/04D/04E não têm a faixa escura.
