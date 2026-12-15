# PROJECT_GUIDE — AQUAMARINE

Livro digital pessoal com **tranca por código**: fica publicado no GitHub
Pages (funciona em celular, computador e tablet), mas o texto dos capítulos
fica **criptografado** no ar (AES-256-GCM). Só quem digitar o código certo
consegue ler. Sem o código, nem lendo o código-fonte do site dá para
recuperar o texto.

- **Título:** AQUAMARINE — *A história de Aisha Dlamini*
- **Capítulo atual:** apenas “Oito Pontos e Meio” (Capítulo I), em
  `content/capitulos/01-oito-pontos-e-meio.md`, exibido palavra por palavra
  como está no arquivo.
- **Código atual:** definido por você na hora de criptografar (não fica
  salvo em lugar nenhum do site — só o resultado da criptografia).

---

## 1. Como o site funciona

- **Endereço:** o link do GitHub Pages do repositório
  (`https://SEU-USUARIO.github.io/livro-aisha/`).
- Ao abrir, aparece a **tranca**: um cartão elegante pedindo o código.
- Código certo → o navegador decifra o texto na hora e o livro abre.
- Código errado → cartão treme e avisa “Código não reconhecido.”
- **Importante:** o texto decifrado vive só na memória da aba. Ele não é
  salvo em arquivo nenhum; feche a aba e o livro volta a estar trancado.
  Dentro da mesma sessão, o código fica memorizado para não redigitar.

## 2. Rodar no seu computador (opcional)

```bash
cd livro-aisha
# crie a versão criptografada com o seu código:
node tools/criptografar.js "SEU-CODIGO"
# abra src/index.html com duplo clique, ou:
python3 -m http.server 8000   # e abra http://localhost:8000/src/
```

## 3. Estrutura de pastas

```
livro-aisha/
├── index.html                  ← redireciona para src/ (entrada do Pages)
├── PROJECT_GUIDE.md            ← este guia
├── content/
│   ├── catalogo.json           ← catálogo de capítulos (títulos, ordem)
│   └── capitulos/              ← textos em Markdown (NUNCA vão ao ar)
│       └── 01-oito-pontos-e-meio.md
├── assets/
│   ├── fonts/                  ← fontes locais (ver README.md lá dentro)
│   ├── ilustracoes/            ← ilustrações (por enquanto, placeholders)
│   └── ornamentos/             ← ornamentos SVG originais do projeto
├── src/
│   ├── index.html              ← o livro (tranca + folheio 3D)
│   ├── conteudo-criptografado.js  ← gerado: capítulos embaralhados
│   ├── css/estilos.css
│   └── js/livro.js             ← motor do livro
└── tools/
    └── criptografar.js         ← gera src/conteudo-criptografado.js
```

O `.gitignore` impede que `content/capitulos/*.md` (texto puro) vá para o
repositório. Os textos existem **só na sua cópia local**. O que está no ar é
apenas `conteudo-criptografado.js`.

## 4. Como adicionar um novo capítulo

1. **Crie o arquivo do texto** em `content/capitulos/`, por exemplo
   `02-nome-do-capitulo.md`, no mesmo formato do capítulo 1:

   ```markdown
   # Título do Capítulo

   > **Linha em destaque opcional** (vira epígrafe destacada; pode omitir)

   Primeiro parágrafo...

   Segundo parágrafo...
   ```

   Formato: `# ...` é o título da abertura; linhas com `> ` viram epígrafe;
   blocos separados por linha em branco são parágrafos; `**texto**` vira
   negrito. O texto é exibido exatamente como está — nada é resumido ou
   corrigido.

2. **Registre o capítulo** em `content/catalogo.json`:

   ```json
   {
     "id": "02-nome-do-capitulo",
     "numero": 2,
     "romano": "II",
     "titulo": "Título do Capítulo",
     "arquivo": "capitulos/02-nome-do-capitulo.md",
     "ilustracoes": [ { "apos": "fim", "arquivo": null, "legenda": null } ]
   }
   ```

