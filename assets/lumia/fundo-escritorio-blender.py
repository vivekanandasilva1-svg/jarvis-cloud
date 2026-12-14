# Escritorio corporativo moderno ao entardecer (fundo do palco da Lumia). Cycles + GPU. Uso:
#   blender -b -P escritorio.py -- <saida.png> <largura> <altura> <amostras>
import bpy, math, random, sys

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SAIDA = args[0] if args else 'prev.png'
LARG = int(args[1]) if len(args) > 1 else 900
ALT = int(args[2]) if len(args) > 2 else 675
AMOSTRAS = int(args[3]) if len(args) > 3 else 32
random.seed(11)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materiais ----------
def mat(nome, cor, rug=0.5, met=0.0, emi=None, forca=0.0, alfa=1.0, coat=0.0):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*cor, 1)
    b.inputs['Roughness'].default_value = rug
    b.inputs['Metallic'].default_value = met
    if coat: b.inputs['Coat Weight'].default_value = coat
    if emi:
        b.inputs['Emission Color'].default_value = (*emi, 1)
        b.inputs['Emission Strength'].default_value = forca
    return m

M = {
    'piso': mat('piso', (0.16, 0.15, 0.15), 0.14, 0.0, coat=1.0),
    'teto': mat('teto', (0.42, 0.42, 0.44), 0.6),
    'parede': mat('parede', (0.05, 0.05, 0.06), 0.55),
    'madeira': mat('madeira', (0.30, 0.17, 0.08), 0.4),
    'mesa': mat('mesa', (0.93, 0.92, 0.9), 0.3),
    'metal': mat('metal', (0.08, 0.08, 0.09), 0.3, 0.9),
    'cadeira': mat('cadeira', (0.07, 0.07, 0.08), 0.6),
    'vaso': mat('vaso', (0.85, 0.84, 0.8), 0.5),
    'folha': mat('folha', (0.06, 0.28, 0.1), 0.6),
    'luz': mat('luz', (1, 0.9, 0.75), 0.5, emi=(1.0, 0.82, 0.58), forca=5),
    'luzfria': mat('luzfria', (0.8, 0.9, 1), 0.5, emi=(0.7, 0.85, 1.0), forca=8),
    'tela1': mat('tela1', (0.1, 0.1, 0.1), 0.2, emi=(0.45, 0.72, 1.0), forca=2.6),
    'tela2': mat('tela2', (0.1, 0.1, 0.1), 0.2, emi=(1.0, 0.8, 0.45), forca=2.2),
    'tela3': mat('tela3', (0.1, 0.1, 0.1), 0.2, emi=(0.85, 0.9, 1.0), forca=2.8),
    'ouro': mat('ouro', (1, 0.78, 0.3), 0.3, 0.0, emi=(1.0, 0.72, 0.22), forca=9),
    'predio': mat('predio', (0.04, 0.05, 0.07), 0.5),
}

def caixa(nome, loc, dim, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = nome; o.scale = dim
    o.data.materials.append(M[m] if isinstance(m, str) else m)
    return o

def cilindro(nome, loc, r, h, m, verts=24):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts)
    o = bpy.context.active_object; o.name = nome
    o.data.materials.append(M[m])
    return o

def esfera(nome, loc, r, m, esc=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=loc, subdivisions=3)
    o = bpy.context.active_object; o.name = nome; o.scale = esc
    o.data.materials.append(M[m])
    return o

# ---------- estrutura ----------
LARGURA = 24; COMPR = 70
caixa('piso', (0, 18, -0.05), (LARGURA, COMPR, 0.1), 'piso')
caixa('teto', (0, 18, 3.55), (LARGURA, COMPR, 0.1), 'teto')
caixa('parede_fundo', (0, 40, 1.75), (LARGURA, 0.2, 3.6), 'parede')
caixa('parede_dir', (12, 18, 1.75), (0.2, COMPR, 3.6), 'madeira')
# ripas de madeira na parede direita
for i in range(0, 70, 1):
    y = -16 + i
    caixa(f'ripa{i}', (11.88, y, 1.75), (0.06, 0.45, 3.5), mat(f'rip{i}', (0.42 + (i % 3) * 0.03, 0.26, 0.14), 0.35))
# fachada de vidro a esquerda: so os montantes (o vidro some, a cidade aparece)
for i in range(-14, 48, 3):
    caixa(f'mont{i}', (-12, i, 1.75), (0.14, 0.2, 3.6), 'metal')
caixa('viga_topo', (-12, 18, 3.45), (0.2, COMPR, 0.2), 'metal')
caixa('rodape', (-12, 18, 0.08), (0.2, COMPR, 0.16), 'metal')

