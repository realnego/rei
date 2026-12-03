"""Gera data/catalogo_v2.json: as peças dos lotes do motor novo como itens do guarda-roupa do jogo.

Cada item do catálogo aponta pra peça do motor novo (por sexo do corpo) e traz um visual de reserva pro
desenho antigo. Preço, estilo, estilos de pessoa, material, qualidade e raridade ficam aqui (balanceamento).
Rodar: python3 tools/personagens2/catalogo.py   (lê assets/personagens2/manifesto.json)
"""
import json, os
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = json.load(open(os.path.join(RAIZ, 'assets/personagens2/manifesto.json')))

# id base, nome, slot do jogo, preço base (R$ 2026), estilo, estilos de pessoa, forma do ícone, visual antigo (tipo), cor padrão
B = 'basico', 'esportivo', 'streetwear', 'casual', 'social', 'praiano', 'alternativo', 'discreto', 'elegante'
basico, esportivo, streetwear, casual, social, praiano, alternativo, discreto, elegante = B
T = [
 # parte de cima
 ('camiseta_larga', 'Camiseta larga', 'camisa', 45, 2, [basico, streetwear, casual, discreto], 'camiseta', ('topo', 'camiseta'), '#ecebe6'),
 ('moletom_capuz', 'Moletom com capuz', 'camisa', 140, 4, [streetwear, casual, alternativo], 'moletom', ('topo', 'moletom'), '#3b3b3b'),
 ('polo_piquet', 'Polo piquê', 'camisa', 90, 4, [casual, social, discreto, elegante], 'camisa', ('topo', 'camisa'), '#2d3a5c'),
 ('regata_esportiva_mesh', 'Regata esportiva de tela', 'camisa', 70, 3, [esportivo, praiano], 'regata', ('topo', 'regata'), None),
 ('regata_basquete', 'Regata de basquete', 'camisa', 80, 4, [esportivo, streetwear], 'regata', ('topo', 'regata'), None),
 ('camisa_floral_tropical', 'Camisa floral tropical', 'camisa', 95, 5, [praiano, casual, alternativo], 'camisa', ('topo', 'camisa'), None),
 ('camisa_social_manga_longa', 'Camisa social manga longa', 'camisa', 150, 6, [social, elegante, discreto], 'camisa', ('topo', 'camisa'), '#e9e9e9'),
 ('camisa_linho_botao', 'Camisa de linho de botão', 'camisa', 130, 6, [elegante, casual, praiano], 'camisa', ('topo', 'camisa'), None),
 ('camiseta_raglan', 'Camiseta raglan', 'camisa', 60, 3, [casual, esportivo, basico], 'camiseta', ('topo', 'camiseta'), None),
 ('camisa_futebol_geometrica', 'Camisa de futebol geométrica', 'camisa', 110, 4, [esportivo, streetwear], 'camisa_time', ('topo', 'camiseta'), None),
 ('cropped_basico', 'Cropped básico', 'camisa', 50, 3, [streetwear, casual, praiano], 'regata', ('topo', 'regata'), '#1d1d1d'),
 ('blusa_canelada_gola_alta', 'Blusa canelada gola alta', 'camisa', 80, 5, [elegante, alternativo, discreto], 'regata', ('topo', 'regata'), None),
 ('camisa_flanelada_xadrez', 'Camisa flanelada xadrez', 'camisa', 120, 4, [alternativo, casual], 'camisa', ('topo', 'camisa'), None),
 ('camiseta_manga_longa_faixas', 'Camiseta manga longa com faixas', 'camisa', 90, 4, [esportivo, streetwear], 'moletom', ('topo', 'moletom'), None),
 # jaquetas
 ('jaqueta_moletom_zip', 'Jaqueta de moletom com zíper', 'jaqueta', 170, 4, [casual, streetwear, esportivo], 'moletom', ('jaqueta', 'moletom'), '#2b2f36'),
 ('corta_vento_bicolor', 'Corta-vento bicolor', 'jaqueta', 220, 6, [streetwear, esportivo], 'jaqueta', ('jaqueta', 'cortavento'), None),
 ('colete_puffer', 'Colete puffer', 'jaqueta', 200, 6, [streetwear, elegante], 'puffer', ('jaqueta', 'puffer'), '#1d2547'),
 ('jaqueta_college', 'Jaqueta college', 'jaqueta', 260, 7, [streetwear, alternativo], 'jaqueta', ('jaqueta', 'college'), None),
 ('jaqueta_jeans', 'Jaqueta jeans', 'jaqueta', 230, 6, [casual, alternativo, streetwear], 'jaqueta', ('jaqueta', 'bomber'), None),
 ('jaqueta_sarja', 'Jaqueta de sarja', 'jaqueta', 210, 6, [casual, elegante, discreto], 'jaqueta', ('jaqueta', 'bomber'), None),
 # parte de baixo
 ('bermuda_tactel', 'Bermuda tactel', 'calca', 55, 2, [esportivo, praiano, basico], 'bermuda', ('baixo', 'bermuda'), '#2b2f36'),
 ('calca_cargo', 'Calça cargo', 'calca', 130, 4, [streetwear, alternativo], 'calca', ('baixo', 'cargo'), '#3d5a3a'),
 ('calca_jogger', 'Calça jogger', 'calca', 110, 4, [esportivo, streetwear, casual], 'calca', ('baixo', 'moletom'), '#1d2547'),
 ('calca_tactel_faixa', 'Calça tactel com faixa', 'calca', 120, 4, [esportivo, streetwear], 'calca', ('baixo', 'moletom'), None),
 ('calca_jeans_reta', 'Calça jeans reta', 'calca', 140, 4, [casual, basico, discreto, social], 'calca', ('baixo', 'calca'), None),
 ('calca_jeans_rasgada', 'Calça jeans rasgada', 'calca', 160, 5, [streetwear, alternativo], 'calca', ('baixo', 'calca'), None),
 ('calca_moletom', 'Calça de moletom', 'calca', 90, 2, [basico, casual, esportivo], 'calca', ('baixo', 'moletom'), '#6b6e78'),
 ('calca_carpinteiro_jeans', 'Calça carpinteiro jeans', 'calca', 170, 5, [streetwear, alternativo], 'calca', ('baixo', 'cargo'), None),
 ('bermuda_jeans', 'Bermuda jeans', 'calca', 90, 3, [casual, basico], 'bermuda', ('baixo', 'bermuda'), None),
 ('bermuda_cargo', 'Bermuda cargo', 'calca', 100, 4, [casual, streetwear, alternativo], 'bermuda', ('baixo', 'bermuda'), None),
 ('short_praia_floral', 'Short de praia floral', 'calca', 60, 3, [praiano], 'bermuda', ('baixo', 'bermuda'), None),
 ('short_jeans_desfiado', 'Short jeans desfiado', 'calca', 70, 4, [praiano, casual, alternativo], 'bermuda', ('baixo', 'bermuda'), None),
 ('bermuda_esportiva_bolsos', 'Bermuda esportiva com bolsos', 'calca', 75, 3, [esportivo, basico], 'bermuda', ('baixo', 'bermuda'), '#1d1d22'),
 ('bermuda_esportiva_recorte_lateral', 'Bermuda esportiva recorte lateral', 'calca', 80, 3, [esportivo], 'bermuda', ('baixo', 'bermuda'), '#e9e9e9'),
 # calçados e bonés (há arquivo por sexo)
 ('tenis_cano_baixo', 'Tênis cano baixo', 'tenis', 160, 4, [basico, casual, esportivo, streetwear], 'tenis', ('calcado', 'tenis'), '#ecebe6'),
 ('tenis_preto_branco', 'Tênis preto e branco', 'tenis', 220, 5, [streetwear, esportivo], 'tenis', ('calcado', 'tenis'), None),
 ('tenis_marinho_gelo', 'Tênis marinho e gelo', 'tenis', 220, 5, [casual, esportivo], 'tenis', ('calcado', 'tenis'), None),
 ('tenis_vinho_creme', 'Tênis vinho e creme', 'tenis', 240, 5, [streetwear, alternativo], 'tenis', ('calcado', 'tenis'), None),
 ('bone_aba_curva', 'Boné aba curva', 'cabeca', 50, 2, [esportivo, casual, streetwear, basico], 'bone', ('chapeu', 'bone'), '#1d1d22'),
]
# variantes de marca (arte do lote; símbolo da marca a confirmar com a identidade do jogo)
V = [
 ('camiseta_larga_mike', 'Camiseta Mike', 'camisa', 160, 'mike'), ('camiseta_larga_ciclone', 'Camiseta Ciclone', 'camisa', 220, 'ciclone'),
 ('camiseta_larga_semway', 'Camiseta SemWay', 'camisa', 190, 'semway'), ('camiseta_larga_kebrada', 'Camiseta Kebrada', 'camisa', 130, 'kebrada'),
 ('camiseta_larga_mangue', 'Camiseta Mangue Wear', 'camisa', 110, 'mangue'), ('moletom_capuz_mike', 'Moletom Mike', 'camisa', 280, 'mike'),
 ('moletom_capuz_kebrada', 'Moletom Kebrada', 'camisa', 220, 'kebrada'), ('moletom_capuz_mangue', 'Moletom Mangue Wear', 'camisa', 200, 'mangue'),
 ('bermuda_tactel_mike', 'Bermuda tactel Mike', 'calca', 140, 'mike'), ('bermuda_tactel_ciclone', 'Bermuda tactel Ciclone', 'calca', 190, 'ciclone'),
 ('bermuda_tactel_semway', 'Bermuda tactel SemWay', 'calca', 170, 'semway'), ('calca_cargo_kebrada', 'Calça cargo Kebrada', 'calca', 230, 'kebrada'),
 ('calca_cargo_mangue', 'Calça cargo Mangue Wear', 'calca', 200, 'mangue'), ('bone_aba_curva_mike', 'Boné Mike', 'cabeca', 120, 'mike'),
 ('bone_aba_curva_ciclone', 'Boné Ciclone', 'cabeca', 160, 'ciclone'), ('bone_aba_curva_semway', 'Boné SemWay', 'cabeca', 140, 'semway'),
 ('bone_aba_curva_kebrada', 'Boné Kebrada', 'cabeca', 100, 'kebrada'), ('bone_aba_curva_mangue', 'Boné Mangue Wear', 'cabeca', 90, 'mangue'),
 ('regata_esportiva_mesh_mike', 'Regata Mike de tela', 'camisa', 180, 'mike'), ('regata_basquete_ciclone', 'Regata de basquete Ciclone', 'camisa', 240, 'ciclone'),
 ('camisa_linho_botao_semway', 'Camisa de linho SemWay', 'camisa', 260, 'semway'), ('jaqueta_college_kebrada', 'Jaqueta college Kebrada', 'jaqueta', 320, 'kebrada'),
 ('camisa_floral_tropical_mangue', 'Camisa floral Mangue Wear', 'camisa', 170, 'mangue'),
]
ESTILO_MARCA = {'mike': [esportivo, streetwear], 'ciclone': [streetwear], 'semway': [streetwear, elegante], 'kebrada': [streetwear, alternativo], 'mangue': [praiano, alternativo, casual]}
# joias e relógios: mesma arte pode ser joia de verdade ou bijuteria (o preço e a revenda mudam, o visual não)
J = [
 ('corrente_fina_ouro', 'Corrente fina de ouro 18k', 'pescoco', 1800, 'ouro', 3, 'incomum', 'corrente_fina_ouro', 'ouro', 'fina'),
 ('corrente_fina_prata', 'Corrente fina de prata 925', 'pescoco', 220, 'prata', 3, 'comum', 'corrente_fina_prata', 'prata', 'fina'),
 ('corrente_grumet_ouro', 'Corrente grumet de ouro 18k', 'pescoco', 6500, 'ouro', 4, 'rara', 'corrente_grumet_ouro', 'ouro', 'grossa'),
 ('corrente_grumet_prata', 'Corrente grumet de prata 925', 'pescoco', 650, 'prata', 3, 'incomum', 'corrente_grumet_prata', 'prata', 'grossa'),
 ('corrente_pingente_ouro', 'Corrente com pingente de ouro', 'pescoco', 3200, 'ouro', 4, 'rara', 'corrente_pingente_ouro', 'ouro', 'media'),
 ('corrente_pingente_prata', 'Corrente com pingente de prata', 'pescoco', 420, 'prata', 3, 'comum', 'corrente_pingente_prata', 'prata', 'media'),
 ('corrente_grumet_aco', 'Corrente grumet de aço', 'pescoco', 150, 'aco', 2, 'comum', 'corrente_grumet_prata', 'prata', 'grossa'),
 ('corrente_fina_dourada_bijuteria', 'Corrente fina dourada (bijuteria)', 'pescoco', 40, 'bijuteria', 1, 'comum', 'corrente_fina_ouro', 'ouro', 'fina'),
 ('corrente_grumet_dourada_bijuteria', 'Corrente grumet dourada (bijuteria)', 'pescoco', 90, 'bijuteria', 1, 'comum', 'corrente_grumet_ouro', 'ouro', 'grossa'),
 ('relogio_analogico_ouro', 'Relógio analógico de ouro', 'relogio', 4200, 'ouro', 4, 'rara', 'relogio_analogico_ouro', '#e2b64a', None),
 ('relogio_analogico_aco', 'Relógio analógico de aço', 'relogio', 600, 'aco', 3, 'incomum', 'relogio_analogico_aco', '#c9ccd4', None),
 ('relogio_digital_esportivo', 'Relógio digital esportivo', 'relogio', 180, 'resina', 2, 'comum', 'relogio_digital_esportivo', '#26272d', None),
 ('relogio_dourado_bijuteria', 'Relógio dourado (bijuteria)', 'relogio', 120, 'bijuteria', 1, 'comum', 'relogio_analogico_ouro', '#e2b64a', None),
]

