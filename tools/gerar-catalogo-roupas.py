# Uso: python3 tools/gerar-catalogo-roupas.py data/equipamentos.json
# Gera data/equipamentos.json: o catálogo de roupas e acessórios.
# Ids das peças antigas ficam iguais (o save guarda os ids).
import json, sys

MARCAS = {
    "sem": {"nome": "Sem marca", "estilo_extra": 0, "oleo": 0},
    "ciclone": {"nome": "Ciclone", "estilo_extra": 7, "oleo": 3, "logo": "ciclone"},
    "semway": {"nome": "SemWay", "estilo_extra": 5, "oleo": 2, "logo": "semway"},
    "mike": {"nome": "Mike", "estilo_extra": 4, "oleo": 0, "logo": "mike"},
    "mangue": {"nome": "Mangue Wear", "estilo_extra": 3, "oleo": 0, "logo": "caranguejo"},
    "kebrada": {"nome": "Kebrada", "estilo_extra": 4, "oleo": 0, "logo": "k"},
}
SLOTS = [
    {"id": "cabeca", "nome": "Cabeça", "ancora": [0.5, 0.06]},
    {"id": "oculos", "nome": "Óculos", "ancora": [0.5, 0.11]},
    {"id": "pescoco", "nome": "Pescoço", "ancora": [0.5, 0.21]},
    {"id": "camisa", "nome": "Camisa", "ancora": [0.5, 0.32]},
    {"id": "jaqueta", "nome": "Jaqueta", "ancora": [0.66, 0.3]},
    {"id": "relogio", "nome": "Relógio", "ancora": [0.2, 0.52]},
    {"id": "anel", "nome": "Anel", "ancora": [0.8, 0.56]},
    {"id": "lado", "nome": "Bolsa", "ancora": [0.68, 0.46]},
    {"id": "calca", "nome": "Calça", "ancora": [0.5, 0.66]},
    {"id": "tenis", "nome": "Tênis", "ancora": [0.5, 0.96]},
]
ITENS = []

def add(id, nome, slot, marca, preco, estilo, parte, visual, icone, logo=None, oleo=None):
    """parte: a chave do visual que recebe o logo da marca (topo, jaqueta, baixo, calcado, chapeu)."""
    v = {parte: dict(visual)} if parte else dict(visual)
    ic = dict(icone)
    if logo and marca in ("ciclone", "semway", "mike") and parte:
        v[parte]["logo"] = {"marca": marca, "cor": logo}
        ic["logo"] = logo
    it = {"id": id, "nome": nome, "slot": slot, "marca": marca, "preco": preco, "estilo": estilo}
    if oleo: it["oleo"] = oleo
    it["visual"] = v; it["icone"] = ic
    ITENS.append(it)

# ---------- cabeça
def bone(id, nome, marca, preco, est, cor, logo=None, cor2=None):
    add(id, nome, "cabeca", marca, preco, est, "chapeu", {"tipo": "bone", "cor": cor}, {"forma": "bone", "cor": cor, **({"cor2": cor2} if cor2 else {})}, logo)
