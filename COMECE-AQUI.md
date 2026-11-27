# Comece aqui — O Corre: Recife

Este repositório é o Claude Code Game Studios com o meu jogo **O Corre: Recife** dentro.

- Jogo original (do jeito que estava no chat): `jogo-original/o-corre-recife/index.html`
- É um arquivo HTML único (~1,2 MB), com HTML + CSS + JavaScript, e salva no localStorage do navegador.
- Funciona offline: é só dar dois cliques no arquivo.

## Sobre o jogo

Simulador de vida estilo BitLife misturado com gestão de corre de rua, num Recife fictício.
Começa com 18 anos em Abreu e Lima, devendo pro agiota. Tem:

- Bairros com nível de perigo e presença de polícia, minimapa clicável
- Mercado com qualidade, demanda e pedidos de clientes por "WhatsApp"
- Facções fictícias (Comando Mangue, Bonde da Maré, Tropa do Morro, Família Litoral), guerra entre elas e feed "Rádio da Quebrada"
- Armas e combate por turnos
- Banco complexo (juros, empréstimo, score, cheque especial) e agiota que pode ser enfrentado
- Carros, concessionária e casas
- NPCs com relacionamentos, namoro, família gerada aleatoriamente e rostos desenhados
- Empregos e carreira, educação (EJA, técnico, faculdade, concurso)
- Investigação policial, ficha criminal e modo prisão jogável
- Economia com inflação e custo de vida
- Botão de passar o tempo (mês e ano)

## Regras que eu quero manter

- Tudo em português brasileiro, com a linguagem de rua de Recife.
- As facções continuam fictícias, sem nome de facção real.
- Sem sistema de golpes ou furtos que funcione como tutorial da vida real.
- Tem que continuar rodando offline e no celular.

## Engine

**Web (TypeScript).** O jogo é de texto, menus e números, então não precisa de Godot, Unity nem Unreal.

## Primeiro comando no Claude Code

```
/prototype --from jogo-original/o-corre-recife/index.html
```

Depois de importar, o objetivo é transformar o jogo num projeto Web de verdade
(Vite + TypeScript, valores em arquivos de dados, testes) e fazer as mudanças
grandes uma de cada vez.

## Como testar as melhorias

- **Página de teste:** https://claude.ai/artifact/AF4pKFrWFRxzxpsF83SEgY ("O Corre: Recife (teste)").
  É atualizada a cada melhoria, sempre no mesmo link. A página oficial
  (https://claude.ai/artifact/4vPsLQAWBmz7Z78RVuzMXq) só muda quando uma versão for aprovada.
- **Qual versão é:** no rodapé da tela inicial, "🧪 versão de teste <commit> · <data>".
- **Save:** a página de teste tem o próprio save na nuvem, separado do oficial. Pra levar uma vida
  de uma pra outra, use o código de save do jogo (exportar/importar).
- **Gerar a página:** `npm run pagina` (build + `dist-single/o-corre-teste.html`), depois publicar
  esse arquivo no mesmo link, com as permissões db, user, sample e downloads.