3. **Recripitografe** (o texto novo precisa passar pelo mesmo cadeado):

   ```bash
   node tools/criptografar.js "SEU-CODIGO"
   ```

4. Envie para o GitHub (commit + push). O site atualiza sozinho em ~1 minuto.

## 5. Como adicionar uma ilustração

1. Salve a imagem (PNG/JPG/SVG) em `assets/ilustracoes/`.
2. Em `content/catalogo.json`, na ilustração do capítulo, preencha:
   - `"arquivo": "nome-da-imagem.png"` (ou `null` para manter o placeholder)
   - `"legenda": "Sua legenda discreta"` (ou `null` para não exibir)
3. Se quiser que a **imagem também fique trancada**, ela precisaria ser
   criptografada também — hoje, imagens em `assets/ilustracoes/` ficam
   visíveis no repositório. Não coloque lá nada que queira manter secreto;
   o placeholder (medusa em traço) fica no ar até a imagem existir.
4. Commit + push.

## 6. Como trocar o código

```bash
node tools/criptografar.js "NOVO-CODIGO"
```

e envie ao GitHub. O código antigo para de funcionar imediatamente. Guarde
bem o código: se perder, basta escolher outro e recripitografar (o texto
está seguro na sua cópia local).

## 7. Fontes

As fontes devem ficar em `assets/fonts/` com os nomes exatos documentados em
`assets/fonts/README.md` (DM Serif Display para títulos/capa; DejaVu Serif
para corpo). Sem os arquivos, o livro funciona com fallbacks serifados
(Georgia etc.).

## 8. Identidade visual (fixa)

- **Paleta:** Infinite Night `#091335` (palco/tranca), Atlantic Navy
  `#142E72` (capa/páginas escuras), Sea of Tears `#1F4BA5`, Celtic Blue
  `#2D6FCE`, Seljuk Blue `#3C8CEA`, Joust Blue `#54ABFB`, Bubbly Barracuda
  `#76CCFD`; leitura em marfim `#F8F5EC` com texto azul-tinto `#0d1e47`
  (derivado de `#091335`, não preto puro).
- **Tipografia:** DM Serif Display (títulos/capa), DejaVu Serif (corpo),
  itálico DejaVu para ênfases, números de página/sumário/legendas em corpo
  pequeno com espaçamento de letras aumentado.
- **Ornamentos:** 100% originais em SVG (medusas, ondas, cantos), definidos
  em `assets/ornamentos/` e espelhados inline em `src/js/livro.js` (constante
  `ORN`). Se editar um SVG, espelhe no `ORN`.

## 9. Controles de leitura

| Ação | Como |
|---|---|
| Próxima página | botão `›`, tecla `→` / `Espaço`, swipe para a esquerda, clique no canto direito |
| Página anterior | botão `‹`, tecla `←`, swipe para a direita, clique no canto esquerdo |
| Ir ao início / fim | teclas `Home` / `End` |
| Ir a um capítulo | clique no capítulo no **Sumário** |
| Retomar leitura | automático, salvo no `localStorage` do aparelho |

## 10. Solução de problemas

- **“Código não reconhecido”:** confira maiúsculas/minúsculas e hífens. O
  código é exatamente o passado ao `criptografar.js`.
- **Site mostra a tranca mas nada abre:** veja se `src/conteudo-criptografado.js`
  existe no repositório e foi gerado com o código correto.
- **Mudei um `.md` e o site não mudou:** faltou rodar
  `node tools/criptografar.js "SEU-CODIGO"` e enviar ao GitHub.
- **Esqueci o código:** escolha um novo, rode `node tools/criptografar.js
  "NOVO-CODIGO"` e publique — os textos estão intactos na sua cópia local.
- **Paginação estranha:** o livro repagina sozinho ao redimensionar e ao
  carregar fontes.