bone("bone_preto", "Boné aba reta preto", "sem", 60, 3, "#1b1b20")
bone("bone_ciclone", "Boné Ciclone branco", "ciclone", 480, 7, "#f0eee6", "#2b5fa8")
bone("bone_ciclone_amarelo", "Boné Ciclone amarelo", "ciclone", 520, 7, "#f0c419", "#1d1d22")
bone("bone_senway", "Boné SemWay caramelo", "semway", 360, 6, "#c8813a", "#2f8a4f")
bone("bone_semway_preto", "Boné SemWay preto", "semway", 380, 6, "#1d1d22", "#e8762c")
bone("bone_mike_branco", "Boné Mike branco", "mike", 240, 5, "#f0eee6", "#1d1d22")
bone("bone_mike_vermelho", "Boné Mike vermelho", "mike", 240, 5, "#c42a33", "#f0eee6")
add("bucket_azul", "Bucket azul", "cabeca", "mangue", 140, 5, "chapeu", {"tipo": "bucket", "cor": "#2b4fa8"}, {"forma": "bucket", "cor": "#2b4fa8"})
add("bucket_semway", "Bucket SemWay bege", "cabeca", "semway", 420, 7, "chapeu", {"tipo": "bucket", "cor": "#d9c49a"}, {"forma": "bucket", "cor": "#d9c49a"}, "#c42a33")
add("touca_listrada", "Touca listrada", "cabeca", "sem", 50, 4, "chapeu", {"tipo": "touca_listrada", "cor": "#ecebe6", "cor2": "#1d1d22"}, {"forma": "touca", "cor": "#ecebe6", "cor2": "#1d1d22"})
add("touca_preta", "Touca preta", "cabeca", "sem", 45, 3, "chapeu", {"tipo": "touca_listrada", "cor": "#1d1d22", "cor2": "#1d1d22"}, {"forma": "touca", "cor": "#1d1d22"})
add("touca_mike", "Touca Mike cinza", "cabeca", "mike", 180, 4, "chapeu", {"tipo": "touca_listrada", "cor": "#7d7f88", "cor2": "#7d7f88"}, {"forma": "touca", "cor": "#7d7f88"}, "#f0eee6")
add("bandana_vermelha", "Bandana vermelha", "cabeca", "sem", 30, 3, "chapeu", {"tipo": "bandana", "cor": "#c93a3a"}, {"forma": "bandana", "cor": "#c93a3a"})
add("bandana_azul", "Bandana azul", "cabeca", "sem", 30, 3, "chapeu", {"tipo": "bandana", "cor": "#2b4fa8"}, {"forma": "bandana", "cor": "#2b4fa8"})

# ---------- óculos
for id, nome, marca, preco, est, tipo, cor, cor2 in [
    ("oculos_quadrado", "Óculos quadrado", "sem", 120, 3, "grau", "#1b1b20", None),
    ("oculos_redondo", "Óculos redondo dourado", "sem", 140, 3, "grau", "#d9a93a", None),
    ("oculos_escuro", "Óculos escuro retangular", "sem", 180, 5, "escuro", "#1b1b20", None),
    ("oculos_mike", "Óculos esportivo Mike", "mike", 420, 6, "escuro", "#c42a33", "#e8762c"),
    ("oculos_semway", "Óculos SemWay marrom", "semway", 650, 7, "escuro", "#6b3f22", "#4a2c18"),
    ("oculos_juliet", "Óculos Juliet Ciclone", "ciclone", 900, 9, "escuro", "#c9ccd4", "#3a6fd0"),
]:
    add(id, nome, "oculos", marca, preco, est, None, {"oculos": tipo}, {"forma": "oculos" if tipo == "grau" else "oculos_escuro", "cor": cor, **({"cor2": cor2} if cor2 else {})})

# ---------- pescoço: quanto mais grossa a corrente, mais óleo
for id, nome, preco, est, cor, esp, oleo, cruz in [
    ("corrente_prata_fina", "Corrente de prata fina", 180, 3, "prata", "fina", 0, False),
    ("corrente_prata", "Corrente de prata", 250, 4, "prata", "media", 1, False),
    ("corrente_prata_grossa", "Corrente de prata grossa", 1600, 8, "prata", "grossa", 3, False),
    ("corrente_ouro_fina", "Corrente de ouro fina", 900, 5, "ouro", "fina", 0, False),
    ("corrente_ouro_cruz", "Corrente de ouro com cruz", 1800, 10, "ouro", "media", 2, True),
    ("corrente_ouro_grossa", "Corrente de ouro grossa", 6500, 14, "ouro", "grossa", 4, False),
    ("corrente_ouro_pesada", "Cordão de ouro pesadão", 18000, 18, "ouro", "pesada", 6, True),
]:
    vis = {"corrente": cor, "espessura": esp}
    if cruz: vis["pingente"] = True
    add(id, nome, "pescoco", "sem", preco, est, None, vis, {"forma": "corrente_cruz" if cruz else "corrente", "cor": "#d9a93a" if cor == "ouro" else "#c9ccd4", "espessura": esp}, oleo=oleo)