# lote 04D — vestuário feminino adulto (molde fem_padrao; idosas do mesmo molde também vestem)
# id, nome, slot do jogo, preço, estilo, estilos, ícone, visual antigo (chave, tipo), cor padrão, extras (inteira = cobre a parte de baixo; joia)
F = [
 ('vestido_alca_curto', 'Vestido de alcinha curto', 'camisa', 120, 5, [casual, praiano, streetwear], 'vestido', ('topo', 'regata'), '#c0392b', {'inteira': True}),
 ('vestido_midi_estampado', 'Vestido midi de chita', 'camisa', 160, 6, [praiano, casual, alternativo], 'vestido', ('topo', 'regata'), None, {'inteira': True}),
 ('vestido_tubinho', 'Vestido tubinho', 'camisa', 190, 7, [social, elegante, discreto], 'vestido', ('topo', 'camisa'), '#1d2547', {'inteira': True}),
 ('vestido_longo_alca', 'Vestido longo de alça', 'camisa', 210, 7, [elegante, praiano, casual], 'vestido', ('topo', 'regata'), '#2f6b4f', {'inteira': True}),
 ('macacao_jeans', 'Macacão jeans', 'camisa', 200, 6, [streetwear, casual, alternativo], 'jardineira', ('baixo', 'jardineira'), None, {'inteira': True}),
 ('maio_liso', 'Maiô liso', 'camisa', 110, 4, [praiano, esportivo], 'regata', ('topo', 'regata'), '#d8a23a', {'inteira': True}),
 ('blusa_alca_fina', 'Blusa de alcinha', 'camisa', 50, 3, [basico, casual, praiano], 'regata', ('topo', 'regata'), '#ecebe6', {}),
 ('blusa_ciganinha', 'Blusa ciganinha', 'camisa', 80, 5, [casual, praiano, elegante], 'regata', ('topo', 'regata'), '#ecebe6', {}),
 ('top_esportivo', 'Top esportivo', 'camisa', 70, 4, [esportivo, streetwear], 'regata', ('topo', 'regata'), '#9c2f6e', {}),
 ('camisa_social_feminina', 'Camisa social feminina', 'camisa', 150, 6, [social, elegante, discreto], 'camisa', ('topo', 'camisa'), '#ecebe6', {}),
 ('body_manga_longa', 'Body manga longa', 'camisa', 110, 5, [alternativo, elegante, streetwear], 'moletom', ('topo', 'moletom'), '#1d1d22', {}),
 ('saia_jeans_curta', 'Saia jeans curta', 'calca', 90, 4, [casual, streetwear, praiano], 'saia', ('baixo', 'bermuda'), None, {}),
 ('saia_midi_plissada', 'Saia midi plissada', 'calca', 130, 6, [elegante, social, alternativo], 'saia', ('baixo', 'calca'), '#7a2e3b', {}),
 ('short_saia', 'Short-saia', 'calca', 70, 4, [esportivo, casual, praiano], 'saia', ('baixo', 'bermuda'), '#1d1d22', {}),
 ('legging', 'Legging', 'calca', 80, 3, [esportivo, basico, casual], 'calca', ('baixo', 'calca'), '#1d1d22', {}),
 ('calca_pantalona', 'Calça pantalona', 'calca', 150, 6, [elegante, social, casual], 'calca', ('baixo', 'calca'), '#c9c7c1', {}),
 ('short_cintura_alta', 'Short de cintura alta', 'calca', 75, 4, [casual, praiano, basico], 'bermuda', ('baixo', 'bermuda'), '#2b5fa8', {}),
 ('cardiga_aberto', 'Cardigã aberto', 'jaqueta', 140, 5, [casual, elegante, discreto], 'jaqueta', ('jaqueta', 'moletom'), '#c9a26c', {}),
 ('kimono_estampado', 'Kimono estampado', 'jaqueta', 150, 6, [alternativo, praiano, elegante], 'jaqueta', ('jaqueta', 'moletom'), None, {}),
 ('saida_de_praia', 'Saída de praia', 'jaqueta', 110, 5, [praiano], 'jaqueta', ('jaqueta', 'moletom'), None, {}),
 ('rasteirinha', 'Rasteirinha', 'tenis', 60, 3, [praiano, casual, basico], 'chinelo', ('calcado', 'chinelo'), '#d8a23a', {}),
 ('sandalia_salto_bloco', 'Sandália salto bloco', 'tenis', 170, 6, [elegante, social, casual], 'chinelo', ('calcado', 'chinelo'), '#1d1d22', {}),
 ('sapatilha', 'Sapatilha', 'tenis', 110, 4, [social, discreto, casual], 'tenis', ('calcado', 'tenis'), '#1d1d22', {}),
 ('tamanco_plataforma', 'Tamanco plataforma', 'tenis', 150, 5, [casual, alternativo, praiano], 'chinelo', ('calcado', 'chinelo'), None, {}),
 ('tenis_plataforma', 'Tênis plataforma', 'tenis', 230, 5, [streetwear, esportivo, casual], 'tenis', ('calcado', 'tenis'), '#ecebe6', {}),
 ('bolsa_transversal', 'Bolsa transversal', 'lado', 120, 4, [casual, streetwear, basico], 'bolsa', ('bolsa', 'transversal'), '#8a5a3a', {}),
 ('bolsa_de_mao', 'Bolsa de mão', 'lado', 180, 6, [elegante, social], 'bolsa', ('bolsa', 'transversal'), '#1d1d22', {}),
 ('faixa_cabelo', 'Faixa de cabelo', 'cabeca', 30, 2, [esportivo, casual, alternativo], 'bandana', ('chapeu', 'bandana'), '#c0392b', {}),
 ('oculos_gatinho', 'Óculos gatinho', 'oculos', 120, 6, [elegante, praiano, alternativo], 'oculos_escuro', ('oculos', 'escuro'), None, {}),
 ('brinco_argola_ouro', 'Brinco de argola de ouro', 'brinco', 900, 6, [streetwear, elegante, praiano], 'brinco', ('brinco', True), None, {'joia': True, 'material': 'ouro', 'qualidade': 3, 'raridade': 'incomum', 'cor': '#e2b64a'}),
 ('brinco_pequeno_prata', 'Brinco pequeno de prata', 'brinco', 220, 4, [discreto, elegante, casual], 'brinco', ('brinco', True), None, {'joia': True, 'material': 'prata', 'qualidade': 3, 'raridade': 'comum', 'cor': '#c9ccd4'}),
]

