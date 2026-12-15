# Fontes locais

O livro carrega as fontes daqui via `@font-face` (ver `src/css/estilos.css`).
Coloque os arquivos nesta pasta exatamente com estes nomes:

| Arquivo esperado | Fonte | Onde obter |
|---|---|---|
| `DMSerifDisplay-Regular.ttf` | DM Serif Display (títulos e capa) | Google Fonts — https://fonts.google.com/specimen/DM+Serif+Display (licença OFL) |
| `DMSerifDisplay-Italic.ttf` | DM Serif Display Itálico | idem, aba "Italic" |
| `DejaVuSerif.ttf` | DejaVu Serif (corpo) | https://dejavu-fonts.github.io/ (licença livre) |
| `DejaVuSerif-Italic.ttf` | DejaVu Serif Itálico (ênfases) | idem |
| `DejaVuSerif-Bold.ttf` | DejaVu Serif Bold | idem |

Se algum arquivo estiver ausente ou falhar ao carregar, o navegador usa os
fallbacks serifados definidos no CSS (Georgia, Cambria, Times New Roman,
serif) — o livro continua funcionando, apenas com tipografia aproximada.