add("colar_contas", "Colar de contas", "pescoco", "sem", 40, 2, None, {"corrente": "contas"}, {"forma": "colar", "cor": "#6b3f22"})

# ---------- camisa
def topo(id, nome, marca, preco, est, tipo, cor, forma="camiseta", cor2=None, padrao=None, logo=None):
    v = {"tipo": tipo, "cor": cor}
    ic = {"forma": forma, "cor": cor}
    if cor2: v["cor2"] = cor2; ic["cor2"] = cor2
    if padrao: v["padrao"] = padrao; ic["padrao"] = padrao
    add(id, nome, "camisa", marca, preco, est, "topo", v, ic, logo)
topo("camiseta_branca", "Camiseta branca", "sem", 30, 1, "camiseta", "#ecebe6")
topo("camiseta_preta", "Camiseta oversized preta", "sem", 50, 2, "camiseta", "#1d1d22")
topo("camiseta_cinza", "Camiseta cinza", "sem", 40, 1, "camiseta", "#8a8c94")
topo("regata_branca", "Regata branca", "sem", 35, 1, "regata", "#ecebe6", "regata")
topo("camiseta_listrada", "Camiseta listrada limão", "mangue", 120, 5, "camiseta", "#b6e23a", cor2="#5a8a1c", padrao="listras")
topo("camiseta_tiedye", "Camiseta tie-dye", "mangue", 150, 5, "camiseta", "#e8762c", cor2="#2b5fa8", padrao="patchwork")
topo("camisa_social", "Camisa social branca", "sem", 140, 3, "camisa", "#eef0f2", "camisa")
topo("polo_kebrada", "Camisa polo Kebrada", "kebrada", 180, 4, "camiseta", "#2f6b4f", "camisa_time", cor2="#f0eee6", padrao="gola")
topo("camisa_rubro_negra", "Camisa de time rubro-negra", "sem", 150, 6, "camiseta", "#b0222c", "camisa_time", "#141418", "listras_largas")
topo("camisa_tricolor", "Camisa de time tricolor", "sem", 160, 6, "camiseta", "#c42a33", "camisa_time", "#ecebe6", "listras_largas")
topo("camisa_amarelinha", "Camisa amarelinha", "sem", 180, 6, "camiseta", "#f2d03a", "camisa_time", "#2f8a4f", "gola")
topo("camisa_inglesa", "Camisa de time branca", "sem", 150, 5, "camiseta", "#f0eee6", "camisa_time", "#2b3f8a", "gola")
topo("regata_basquete", "Regata de basquete Mike", "mike", 260, 7, "regata", "#c93a3a", "regata", "#f0eee6", "numero", "#f0eee6")
topo("regata_mike", "Regata Mike azul", "mike", 200, 5, "regata", "#2b5fa8", "regata", logo="#f0eee6")
topo("camiseta_mike_preta", "Camiseta Mike preta", "mike", 220, 5, "camiseta", "#1d1d22", logo="#f0eee6")
topo("camiseta_mike_branca", "Camiseta Mike branca", "mike", 220, 5, "camiseta", "#f0eee6", logo="#1d1d22")
topo("camiseta_mike_vermelha", "Camiseta Mike vermelha", "mike", 230, 5, "camiseta", "#c42a33", logo="#f0eee6")
topo("camiseta_senway", "Camiseta SemWay preta", "semway", 380, 8, "camiseta", "#1d1d22", logo="#e6c04a")
topo("camiseta_semway_verde", "Camiseta SemWay verde", "semway", 360, 7, "camiseta", "#2f8a4f", logo="#e8762c")
topo("camiseta_semway_branca", "Camiseta SemWay branca", "semway", 360, 7, "camiseta", "#f0eee6", logo="#c42a33")
topo("camiseta_semway_azul", "Camiseta SemWay azul", "semway", 380, 7, "camiseta", "#2b4fa8", logo="#f0c419")
topo("camiseta_ciclone", "Camiseta Ciclone branca", "ciclone", 520, 9, "camiseta", "#f0eee6", logo="#2b5fa8")
topo("camiseta_ciclone_azul", "Camiseta Ciclone azul", "ciclone", 540, 9, "camiseta", "#2b5fa8", logo="#f0eee6")
topo("camiseta_ciclone_amarela", "Camiseta Ciclone amarela", "ciclone", 560, 9, "camiseta", "#f0c419", logo="#1d1d22")
topo("regata_ciclone", "Regata Ciclone", "ciclone", 480, 8, "regata", "#f0eee6", "regata", logo="#2b5fa8")