# lote 04E — vestuário masculino adulto, peças unissex e joias (uniformes NÃO entram na loja: vêm da profissão e da cadeia)
# id, nome, slot do jogo, preço, estilo, estilos, ícone, visual antigo (chave, tipo), cor padrão, sexo, extras
H = [
 ('regata_canelada', 'Regata canelada', 'camisa', 40, 2, [basico, praiano, casual], 'regata', ('topo', 'regata'), '#ecebe6', 'm', {}),
 ('camisa_botao_manga_curta', 'Camisa de botão manga curta', 'camisa', 110, 5, [social, casual, elegante, discreto], 'camisa', ('topo', 'camisa'), '#2d3a5c', 'm', {}),
 ('camiseta_gola_v', 'Camiseta gola V', 'camisa', 50, 3, [basico, casual, discreto], 'camiseta', ('topo', 'camiseta'), '#6b6e78', 'm', {}),
 ('camisa_time_listrada', 'Camisa de time listrada', 'camisa', 120, 4, [esportivo, streetwear, casual], 'camisa_time', ('topo', 'camiseta'), None, 'm', {}),
 ('regata_dry_academia', 'Regata dry de academia', 'camisa', 60, 3, [esportivo], 'regata', ('topo', 'regata'), '#1d1d22', 'm', {}),
 ('calca_social', 'Calça social', 'calca', 160, 6, [social, elegante, discreto], 'calca', ('baixo', 'calca'), '#1d1d22', 'm', {}),
 ('bermuda_sarja', 'Bermuda de sarja', 'calca', 90, 4, [casual, basico, discreto], 'bermuda', ('baixo', 'bermuda'), '#c9a26c', 'm', {}),
 ('short_academia', 'Short de academia', 'calca', 55, 3, [esportivo, basico], 'bermuda', ('baixo', 'bermuda'), '#1d1d22', 'm', {}),
 ('bermuda_dagua', "Bermuda d'água", 'calca', 70, 4, [praiano, casual], 'bermuda', ('baixo', 'bermuda'), None, 'm', {}),
 ('blazer', 'Blazer', 'jaqueta', 280, 8, [social, elegante], 'jaqueta', ('jaqueta', 'bomber'), '#1d2547', 'm', {}),
 ('colete_social', 'Colete social', 'jaqueta', 150, 6, [social, elegante], 'colete', ('jaqueta', 'puffer'), '#1d1d22', 'm', {}),
 ('gravata_lisa', 'Gravata lisa', 'pescoco', 60, 4, [social, elegante, discreto], 'corrente', ('gravata', None), '#7a2e3b', 'm', {}),
 ('chinelo_dedo', 'Chinelo de dedo', 'tenis', 25, 1, [praiano, basico, casual], 'chinelo', ('calcado', 'chinelo'), '#2b5fa8', 'm', {}),
 ('sapato_social', 'Sapato social de couro', 'tenis', 260, 7, [social, elegante, discreto], 'tenis', ('calcado', 'coturno'), None, 'm', {}),
 ('sapatenis', 'Sapatênis', 'tenis', 170, 5, [casual, social, discreto], 'tenis', ('calcado', 'tenis'), '#1d1d22', 'm', {}),
 ('sandalia_papete', 'Sandália papete', 'tenis', 90, 3, [praiano, casual, esportivo], 'chinelo', ('calcado', 'chinelo'), '#1d1d22', 'm', {}),
 ('botina_trabalho', 'Botina de trabalho', 'tenis', 180, 3, [basico, discreto], 'tenis', ('calcado', 'coturno'), None, 'm', {}),
 ('oculos_escuro_aviador', 'Óculos aviador', 'oculos', 140, 6, [elegante, streetwear, praiano], 'oculos_escuro', ('oculos', 'escuro'), None, '*', {}),
 ('oculos_escuro_quadrado', 'Óculos escuros quadrados', 'oculos', 90, 5, [streetwear, praiano, casual], 'oculos_escuro', ('oculos', 'escuro'), None, '*', {}),
 ('oculos_grau_redondo', 'Óculos de grau redondo', 'oculos', 220, 4, [discreto, alternativo, social], 'oculos', ('oculos', 'grau'), None, '*', {}),
 ('pochete', 'Pochete', 'lado', 60, 3, [streetwear, esportivo, praiano], 'pochete', ('bolsa', 'transversal'), '#1d1d22', 'm', {}),
 ('bone_aba_reta', 'Boné aba reta', 'cabeca', 70, 4, [streetwear, esportivo], 'bone', ('chapeu', 'bone'), '#1d1d22', '*', {}),
 ('touca_gorro', 'Touca', 'cabeca', 45, 3, [streetwear, alternativo, casual], 'touca', ('chapeu', 'touca'), '#2b2f36', '*', {}),
 ('bucket_hat', 'Bucket', 'cabeca', 60, 4, [streetwear, praiano, alternativo], 'bucket', ('chapeu', 'bucket'), '#c9a26c', '*', {}),
 ('bandana', 'Bandana', 'cabeca', 25, 3, [streetwear, alternativo], 'bandana', ('chapeu', 'bandana'), '#c0392b', '*', {}),
 ('capacete_moto', 'Capacete de moto', 'cabeca', 220, 2, [basico, esportivo], 'bone', ('chapeu', 'capacete'), '#1d1d22', '*', {}),
 ('jaqueta_couro', 'Jaqueta de couro', 'jaqueta', 380, 8, [streetwear, alternativo, elegante], 'jaqueta', ('jaqueta', 'couro'), None, '*', {}),
 ('jaqueta_bomber', 'Jaqueta bomber', 'jaqueta', 240, 6, [streetwear, casual], 'jaqueta', ('jaqueta', 'bomber'), '#3d5a3a', '*', {}),
 ('jardineira_jeans', 'Jardineira jeans', 'calca', 190, 5, [casual, alternativo, streetwear], 'jardineira', ('baixo', 'jardineira'), None, '*', {'cobre_cima': True}),
 ('mochila_costas', 'Mochila', 'lado', 150, 3, [basico, casual, esportivo, streetwear], 'mochila', ('bolsa', 'mochila'), '#2b5fa8', '*', {}),
 # ('pulseira_grumet_ouro', 'Pulseira grumet de ouro', 'pulseira', 1600, 7, [streetwear, elegante], 'corrente', ('pulseira', None), None, '*', {'joia': True, 'material': 'ouro', 'qualidade': 3, 'raridade': 'incomum', 'cor': '#e2b64a'}),  # fora da loja: arte em correção (barra horizontal de 148 px do pulso ao quadril)
 # ('pulseira_prata', 'Pulseira de prata', 'pulseira', 280, 4, [casual, streetwear, alternativo], 'corrente', ('pulseira', None), None, '*', {'joia': True, 'material': 'prata', 'qualidade': 3, 'raridade': 'comum', 'cor': '#c9ccd4'}),  # fora da loja: arte em correção (barra horizontal de 148 px do pulso ao quadril)
 ('anel_ouro', 'Anel de ouro', 'anel', 900, 6, [elegante, streetwear], 'anel', ('anel', None), None, '*', {'joia': True, 'material': 'ouro', 'qualidade': 3, 'raridade': 'incomum', 'cor': '#e2b64a'}),
 ('anel_prata', 'Anel de prata', 'anel', 180, 4, [alternativo, casual, streetwear], 'anel', ('anel', None), None, '*', {'joia': True, 'material': 'prata', 'qualidade': 3, 'raridade': 'comum', 'cor': '#c9ccd4'}),
 ('alianca_ouro', 'Aliança de ouro', 'anel', 1200, 5, [discreto, elegante, social, casual, basico], 'anel', ('anel', None), None, '*', {'joia': True, 'material': 'ouro', 'qualidade': 4, 'raridade': 'comum', 'cor': '#e2b64a', 'alianca': True}),
 ('tornozeleira_prata', 'Tornozeleira de prata', 'tornozeleira', 160, 3, [praiano, alternativo, casual], 'corrente', ('tornozeleira', None), None, '*', {'joia': True, 'material': 'prata', 'qualidade': 2, 'raridade': 'comum', 'cor': '#c9ccd4'}),
]