# logo hexagonal dourada no fundo (alusao ao simbolo da Lumia)
for k, (r, esp) in enumerate([(2.3, 0.18), (1.55, 0.12)]):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=esp, location=(0, 39.8, 2.0), rotation=(math.radians(90), 0, math.radians(30)), vertices=6)
    h = bpy.context.active_object; h.name = f'hex{k}'
    h.data.materials.append(M['ouro'])
    bpy.ops.mesh.primitive_cylinder_add(radius=r - esp * 1.2, depth=esp * 1.6, location=(0, 39.78, 2.0), rotation=(math.radians(90), 0, math.radians(30)), vertices=6)
    c = bpy.context.active_object; c.name = f'hexfuro{k}'; c.data.materials.append(M['parede'])

# ---------- luzes de teto (faixas) ----------
for x in (-7, -2.5, 2.5, 7):
    caixa(f'led{x}', (x, 18, 3.47), (0.28, 62, 0.04), 'luz')
    for y in (0, 10, 20, 30):
        bpy.ops.object.light_add(type='AREA', location=(x, y, 3.3))
        l = bpy.context.active_object; l.data.shape = 'RECTANGLE'; l.data.size = 0.6; l.data.size_y = 8
        l.data.energy = 300; l.data.color = (1.0, 0.86, 0.68)
        l.rotation_euler = (math.radians(180), 0, 0)

for x in (-3.0, 3.0):
    caixa(f'balizador{x}', (x, 18, 0.015), (0.05, 62, 0.03), 'ouro')
# ---------- postos de trabalho ----------
def posto(x, y, lado):
    # lado = +1 (direita) / -1 (esquerda, de frente pra janela)
    caixa('tampo', (x, y, 0.74), (3.4, 1.5, 0.05), 'mesa')
    for dx in (-1.6, 1.6):
        for dy in (-0.65, 0.65):
            caixa('perna', (x + dx, y + dy, 0.36), (0.05, 0.05, 0.72), 'metal')
    for i, dx in enumerate((-0.85, 0.85)):
        cor = ['tela1', 'tela2', 'tela3'][random.randint(0, 2)]
        caixa('tela', (x + dx, y - 0.15, 1.15), (0.78, 0.03, 0.44), cor, rot=(0, 0, math.radians(random.uniform(-6, 6))))
        caixa('base', (x + dx, y - 0.1, 0.8), (0.18, 0.12, 0.05), 'metal')
        caixa('haste', (x + dx, y - 0.1, 0.9), (0.04, 0.04, 0.2), 'metal')
        # cadeira
        cx, cy = x + dx, y + 1.05 * lado * 0 + (0.95)
        cilindro('assento', (cx, cy, 0.5), 0.26, 0.08, 'cadeira')
        caixa('encosto', (cx, cy + 0.22, 0.85), (0.5, 0.08, 0.5), 'cadeira')
        cilindro('coluna', (cx, cy, 0.25), 0.04, 0.5, 'metal', 10)
    caixa('notebook', (x + 0.0, y + 0.1, 0.8), (0.34, 0.24, 0.02), 'metal')
    esfera('caneca', (x + 1.3, y + 0.2, 0.82), 0.05, 'vaso')

for y in range(2, 38, 6):
    posto(6.2, y, 1); posto(6.2, y + 2.6, 1)
    posto(-6.4, y, -1); posto(-6.4, y + 2.6, -1)

# plantas no limite do corredor
def planta(x, y, esc=1.0):
    cilindro('vaso', (x, y, 0.35 * esc), 0.30 * esc, 0.7 * esc, 'vaso')
    for k in range(26):
        ang = random.uniform(0, 6.283); incl = random.uniform(0.25, 1.0); comp = random.uniform(0.45, 0.9) * esc
        cx = x + math.cos(ang) * comp * 0.38 * incl; cy = y + math.sin(ang) * comp * 0.38 * incl
        bpy.ops.mesh.primitive_ico_sphere_add(radius=1, location=(cx, cy, 0.8 * esc + comp * 0.55 * (1.15 - incl)), subdivisions=2)
        f = bpy.context.active_object; f.name = 'folha'
        f.scale = (0.07 * esc, comp * 0.5, 0.015 * esc)
        f.rotation_euler = (math.radians(-25 - incl * 40), 0, ang + 1.5708)
        f.data.materials.append(M['folha'])
for y in (-6, 6, 14, 22, 30):
    planta(3.4, y + 1.2, 1.1); planta(-3.6, y - 1.0, 1.0)