# ---------- jaqueta
def jaq(id, nome, marca, preco, est, tipo, cor, forma, cor2=None, padrao=None, logo=None):
    v = {"tipo": tipo, "cor": cor}
    ic = {"forma": forma, "cor": cor}
    if cor2: v["cor2"] = cor2; ic["cor2"] = cor2
    if padrao: ic["padrao"] = padrao
    add(id, nome, "jaqueta", marca, preco, est, "jaqueta", v, ic, logo)
jaq("moletom_capuz", "Moletom com capuz cinza", "sem", 160, 4, "moletom", "#6b6e78", "moletom")
jaq("moletom_azul", "Moletom azul Kebrada", "kebrada", 260, 6, "moletom", "#2c3a8f", "moletom", "#d9d9d9")
jaq("moletom_mike", "Moletom Mike preto", "mike", 380, 6, "moletom", "#1d1d22", "moletom", logo="#f0eee6")
jaq("moletom_semway", "Moletom SemWay verde", "semway", 620, 8, "moletom", "#2f6b4f", "moletom", logo="#f0c419")
jaq("moletom_ciclone", "Moletom Ciclone cinza", "ciclone", 950, 10, "moletom", "#8a8c94", "moletom", logo="#2b5fa8")
jaq("bomber_preta", "Jaqueta bomber preta", "kebrada", 380, 8, "bomber", "#22232a", "jaqueta")
jaq("bomber_verde", "Jaqueta bomber verde militar", "kebrada", 400, 8, "bomber", "#4b5a33", "jaqueta")
jaq("jaqueta_jeans", "Jaqueta jeans", "sem", 260, 6, "bomber", "#3a5a9a", "jaqueta")
jaq("cortavento_azul", "Corta-vento SemWay azul e branco", "semway", 900, 10, "cortavento", "#2b5fd0", "jaqueta", "#f0eee6", "blocos", "#2f8a4f")
jaq("cortavento_mike", "Corta-vento Mike vermelho e preto", "mike", 450, 7, "cortavento", "#c42a33", "jaqueta", "#1d1d22", "blocos", "#f0eee6")
jaq("cortavento_amarelo", "Corta-vento Ciclone amarelo", "ciclone", 1100, 11, "cortavento", "#f0c419", "jaqueta", "#f0c419", logo="#1d1d22")
jaq("puffer_preta", "Puffer Ciclone preta", "ciclone", 1800, 13, "puffer", "#1d1e24", "puffer", logo="#f0eee6")
jaq("puffer_vermelha", "Puffer Ciclone vermelha", "ciclone", 1900, 14, "puffer", "#b0222c", "puffer", logo="#f0eee6")
jaq("puffer_branca", "Puffer SemWay branca e cinza", "semway", 1300, 12, "puffer", "#eeece6", "puffer", "#7d7f88", logo="#c42a33")
jaq("college_vermelha", "Jaqueta college vermelha", "kebrada", 520, 10, "college", "#b0222c", "jaqueta", "#1d1d22", "mangas")
jaq("college_azul", "Jaqueta college azul", "mangue", 480, 9, "college", "#2b3f8a", "jaqueta", "#f0eee6", "mangas")
jaq("couro_preta", "Jaqueta de couro preta", "sem", 700, 9, "couro", "#1b1b20", "jaqueta", padrao="couro")
jaq("couro_marrom", "Jaqueta de couro marrom", "sem", 750, 9, "couro", "#5a3420", "jaqueta", padrao="couro")