def v2_de(base):
    """O id da peça no manifesto pra cada sexo (arquivo por molde num item só, ou um item por sexo)."""
    if base in M['itens']: return {'*': base}
    m, f = base + '_masc', base + '_fem'
    out = {}
    if m in M['itens']: out['masc'] = m
    if f in M['itens']: out['fem'] = f
    return out

def tintavel(v2):
    ids = list(v2.values())
    return all(any(t.get('canal') == 'roupa' for p in M['itens'][i]['partes'] for t in (p.get('tinta') or [])) for i in ids) if ids else False

def sexo_de(v2):
    if '*' in v2:
        ms = M['itens'][v2['*']].get('moldes') or []
        tem_m, tem_f = any(m.startswith('masc') for m in ms), any(m.startswith('fem') for m in ms)
        return '*' if (tem_m and tem_f) or not ms else ('m' if tem_m else 'f')
    return '*' if ('masc' in v2 and 'fem' in v2) else ('m' if 'masc' in v2 else 'f')

itens = []
for base, nome, slot, preco, est, estilos, forma, (chave, tipo), cor in T:
    v2 = v2_de(base); assert v2, base
    tin = tintavel(v2); c = cor or '#7e7e7e'
    vis = {'calcado': {'tipo': tipo, 'cor': c, 'sola': '#eeeae2'}} if chave == 'calcado' else {chave: {'tipo': tipo, 'cor': c}}
    itens.append({'id': 'u_' + base, 'nome': nome, 'slot': slot, 'marca': 'sem', 'preco': preco, 'estilo': est, 'estilos': estilos,
                  'v2': v2, 'tintavel': tin, 'cor': c if tin else None, 'sexo': sexo_de(v2), 'visual': vis, 'icone': {'forma': forma, 'cor': c}})
