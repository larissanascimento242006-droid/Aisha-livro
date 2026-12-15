# Ilustrações

As ilustrações do livro entrarão nesta pasta. Enquanto não existirem, a página
de ilustração mostra um placeholder elegante desenhado em SVG.

Como usar uma ilustração (ver PROJECT_GUIDE.md na raiz do projeto):

1. Salve o arquivo aqui (PNG/JPG/SVG), por exemplo `assets/ilustracoes/cap01-robos.png`.
2. Em `content/catalogo.json`, preencha `"arquivo"` da ilustração do capítulo:
   `"arquivo": "cap01-robos.png"`.
3. Se quiser legenda, preencha `"legenda"` com o texto (ou deixe `null` para
   não exibir legenda).