# ---------- calça
def baixo(id, nome, marca, preco, est, tipo, cor, forma, cor2=None, padrao=None, logo=None, icpad=None):
    v = {"tipo": tipo, "cor": cor}
    ic = {"forma": forma, "cor": cor}
    if cor2: v["cor2"] = cor2; ic["cor2"] = cor2
    if padrao: v["padrao"] = padrao; ic["padrao"] = padrao
    if icpad: ic["padrao"] = icpad
    add(id, nome, "calca", marca, preco, est, "baixo", v, ic, logo)
baixo("jeans_largo", "Calça jeans larga", "sem", 120, 2, "calca", "#2b3a66", "calca")
baixo("jeans_claro", "Calça jeans clara", "sem", 130, 3, "calca", "#7d9cc8", "calca")
baixo("jeans_preto_liso", "Calça jeans preta", "sem", 140, 3, "calca", "#1d1d22", "calca")
baixo("jeans_preto", "Calça preta estampada", "kebrada", 240, 6, "calca", "#1d1d22", "calca", "#6a6a72", "tribal")
baixo("calca_tactel_preta", "Calça de tactel preta", "sem", 120, 3, "moletom", "#1d1d22", "calca")
baixo("moletom_faixa", "Calça de moletom SemWay cinza", "semway", 520, 7, "moletom", "#6b6e78", "calca", "#eeece6", "faixa", "#2f8a4f")
baixo("moletom_semway_verde", "Calça de moletom SemWay verde", "semway", 540, 7, "moletom", "#2f6b4f", "calca", "#eeece6", "faixa", "#f0c419")
baixo("calca_moletom_mike", "Calça de moletom Mike preta", "mike", 320, 6, "moletom", "#1d1d22", "calca", "#eeece6", "faixa", "#f0eee6")
baixo("calca_ciclone", "Calça de moletom Ciclone vermelha", "ciclone", 850, 10, "moletom", "#c42a33", "calca", "#f0eee6", "faixa", "#f0eee6")
baixo("cargo_bege", "Calça cargo bege", "kebrada", 220, 5, "cargo", "#c8a26c", "calca", icpad="cargo")
baixo("cargo_preta", "Calça cargo preta", "kebrada", 240, 5, "cargo", "#26272d", "calca", icpad="cargo")
baixo("cargo_verde", "Calça cargo verde", "kebrada", 240, 5, "cargo", "#4b5a33", "calca", icpad="cargo")
baixo("jardineira", "Jardineira jeans", "kebrada", 300, 7, "jardineira", "#3a5a9a", "jardineira")
baixo("bermuda_tactel", "Bermuda tactel azul", "sem", 60, 2, "bermuda", "#2f6b9a", "bermuda")
baixo("bermuda_bege", "Bermuda bege", "sem", 80, 2, "bermuda", "#c8a26c", "bermuda")
baixo("bermuda_jeans", "Bermuda jeans", "sem", 90, 2, "bermuda", "#3a5a9a", "bermuda")
baixo("bermuda_estampada", "Bermuda estampada", "mangue", 140, 5, "bermuda", "#c8402c", "bermuda", "#e0b23a", "patchwork")
baixo("bermuda_semway", "Bermuda SemWay estampada", "semway", 380, 6, "bermuda", "#2f8a4f", "bermuda", "#e8762c", "patchwork", "#f0c419")
baixo("short_basquete", "Short de basquete Mike", "mike", 220, 4, "bermuda", "#c42a33", "bermuda", "#f0eee6", "faixa", "#f0eee6")
baixo("bermuda_mike", "Bermuda Mike preta", "mike", 200, 4, "bermuda", "#1d1d22", "bermuda", "#f0eee6", "faixa", "#f0eee6")
baixo("bermuda_ciclone", "Bermuda Ciclone azul", "ciclone", 480, 7, "bermuda", "#2b5fa8", "bermuda", "#f0eee6", "faixa", "#f0eee6")
baixo("tactel_ciclone", "Bermuda tactel Ciclone amarela", "ciclone", 420, 7, "bermuda", "#f0c419", "bermuda", "#1d1d22", "faixa", "#1d1d22")