for base, nome, slot, preco, marca in V:
    v2 = v2_de(base); assert v2, base
    raiz = next(t for t in T if base.startswith(t[0]))
    chave, tipo = raiz[7]
    itens.append({'id': 'u_' + base, 'nome': nome, 'slot': slot, 'marca': marca, 'preco': preco, 'estilo': raiz[4] + 2, 'estilos': ESTILO_MARCA[marca],
                  'v2': v2, 'tintavel': False, 'cor': None, 'sexo': sexo_de(v2), 'identidade_pendente': True,
                  # desenho antigo e ícone usam o símbolo OFICIAL do jogo (Mike, Ciclone, SemWay); Kebrada e Mangue não têm símbolo desenhado
                  'visual': {chave: {'tipo': tipo, 'cor': '#3b3b3b', **({'padrao': 'logo', 'logo': {'marca': marca, 'cor': '#f0e8d0'}} if marca in ('mike', 'ciclone', 'semway') else {})}},
                  'icone': {'forma': raiz[6], 'cor': '#3b3b3b', **({'logo': '#f0e8d0'} if marca in ('mike', 'ciclone', 'semway') else {})}})
for base, nome, slot, preco, mat, q, rar, v2id, vis, esp in J:
    v2 = v2_de(v2id); assert v2, v2id
    visual = {'corrente': vis, 'espessura': esp, 'pingente': 'pingente' in base} if slot == 'pescoco' else {'relogio': vis}
    cor = {'ouro': '#e2b64a', 'prata': '#c9ccd4', 'aco': '#9aa0a8', 'bijuteria': '#d8b24a', 'resina': '#26272d'}[mat]
    if mat == 'bijuteria' and 'relogio' in base: cor = '#d8b24a'
    estilos = {'ouro': [streetwear, elegante], 'prata': [streetwear, casual, alternativo], 'aco': [casual, esportivo, discreto], 'bijuteria': [basico, streetwear, casual], 'resina': [esportivo, basico]}[mat]
    itens.append({'id': 'u_' + base, 'nome': nome, 'slot': slot, 'marca': 'sem', 'preco': preco, 'estilo': {1: 2, 2: 3, 3: 4, 4: 7}[q],
                  'oleo': 2 if (mat == 'ouro' and esp == 'grossa') else 0, 'estilos': estilos, 'joia': True, 'material': mat, 'qualidade': q, 'raridade': rar,
                  'v2': v2, 'tintavel': False, 'cor': None, 'sexo': '*', 'visual': visual, 'icone': {'forma': 'corrente' if slot == 'pescoco' else 'relogio', 'cor': cor, **({'espessura': esp} if esp else {})}})

