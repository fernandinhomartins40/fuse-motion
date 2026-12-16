# Vetoriza o símbolo da logo oficial (web/src/assets/logo.png) e recorta o nome. Rode de novo se a logo mudar.
import cv2, numpy as np
a = cv2.imread('../web/src/assets/logo.png', cv2.IMREAD_UNCHANGED)[:, :, 3]
cv2.imwrite('public/nome.png', np.dstack([np.full_like(a[:, 186:], 255)] * 3 + [a[:, 186:]]))
g = cv2.GaussianBlur(cv2.resize(a[:, :186], None, fx=8, fy=8, interpolation=cv2.INTER_CUBIC), (0, 0), 3)
cs = sorted((c for c in cv2.findContours((g > 127).astype('uint8'), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0] if cv2.contourArea(c) > 5000), key=lambda c: c[:, 0, 1].mean())
assert len(cs) == 2
k = 50 / 180 / 8
pts = [[[round(float(x) * k, 2), round(float(y) * k + 1.3, 2)] for x, y in cv2.approxPolyDP(c, 2.0, True)[:, 0]] for c in cs]
print([len(p) for p in pts])
open('src/logo.ts', 'w', encoding='utf8', newline='\n').write(f'// Gerado por logo.py a partir da logo oficial. Não editar.\nexport const CONTORNOS: [number, number][][] = {pts};\n')