# ---------- tênis
def ten(id, nome, marca, preco, est, tipo, cor, sola, forma, cor2=None, logo=None, oleo=None):
    v = {"tipo": tipo, "cor": cor, "sola": sola}
    ic = {"forma": forma, "cor": cor}
    if cor2: v["cor2"] = cor2; ic["cor2"] = cor2
    add(id, nome, "tenis", marca, preco, est, "calcado", v, ic, logo, oleo)
ten("chinelo", "Chinelo de dedo", "sem", 25, 0, "chinelo", "#2b5fa8", "#eeeae2", "chinelo")
ten("chinelo_mike", "Slide Mike", "mike", 180, 4, "chinelo", "#1d1d22", "#1d1d22", "chinelo", logo="#f0eee6")
ten("chinelo_ciclone", "Slide Ciclone", "ciclone", 380, 5, "chinelo", "#2b5fa8", "#eeeae2", "chinelo", logo="#f0eee6")
ten("tenis_branco", "Tênis branco básico", "sem", 120, 2, "tenis", "#f0efe9", "#eeeae2", "tenis")
ten("tenis_preto", "Tênis preto básico", "sem", 130, 2, "tenis", "#1d1d22", "#eeeae2", "tenis")
ten("coturno", "Coturno preto", "sem", 280, 4, "coturno", "#18171b", "#7a5532", "coturno", "#7a5532")
ten("coturno_marrom", "Coturno marrom", "sem", 300, 4, "coturno", "#5a3420", "#3a2a1a", "coturno", "#3a2a1a")
ten("cano_alto_branco", "Cano alto Mike branco e vermelho", "mike", 900, 9, "cano", "#f0efe9", "#eeeae2", "cano", "#c42a33", "#1d1d22")
ten("cano_alto_preto", "Cano alto Kebrada preto e vermelho", "kebrada", 950, 10, "cano", "#1d1d22", "#c42a33", "cano", "#c42a33")
ten("cano_semway", "Cano alto SemWay bege", "semway", 1100, 10, "cano", "#d9c49a", "#eeeae2", "cano", "#2f8a4f", "#2f8a4f")
ten("runner_mike", "Tênis de bolha Mike", "mike", 950, 10, "runner", "#f0efe9", "#eeeae2", "runner", "#1d1d22", "#1d1d22")
ten("runner_bolha", "Tênis de bolha SemWay cinza", "semway", 1400, 11, "runner", "#b9bcc4", "#eeeae2", "runner", "#c42a33", "#c42a33")
ten("runner_ciclone", "Tênis de corrida Ciclone", "ciclone", 1600, 12, "runner", "#f0c419", "#1d1d22", "runner", "#1d1d22", "#1d1d22")
ten("molinha_azul", "Molinha Mike azul", "mike", 1200, 11, "molinha", "#2b4fa8", "#1d1d22", "molinha", "#9ad0f0", "#f0eee6")
ten("molinha", "Molinha Ciclone preta e amarela", "ciclone", 2200, 14, "molinha", "#1d1d22", "#1d1d22", "molinha", "#f0c419", "#f0c419", oleo=1)

# ---------- relógio
for id, nome, marca, preco, est, cor, oleo in [
    ("relogio_digital_preto", "Relógio digital preto", "sem", 100, 2, "#26272d", 0),
    ("relogio_digital", "Relógio digital verde", "sem", 120, 3, "#2f8a4f", 0),
    ("relogio_couro", "Relógio de couro", "sem", 450, 4, "#6b3f22", 0),
    ("relogio_mike", "Relógio esportivo Mike", "mike", 380, 4, "#c42a33", 0),
    ("relogio_prata", "Relógio de prata", "sem", 900, 6, "#c9ccd4", 0),
    ("relogio_ciclone", "Relógio Ciclone", "ciclone", 1500, 8, "#2b5fa8", 0),
    ("relogio_ouro", "Relógio dourado", "sem", 2500, 9, "#d9a93a", 0),
    ("relogio_cravejado", "Relógio cravejado (gelado)", "sem", 12000, 14, "#e6f2ff", 3),
]:
    add(id, nome, "relogio", marca, preco, est, None, {"relogio": cor}, {"forma": "relogio", "cor": cor}, oleo=oleo)