for base, nome, slot, preco, est, estilos, forma, (chave, tipo), cor, x in F:
    v2 = v2_de(base); assert v2, base
    tin = tintavel(v2); c = x.get('cor') or cor or '#7e7e7e'
    if chave == 'calcado': vis = {'calcado': {'tipo': tipo, 'cor': c, 'sola': '#eeeae2'}}
    elif chave in ('oculos', 'brinco'): vis = {chave: tipo}
    else: vis = {chave: {'tipo': tipo, 'cor': c}}
    it = {'id': 'u_' + base, 'nome': nome, 'slot': slot, 'marca': 'sem', 'preco': preco, 'estilo': est, 'estilos': estilos,
          'v2': v2, 'tintavel': tin, 'cor': c if tin else None, 'sexo': 'f', 'visual': vis, 'icone': {'forma': forma, 'cor': c}}
    if x.get('inteira'): it['inteira'] = True
    if x.get('joia'): it.update({'joia': True, 'material': x['material'], 'qualidade': x['qualidade'], 'raridade': x['raridade'], 'tintavel': False, 'cor': None})
    itens.append(it)

for base, nome, slot, preco, est, estilos, forma, (chave, tipo), cor, sx, x in H:
    v2 = v2_de(base); assert v2, base
    tin = tintavel(v2); c = x.get('cor') or cor or '#7e7e7e'
    if chave == 'calcado': vis = {'calcado': {'tipo': tipo, 'cor': c, 'sola': '#eeeae2'}}
    elif chave == 'oculos': vis = {'oculos': tipo}
    elif chave == 'gravata': vis = {'gravata': c}
    elif chave in ('pulseira', 'anel', 'tornozeleira'): vis = {'anel': c} if chave == 'anel' else {}
    else: vis = {chave: {'tipo': tipo, 'cor': c}}
    it = {'id': 'u_' + base, 'nome': nome, 'slot': slot, 'marca': 'sem', 'preco': preco, 'estilo': est, 'estilos': estilos,
          'v2': v2, 'tintavel': tin, 'cor': c if tin else None, 'sexo': sx, 'visual': vis, 'icone': {'forma': forma, 'cor': c}}
    if x.get('cobre_cima'): it['cobre_cima'] = True
    if x.get('alianca'): it['alianca'] = True
    if x.get('joia'): it.update({'joia': True, 'material': x['material'], 'qualidade': x['qualidade'], 'raridade': x['raridade'], 'tintavel': False, 'cor': None})
    itens.append(it)