# pendentes sobre as mesas
for y in range(2, 38, 6):
    for x in (6.2, -6.4):
        cilindro('cabo', (x, y + 1.3, 3.0), 0.01, 1.0, 'metal', 6)
        cilindro('pendente', (x, y + 1.3, 2.45), 0.32, 0.18, 'luz', 24)

# ---------- cidade ao entardecer (atras da fachada de vidro) ----------
janelas = bpy.data.materials.new('janelas'); janelas.use_nodes = True
nt = janelas.node_tree; nodes = nt.nodes; links = nt.links
for n in list(nodes): nodes.remove(n)
saida = nodes.new('ShaderNodeOutputMaterial')
em = nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 5
mix = nodes.new('ShaderNodeMixShader')
escuro = nodes.new('ShaderNodeBsdfDiffuse'); escuro.inputs['Color'].default_value = (0.02, 0.03, 0.05, 1)
tex = nodes.new('ShaderNodeTexBrick'); tex.inputs['Scale'].default_value = 14; tex.inputs['Mortar Size'].default_value = 0.2; tex.inputs['Brick Width'].default_value = 0.5; tex.inputs['Row Height'].default_value = 0.25
ruido = nodes.new('ShaderNodeTexNoise'); ruido.inputs['Scale'].default_value = 40
rampa = nodes.new('ShaderNodeValToRGB'); rampa.color_ramp.elements[0].position = 0.64; rampa.color_ramp.elements[1].position = 0.68
mult = nodes.new('ShaderNodeMath'); mult.operation = 'MULTIPLY'
em.inputs['Color'].default_value = (1.0, 0.78, 0.46, 1)
links.new(ruido.outputs['Fac'], rampa.inputs['Fac'])
links.new(tex.outputs['Fac'], mult.inputs[0]); links.new(rampa.outputs['Color'], mult.inputs[1])
links.new(mult.outputs['Value'], mix.inputs['Fac'])
links.new(escuro.outputs['BSDF'], mix.inputs[1]); links.new(em.outputs['Emission'], mix.inputs[2])
links.new(mix.outputs['Shader'], saida.inputs['Surface'])
for i in range(70):
    x = random.uniform(-70, -26); y = random.uniform(-25, 90)
    alt = random.uniform(12, 55); lar = random.uniform(5, 10); prof = random.uniform(5, 10)
    caixa(f'predio{i}', (x, y, alt / 2), (lar, prof, alt), janelas)

# ---------- mundo: ceu do entardecer ----------
mundo = bpy.data.worlds.new('mundo'); scene.world = mundo; mundo.use_nodes = True
mn = mundo.node_tree.nodes
ceu = mn.new('ShaderNodeTexSky')
ceu.sky_type = 'MULTIPLE_SCATTERING'
for k, v in (('sun_elevation', math.radians(2.0)), ('sun_rotation', math.radians(250)), ('air_density', 1.4), ('aerosol_density', 2.2), ('dust_density', 2.2), ('altitude', 0)):
    if hasattr(ceu, k):
        try: setattr(ceu, k, v)
        except Exception as e: print('sky attr', k, e)
fundo = mn['Background']; fundo.inputs['Strength'].default_value = 0.8
mundo.node_tree.links.new(ceu.outputs['Color'], fundo.inputs['Color'])

# ---------- camera ----------
bpy.ops.object.camera_add(location=(0.6, -11.0, 1.62), rotation=(math.radians(89.2), 0, math.radians(0.8)))
cam = bpy.context.active_object; scene.camera = cam
cam.data.lens = 24; cam.data.sensor_width = 36
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 9; cam.data.dof.aperture_fstop = 1.2

# ---------- render ----------
scene.render.engine = 'CYCLES'
scene.render.resolution_x = LARG; scene.render.resolution_y = ALT; scene.render.resolution_percentage = 100
scene.cycles.samples = AMOSTRAS
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.view_settings.view_transform = 'AgX'
try: scene.view_settings.look = 'AgX - Medium High Contrast'
except Exception: pass
scene.view_settings.exposure = -0.15
prefs = bpy.context.preferences.addons['cycles'].preferences
try:
    for tipo in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = tipo; prefs.get_devices()
            if any(d.type == tipo for d in prefs.devices): break
        except Exception: continue
    for d in prefs.devices: d.use = True
    scene.cycles.device = 'GPU'
except Exception as e:
    print('GPU indisponivel, usando CPU:', e)
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = SAIDA
bpy.ops.render.render(write_still=True)
print('RENDER_OK', SAIDA)
