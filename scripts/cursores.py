# Desenha os cursores da prévia do Estúdio (web/src/assets/cursores/<cor>.png). Rode de novo para mudar as cores.
# Seta clássica, fina e nítida: contorno branco, face em degradê com brilho de vidro e sombra curta. A ponta fica em (12, 8).
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

CORES = {"claude": "#E8734A", "codex": "#10A37F", "antigravity": "#3B82F6", "rosa": "#EC4899", "ciano": "#06B6D4", "lima": "#C6FF00"}
S = 8  # desenha 8x maior e reduz: borda lisa
TAM = 96
SETA = [(0, 0), (0, 22), (5.2, 17), (8.8, 25.2), (12.4, 23.6), (8.9, 15.6), (16, 15.6)]
ESCALA = 2.6
saida = Path(__file__).resolve().parent.parent / "web" / "src" / "assets" / "cursores"
saida.mkdir(parents=True, exist_ok=True)

def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def mistura(a, b, t): return tuple(round(x + (y - x) * t) for x, y in zip(a, b))
def pts(dx=0, dy=0): return [((x * ESCALA + 12 + dx) * S, (y * ESCALA + 8 + dy) * S) for x, y in SETA]

for nome, hexa in CORES.items():
    c = rgb(hexa)
    W = TAM * S
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    # Sombra curta e macia, como de um cursor de sistema.
    sombra = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).polygon(pts(2.2, 3), fill=(0, 0, 0, 120))
    img = Image.alpha_composite(img, sombra.filter(ImageFilter.GaussianBlur(3 * S)))
    # Contorno branco: a seta inteira em branco, um pouco maior por baixo da face.
    contorno = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    ImageDraw.Draw(contorno).line(pts() + [pts()[0]], fill=(255, 255, 255, 255), width=int(5.5 * S), joint="curve")
    ImageDraw.Draw(contorno).polygon(pts(), fill=(255, 255, 255, 255))
    img = Image.alpha_composite(img, contorno)
    # Face em degradê diagonal: clara na ponta, a cor no meio, um pouco mais escura no rabo.
    face = Image.new("RGBA", (W, W))
    fd = ImageDraw.Draw(face)
    for y in range(W):
        t = y / W
        fd.line([(0, y), (W, y)], fill=mistura(mistura(c, (255, 255, 255), 0.28), mistura(c, (0, 0, 0), 0.18), min(1, max(0, (t - 0.08) * 2.4))) + (255,))
    mascara = Image.new("L", (W, W), 0)
    ImageDraw.Draw(mascara).polygon(pts(), fill=255)
    img.paste(face, (0, 0), mascara)
    # Brilho de vidro na metade de cima da face.
    brilho = Image.new("L", (W, W), 0)
    ImageDraw.Draw(brilho).polygon([pts()[0], pts()[1], ((0.3 * ESCALA + 12) * S, (12 * ESCALA + 8) * S), ((9 * ESCALA + 12) * S, (9 * ESCALA + 8) * S)], fill=70)
    branco = Image.new("RGBA", (W, W), (255, 255, 255, 255))
    img.paste(branco, (0, 0), Image.composite(brilho, Image.new("L", (W, W), 0), mascara).filter(ImageFilter.GaussianBlur(2 * S)))
    img.resize((TAM, TAM), Image.LANCZOS).save(saida / f"{nome}.png", optimize=True)
    print("ok", nome)