out = {
 'LEIA': 'Peças do motor novo de personagens como itens do guarda-roupa (gerado por tools/personagens2/catalogo.py). v2 = id da peça no manifesto por sexo (masc/fem) ou * (um item com arquivo por molde). tintavel = o jogador escolhe a cor (paleta do provador); inteira = peça que cobre a parte de baixo (vestido, macacão, maiô): vestir tira a calça; cobre_cima = peça de baixo que já traz a parte de cima (jardineira): vestir tira a camisa; alianca = aliança (pode ser presente do casal); peças de cor fixa/estampa mantêm a arte. visual = reserva pro desenho antigo. estilos = estilos de pessoa que usam a peça (NPCs escolhem por isso). identidade_pendente = símbolo de marca do lote diferente do símbolo oficial do jogo: o jogo não sorteia essas peças pra NPC até a aprovação. Joias: material (ouro, prata, aco, bijuteria, resina), qualidade 1–5, raridade; a revenda depende do material e do estado.',
 'paleta': ['#ecebe6', '#1d1d22', '#3b3b3b', '#6b6e78', '#c9c7c1', '#2d3a5c', '#1d2547', '#2b5fa8', '#1f6f8b', '#2f6b4f', '#3d5a3a', '#6b7a3a', '#c47a1c', '#d8a23a', '#c0392b', '#7a2e3b', '#9c2f6e', '#5b3d8a', '#e890a0', '#8a5a3a', '#c9a26c', '#f2e6c8'],
 'itens': itens,
}
json.dump(out, open(os.path.join(RAIZ, 'data/catalogo_v2.json'), 'w'), ensure_ascii=False, indent=1)
print(len(itens), 'itens no catálogo v2')