# ---------- anel
for id, nome, preco, est, cor, oleo in [
    ("anel_prata", "Anel de prata", 150, 2, "#c9ccd4", 0),
    ("anel_prata_grosso", "Anel de prata grosso", 500, 4, "#c9ccd4", 0),
    ("anel_ouro", "Anel de ouro", 1200, 6, "#d9a93a", 0),
    ("anel_cravejado", "Anel cravejado", 7000, 10, "#e6f2ff", 2),
]:
    add(id, nome, "anel", "sem", preco, est, None, {"anel": cor}, {"forma": "anel", "cor": cor}, oleo=oleo)

# ---------- bolsa
for id, nome, marca, preco, est, tipo, cor, logo in [
    ("bolsa_preta", "Bolsa transversal preta", "sem", 90, 3, "transversal", "#1d1d22", None),
    ("bolsa_kebrada", "Bolsa transversal Kebrada", "kebrada", 180, 4, "transversal", "#c42a33", None),
    ("pochete_mike", "Pochete Mike", "mike", 220, 4, "pochete", "#1d1d22", "#f0eee6"),
    ("pochete_senway", "Pochete SemWay", "semway", 380, 5, "pochete", "#2b5fa8", "#f0c419"),
    ("bolsa_semway", "Bolsa transversal SemWay", "semway", 520, 6, "transversal", "#2f6b4f", "#f0c419"),
    ("bolsa_ciclone", "Bolsa transversal Ciclone", "ciclone", 650, 7, "transversal", "#f0c419", "#1d1d22"),
]:
    ic = {"forma": "pochete" if tipo == "pochete" else "bolsa", "cor": cor}
    v = {"bolsa": {"tipo": tipo, "cor": cor}}
    if logo: v["bolsa"]["logo"] = {"marca": marca, "cor": logo}; ic["logo"] = logo
    it = {"id": id, "nome": nome, "slot": "lado", "marca": marca, "preco": preco, "estilo": est, "visual": v, "icone": ic}
    ITENS.append(it)

ids = [i["id"] for i in ITENS]
assert len(ids) == len(set(ids)), "id repetido"
dados = {
    "slots": SLOTS, "marcas": MARCAS, "itens": ITENS,
    "inicial": ["camiseta_branca", "jeans_largo", "chinelo"],
    "estilo_respeito_divisor": 300, "estilo_role_divisor": 6,
    "escama_estilo_min": 50, "escama_oleo_min": 8,
}
def linha(x): return json.dumps(x, ensure_ascii=False, separators=(", ", ": "))
out = "{\n"
out += '  "slots": [\n' + ",\n".join("    " + linha(s) for s in SLOTS) + "\n  ],\n"
out += '  "marcas": {\n' + ",\n".join(f'    "{k}": {linha(v)}' for k, v in MARCAS.items()) + "\n  },\n"
out += '  "itens": [\n' + ",\n".join("    " + linha(i) for i in ITENS) + "\n  ],\n"
out += f'  "inicial": {linha(dados["inicial"])},\n  "estilo_respeito_divisor": 300,\n  "estilo_role_divisor": 6,\n  "escama_estilo_min": 50,\n  "escama_oleo_min": 8\n}}\n'
json.loads(out)
open(sys.argv[1], "w", encoding="utf-8").write(out)
from collections import Counter
print(len(ITENS), "peças", dict(Counter(i["slot"] for i in ITENS)), dict(Counter(i["marca"] for i in ITENS)))
