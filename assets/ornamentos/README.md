# Ornamentos originais

Todos os ornamentos deste projeto são desenhos originais em SVG (tema de água,
ondas e medusas), criados para o projeto AQUAMARINE. Nada foi copiado de
referências externas.

Estes arquivos são a "biblioteca" dos ornamentos. O livro também os embute
inline em `src/js/livro.js` para permitir animação CSS (flutuação da medusa da
capa, ondulação das ondas de abertura) e funcionamento por `file://` sem
requisições. Ao alterar um SVG aqui, espelhe a mudança no `livro.js`.

| Arquivo | Uso |
|---|---|
| `medusa-capa.svg` | Ornamento principal da capa (animado) |
| `ondas-abertura.svg` | Faixa de ondas da abertura de capítulo |
| `canto-abertura.svg` | Cantos das páginas de abertura de capítulo |
| `canto-leitura.svg` | Cantos discretos das páginas de leitura |
| `canto-ilustracao.svg` | Cantos da moldura da página de ilustração |
| `medusa-fundo.svg` | Marca-d'água discreta em páginas claras/escuras |

Paleta fixa usada nos traços: `#091335`, `#142E72`, `#1F4BA5`, `#2D6FCE`,
`#3C8CEA`, `#54ABFB`, `#76CCFD`.
