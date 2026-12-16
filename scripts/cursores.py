# Desenha os cursores 3D da prévia do Estúdio (web/src/assets/cursores/<cor>.png). Rode de novo para mudar as cores.
# Seta com volume: lateral escura deslocada, face em degradê, brilho na borda de cima e sombra suave.
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

CORES = {"claude": "#E07A52", "codex": "#19C37D", "antigravity": "#4C8DFF", "rosa": "#FF4FD8", "ciano": "#37D7FF", "lima": "#C6FF00"}
S = 8  # desenha 8x maior e reduz: borda lisa
TAM = 112
SETA = [(0, 0), (0, 70), (17, 54), (29, 81), (42, 75), (30, 49), (53, 49)]  # ponta em (0, 0)
saida = Path(__file__).resolve().parent.parent / "web" / "src" / "assets" / "cursores"
saida.mkdir(parents=True, exist_ok=True)

def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def mistura(a, b, t): return tuple(round(x + (y - x) * t) for x, y in zip(a, b))
def pts(dx, dy, e=1.0): return [((x * e + 14 + dx) * S, (y * e + 10 + dy) * S) for x, y in SETA]

for nome, hexa in CORES.items():
    c = rgb(hexa)
    W = TAM * S
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    sombra = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).polygon(pts(7, 9), fill=(0, 0, 0, 150))
    img = Image.alpha_composite(img, sombra.filter(ImageFilter.GaussianBlur(6 * S)))
    # Volume: várias camadas da lateral, da mais funda (escura) para a face.
    d = ImageDraw.Draw(img)
    for i in range(6, 0, -1):
        d.polygon(pts(i * 0.8, i * 0.9), fill=mistura(c, (0, 0, 0), 0.55 - i * 0.03) + (255,))
    # Face em degradê vertical, recortada pela seta.
    face = Image.new("RGBA", (W, W))
    fd = ImageDraw.Draw(face)
    for y in range(W):
        t = y / W
        fd.line([(0, y), (W, y)], fill=mistura(mistura(c, (255, 255, 255), 0.45), mistura(c, (0, 0, 0), 0.15), min(1, t * 1.6)) + (255,))
    mascara = Image.new("L", (W, W), 0)
    ImageDraw.Draw(mascara).polygon(pts(0, 0), fill=255)
    img.paste(face, (0, 0), mascara)
    # Contorno claro fino e brilho na aresta de cima.
    d = ImageDraw.Draw(img)
    d.line(pts(0, 0) + [pts(0, 0)[0]], fill=(255, 255, 255, 235), width=int(2.2 * S), joint="curve")
    brilho = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    ImageDraw.Draw(brilho).line([pts(0, 0)[1], pts(0, 0)[0], pts(0, 0)[6]], fill=(255, 255, 255, 200), width=int(4 * S))
    img = Image.alpha_composite(img, brilho.filter(ImageFilter.GaussianBlur(1.5 * S)))
    img.resize((TAM, TAM), Image.LANCZOS).save(saida / f"{nome}.png", optimize=True)
    print("ok", nome)
