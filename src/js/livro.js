/* ============================================================
   AQUAMARINE — motor do livro digital
   Folheio 3D, paginação medida em pixels, sumário, progresso.
   ============================================================ */
(() => {
  'use strict';

  /* ---------------- Ornamentos inline (espelham assets/ornamentos/) ---------------- */

  const ORN = {
    medusaCapa: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" fill="none" stroke-linecap="round">' +
      '<g class="medusa-corpo">' +
      '<path d="M30 96 C 38 30, 162 30, 170 96 Q 156 112, 142 96 Q 128 112, 114 96 Q 100 112, 86 96 Q 72 112, 58 96 Q 44 112, 30 96 Z" fill="rgba(84,171,251,0.10)" stroke="#3C8CEA" stroke-width="2.4"/>' +
      '<path d="M52 88 C 60 46, 140 46, 148 88" stroke="#76CCFD" stroke-width="1.6" opacity="0.8"/>' +
      '<path d="M64 82 C 72 56, 128 56, 136 82" stroke="#54ABFB" stroke-width="1.1" opacity="0.55"/>' +
      '<circle cx="84" cy="70" r="3.2" fill="#76CCFD" opacity="0.75"/>' +
      '<circle cx="104" cy="62" r="2.2" fill="#76CCFD" opacity="0.5"/>' +
      '<circle cx="120" cy="72" r="2.6" fill="#54ABFB" opacity="0.6"/>' +
      '</g>' +
      '<g class="medusa-tentaculos" stroke-width="2">' +
      '<path d="M56 100 C 50 132, 66 152, 56 186" stroke="#3C8CEA" opacity="0.85"/>' +
      '<path d="M82 102 C 92 142, 74 166, 88 208" stroke="#54ABFB" opacity="0.8"/>' +
      '<path d="M110 102 C 104 142, 124 162, 112 202" stroke="#76CCFD" opacity="0.8"/>' +
      '<path d="M138 100 C 146 128, 130 152, 144 184" stroke="#3C8CEA" opacity="0.75"/>' +
      '<path d="M96 104 C 100 128, 92 146, 100 168" stroke="#76CCFD" opacity="0.5" stroke-width="1.4"/>' +
      '</g></svg>',
    ondas: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 64" fill="none" stroke-linecap="round">' +
      '<path d="M4 26 Q 22 12, 40 26 T 76 26 T 112 26 T 148 26 T 184 26 T 220 26 T 256 26" stroke="#2D6FCE" stroke-width="2.4" opacity="0.9"/>' +
      '<path d="M14 40 Q 32 28, 50 40 T 86 40 T 122 40 T 158 40 T 194 40 T 230 40" stroke="#76CCFD" stroke-width="1.5" opacity="0.55"/>' +
      '<path d="M28 52 Q 44 42, 60 52 T 96 52 T 132 52 T 168 52 T 204 52" stroke="#54ABFB" stroke-width="1" opacity="0.3"/>' +
      '<circle cx="122" cy="12" r="2.4" fill="#76CCFD" opacity="0.6"/>' +
      '<circle cx="136" cy="18" r="1.6" fill="#54ABFB" opacity="0.5"/>' +
      '</svg>',
    medusaFundo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 360" fill="none" stroke-linecap="round">' +
      '<path d="M45 150 C 58 40, 242 40, 255 150 Q 234 174, 213 150 Q 192 174, 171 150 Q 150 174, 129 150 Q 108 174, 87 150 Q 66 174, 45 150 Z" stroke="currentColor" stroke-width="3"/>' +
      '<path d="M78 138 C 90 70, 210 70, 222 138" stroke="currentColor" stroke-width="2" opacity="0.7"/>' +
      '<path d="M86 156 C 76 214, 108 246, 92 320" stroke="currentColor" stroke-width="2.4" opacity="0.8"/>' +
      '<path d="M132 160 C 146 232, 116 268, 138 344" stroke="currentColor" stroke-width="2.4" opacity="0.7"/>' +
      '<path d="M176 160 C 168 226, 200 258, 182 330" stroke="currentColor" stroke-width="2.4" opacity="0.7"/>' +
      '<path d="M218 156 C 230 210, 202 244, 220 306" stroke="currentColor" stroke-width="2.4" opacity="0.8"/>' +
      '</svg>'
  };

  /* ---------------- Estado ---------------- */

  let catalogo = null;
  let docs = {};
  let paginas = [];
  let folhas = [];
  let totalFolhas = 0;
  let folhaAtual = 0;
  let virando = false;
  let modo = 'duplo';
  let pontoRestaurado = false;

  const CHAVE_PONTO = 'aquamarine:ponto';

  const livroEl = document.getElementById('livro');
  const barra = document.getElementById('barra-progresso');
  const rotulo = document.getElementById('rotulo-progresso');
  const botaoAnterior = document.getElementById('botao-anterior');
  const botaoProximo = document.getElementById('botao-proximo');
  const zonaEsquerda = document.getElementById('zona-esquerda');
  const zonaDireita = document.getElementById('zona-direita');
  const susurroEl = document.getElementById('susurro');

  let mioloMedidor = null;

  /* ---------------- Utilitários ---------------- */

  function esc(texto) {
    return String(texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function converterInline(texto) {
    return esc(texto).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  const htmlParagrafo = (texto, extra) =>
    '<p class="paragrafo' + (extra ? ' ' + extra : '') + '">' + converterInline(texto) + '</p>';

  function calcularModo() {
    const largura = window.innerWidth;
    const altura = window.innerHeight || largura;
    if (largura > 820) return 'duplo';
    if (largura > altura * 1.35) return 'duplo';
    return 'simples';
  }

  function maxIndice() {
    return modo === 'duplo' ? totalFolhas - 1 : paginas.length - 1;
  }

  function indicePaginaVisivel() {
    return modo === 'duplo' ? folhaAtual * 2 : folhaAtual;
  }

  /* ---------------- Tranca: decifragem com o código ---------------- */

  function base64ParaBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function decifrar(codigo, blob, kdf) {
    const codificador = new TextEncoder();
    const chaveBase = await crypto.subtle.importKey(
      'raw', codificador.encode(codigo), 'PBKDF2', false, ['deriveKey']);
    const chave = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: base64ParaBytes(blob.sal), iterations: kdf.iteracoes, hash: 'SHA-256' },
      chaveBase, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plano = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: base64ParaBytes(blob.iv) },
      chave, base64ParaBytes(blob.dados));
    return new TextDecoder().decode(plano);
  }

  async function tentarDesbloquear(codigo) {
    const pacote = window.AQUAMARINE_CRIPTO;
    if (!pacote) throw new Error('pacote criptografado ausente');
    const textos = {};
    for (const id of Object.keys(pacote.capitulos)) {
      textos[id] = await decifrar(codigo, pacote.capitulos[id], pacote.kdf);
    }
    return textos;
  }

  /* ---------------- Tranca: interface ---------------- */

  const trancaEl = document.getElementById('tranca');
  const formularioTranca = document.getElementById('formulario-tranca');
  const codigoInput = document.getElementById('codigo');
  const erroTranca = document.getElementById('tranca-erro');

  const CHAVE_CODIGO_SESSAO = 'aquamarine:codigo';

  async function iniciarCom(textos) {
    catalogo = window.AQUAMARINE_CRIPTO.catalogo;
    docs = {};
    for (const cap of catalogo.capitulos) {
      docs[cap.id] = analisarMarkdown(textos[cap.id]);
    }
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise(resolve => setTimeout(resolve, 2500))
        ]);
      }
    } catch (erro) { /* segue com as fontes de reserva */ }
    criarMedidor();
    modo = calcularModo();
    document.body.classList.toggle('modo-simples', modo === 'simples');
    construirPaginas();
    renderFolhas();
    restaurarPonto();
    aplicarEstado(true);
    atualizarUI();
    document.body.classList.remove('carregando');
    ligarEventos();
    if (pontoRestaurado) susurro('Retomando do último ponto de leitura');
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => setTimeout(reconstruir, 60));
    }
  }

  formularioTranca.addEventListener('submit', async evento => {
    evento.preventDefault();
    const botao = formularioTranca.querySelector('button');
    botao.disabled = true;
    erroTranca.textContent = '';
    const codigo = codigoInput.value;
    try {
      const textos = await tentarDesbloquear(codigo);
      try { sessionStorage.setItem(CHAVE_CODIGO_SESSAO, codigo); } catch (e) { /* sem sessão */ }
      trancaEl.classList.add('abrindo');
      document.body.classList.remove('trancado');
      await iniciarCom(textos);
    } catch (erro) {
      erroTranca.textContent = 'Código não reconhecido.';
      trancaEl.classList.remove('tremendo');
      void trancaEl.offsetWidth;
      trancaEl.classList.add('tremendo');
      botao.disabled = false;
    }
  });

  (async () => {
    let lembrado = null;
    try { lembrado = sessionStorage.getItem(CHAVE_CODIGO_SESSAO); } catch (e) { /* sem sessão */ }
    if (!lembrado) return;
    try {
      const textos = await tentarDesbloquear(lembrado);
      document.body.classList.remove('trancado');
      await iniciarCom(textos);
    } catch (erro) {
      try { sessionStorage.removeItem(CHAVE_CODIGO_SESSAO); } catch (e) { /* sem sessão */ }
    }
  })();

  /* ---------------- Análise do Markdown ---------------- */

  function analisarMarkdown(texto) {
    const partes = texto.replace(/\r\n/g, '\n').split(/\n{2,}/);
    let titulo = '';
    const blocos = [];
    for (const bruto of partes) {
      const parte = bruto.trim();
      if (!parte) continue;
      if (/^#\s+/.test(parte)) {
        titulo = parte.replace(/^#\s+/, '').trim();
        continue;
      }
      if (parte.startsWith('>')) {
        const linhas = parte.split('\n').map(l => l.replace(/^>\s?/, '')).join(' ');
        blocos.push({
          tipo: 'epigrafe',
          texto: linhas,
          html: '<div class="epigrafe"><p class="sem-recuo">' + converterInline(linhas) + '</p></div>'
        });
        continue;
      }
      blocos.push({ tipo: 'paragrafo', texto: parte, html: '' });
    }
    const primeiro = blocos.find(b => b.tipo === 'paragrafo');
    for (const bloco of blocos) {
      if (bloco.tipo === 'paragrafo') {
        bloco.html = htmlParagrafo(bloco.texto, bloco === primeiro ? 'capitular sem-recuo' : '');
      }
    }
    blocos.forEach((bloco, i) => { bloco.id = 'b' + i; });
    return { titulo, blocos };
  }

  /* ---------------- Paginação medida ---------------- */

  function criarMedidor() {
    const medidor = document.createElement('div');
    medidor.className = 'medidor';
    medidor.innerHTML = '<div class="pagina leitura"><div class="miolo" id="miolo-medidor"></div></div>';
    livroEl.appendChild(medidor);
    mioloMedidor = medidor.querySelector('#miolo-medidor');
  }

  function cabe(html) {
    mioloMedidor.innerHTML = html || '<p class="paragrafo">x</p>';
    return mioloMedidor.scrollHeight <= mioloMedidor.clientHeight + 1;
  }

  function paginarCapitulo(cap) {
    const doc = docs[cap.id];
    const paginasCap = [];
    const fila = doc.blocos.slice();
    let acumulado = '';
    let ancoraAtual = null;

    const fecharPagina = () => {
      if (!acumulado) return;
      paginasCap.push({ tipo: 'leitura', capId: cap.id, html: acumulado, ancora: ancoraAtual });
      acumulado = '';
      ancoraAtual = null;
    };

    while (fila.length) {
      const bloco = fila.shift();
      if (!acumulado) ancoraAtual = bloco.id;
      if (cabe(acumulado + bloco.html)) {
        acumulado += bloco.html;
        continue;
      }
      fecharPagina();
      if (cabe(bloco.html)) {
        acumulado = bloco.html;
        ancoraAtual = bloco.id;
        continue;
      }
      const SUFIXO_MINIMO = 10;
      const PREFIXO_MINIMO = 24;
      let texto = bloco.texto;
      let primeiraParte = true;
      while (texto.length) {
        const palavras = texto.split(' ');
        let lo = 1, hi = palavras.length, melhor = 1;
        const capitular = bloco.tipo === 'paragrafo' && bloco.html.indexOf('capitular') !== -1 && primeiraParte;
        const extra = capitular ? 'capitular sem-recuo' : '';
        const testa = k => cabe(htmlParagrafo(palavras.slice(0, k).join(' '), extra));
        while (lo <= hi) {
          const meio = (lo + hi) >> 1;
          if (testa(meio)) { melhor = meio; lo = meio + 1; } else { hi = meio - 1; }
        }
        if (palavras.length - melhor < SUFIXO_MINIMO && melhor > PREFIXO_MINIMO) {
          melhor = palavras.length - SUFIXO_MINIMO;
        }
        const continua = !primeiraParte;
        if (!acumulado) ancoraAtual = bloco.id;
        acumulado += htmlParagrafo(
          palavras.slice(0, melhor).join(' '),
          capitular ? 'capitular sem-recuo' : (continua ? 'sem-recuo' : ''));
        fecharPagina();
        texto = palavras.slice(melhor).join(' ');
        primeiraParte = false;
      }
    }
    fecharPagina();
    return paginasCap;
  }

  /* ---------------- Construção das páginas ---------------- */

  function htmlSumario(aberturas) {
    const linhas = catalogo.capitulos.map(cap =>
      '<a class="linha-sumario" href="#" data-pagina="' + aberturas[cap.id] + '">' +
      '<span class="num-romano-sumario">' + esc(cap.romano) + '</span>' +
      '<span class="texto-sumario">' + esc(cap.titulo) + '</span>' +
      '<span class="pontilhado"></span>' +
      '<span class="pagina-sumario">' + (aberturas[cap.id] + 1) + '</span>' +
      '</a>'
    ).join('');
    return '<div class="pagina sumario escura">' +
      '<div class="marca-agua">' + ORN.medusaFundo + '</div>' +
      '<img class="canto sup-esq canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
      '<img class="canto inf-dir canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
      '<h2 class="titulo-sumario">Sumário</h2>' +
      '<div class="linhas-sumario">' + linhas + '</div>' +
      '</div>';
  }

  function htmlPagina(p) {
    const numero = p.numeroPagina
      ? '<div class="num-pagina">' + p.numeroPagina + '</div>' : '';
    switch (p.tipo) {
      case 'capa':
        return '<div class="pagina capa escura">' +
          '<div class="medusa-capa">' + ORN.medusaCapa + '</div>' +
          '<h1 class="titulo-capa">' + esc(catalogo.livro.titulo) + '</h1>' +
          '<p class="subtitulo-capa">' + esc(catalogo.livro.subtitulo) + '</p>' +
          '<div class="divisor-capa">' + ORN.ondas + '</div>' +
          '</div>';
      case 'guarda':
        return '<div class="pagina guarda escura">' +
          '<div class="marca-agua">' + ORN.medusaFundo + '</div>' +
          '<img class="canto sup-esq canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
          '<img class="canto inf-dir canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
          '</div>';
      case 'interludio':
        return '<div class="pagina guarda escura">' +
          '<div class="marca-agua">' + ORN.ondas + '</div>' +
          '<img class="canto sup-esq canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
          '<img class="canto inf-dir canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
          '</div>';
      case 'sumario':
        return p.html;
      case 'abertura':
        return '<div class="pagina abertura">' +
          '<img class="canto sup-esq canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
          '<img class="canto inf-dir canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
          '<div class="abertura-conteudo">' +
          '<div class="selo-capitulo">Capítulo</div>' +
          '<div class="numeral-capitulo">' + esc(p.cap.romano) + '</div>' +
          '<h2 class="titulo-capitulo">' + esc(p.cap.titulo) + '</h2>' +
          '<div class="ondas-abertura">' + ORN.ondas + '</div>' +
          '</div>' +
          '</div>';
      case 'leitura':
        return '<div class="pagina leitura">' +
          '<div class="marca-agua">' + ORN.medusaFundo + '</div>' +
          '<img class="canto sup-esq canto-leitura-svg" src="../assets/ornamentos/canto-leitura.svg" alt="">' +
          '<img class="canto inf-dir canto-leitura-svg" src="../assets/ornamentos/canto-leitura.svg" alt="">' +
          '<div class="miolo">' + p.html + '</div>' +
          numero +
          '</div>';
      case 'ilustracao': {
        const canto = '<img class="canto $1 canto-ilustracao-svg" src="../assets/ornamentos/canto-ilustracao.svg" alt="">';
        const conteudo = p.il.arquivo
          ? '<img src="../assets/ilustracoes/' + esc(p.il.arquivo) + '" alt="' + esc(p.il.legenda || 'Ilustração do livro') + '">'
          : '<div class="placeholder-ilustracao">' + ORN.medusaFundo + '</div>';
        return '<div class="pagina ilustracao">' +
          '<div class="moldura">' +
          canto.replace('$1', 'sup-esq') + canto.replace('$1', 'sup-dir') +
          canto.replace('$1', 'inf-esq') + canto.replace('$1', 'inf-dir') +
          '</div>' +
          '<div class="recorte-ilustracao">' + conteudo + '</div>' +
          (p.il.legenda ? '<div class="legenda-ilustracao">' + esc(p.il.legenda) + '</div>' : '') +
          numero +
          '</div>';
      }
      case 'contracapa':
        return '<div class="pagina guarda escura">' +
          '<div class="marca-agua">' + ORN.medusaFundo + '</div>' +
          '<img class="canto sup-esq canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
          '<img class="canto inf-dir canto-abertura-svg" src="../assets/ornamentos/canto-abertura.svg" alt="">' +
          '</div>';
      default:
        return '<div class="pagina escura"></div>';
    }
  }

  function construirPaginas() {
    paginas = [
      { tipo: 'capa' },
      { tipo: 'guarda' },
      { tipo: 'sumario' },
      { tipo: 'interludio' }
    ];
    const aberturas = {};
    for (const cap of catalogo.capitulos) {
      aberturas[cap.id] = paginas.length;
      paginas.push({ tipo: 'abertura', cap });
      for (const p of paginarCapitulo(cap)) paginas.push(p);
      for (const il of cap.ilustracoes || []) {
        paginas.push({ tipo: 'ilustracao', cap, il });
      }
    }
    paginas.push({ tipo: 'contracapa' });
    if (paginas.length % 2 === 1) {
      paginas.splice(paginas.length - 1, 0, { tipo: 'interludio' });
    }
    paginas[2].html = htmlSumario(aberturas);
    paginas.forEach((p, i) => { p.numeroPagina = i + 1; });
  }

  /* ---------------- Folhas (folheio 3D) ---------------- */

  function renderFolhas() {
    livroEl.querySelectorAll('.folha').forEach(f => f.remove());
    folhas = [];
    totalFolhas = modo === 'duplo' ? Math.ceil(paginas.length / 2) : paginas.length;
    for (let i = 0; i < totalFolhas; i++) {
      const folha = document.createElement('div');
      folha.className = 'folha';
      const indiceFrente = modo === 'duplo' ? 2 * i : i;
      const indiceVerso = modo === 'duplo' ? 2 * i + 1 : -1;
      folha.innerHTML =
        '<div class="face frente">' + htmlPagina(paginas[indiceFrente]) + '</div>' +
        '<div class="face verso">' + (indiceVerso >= 0 && paginas[indiceVerso] ? htmlPagina(paginas[indiceVerso]) : '<div class="pagina leitura" aria-hidden="true"></div>') + '</div>';
      livroEl.appendChild(folha);
      folhas.push(folha);
    }
  }

  function aplicarEstado(instantaneo) {
    if (instantaneo) livroEl.classList.add('sem-animacao');
    folhas.forEach((folha, i) => {
      if (modo === 'duplo') {
        const virada = i < folhaAtual;
        folha.style.visibility = 'visible';
        folha.style.transform = 'rotateY(' + (virada ? -180 : 0) + 'deg)';
        folha.style.zIndex = virada ? 40 + i * 2 : 40 + (totalFolhas - i) * 2;
      } else {
        const visivel = i === folhaAtual;
        folha.style.visibility = visivel ? 'visible' : 'hidden';
        folha.style.transform = 'rotateY(0deg)';
        folha.style.zIndex = 40 + (totalFolhas - i) * 2;
      }
    });
    if (instantaneo) {
      void livroEl.offsetWidth;
      requestAnimationFrame(() => livroEl.classList.remove('sem-animacao'));
    }
  }

  function esperarFim(folha) {
    return new Promise(resolve => {
      let concluido = false;
      const terminar = evento => {
        if (concluido) return;
        if (evento && (evento.propertyName !== 'transform' || evento.target !== folha)) return;
        concluido = true;
        folha.removeEventListener('transitionend', terminar);
        clearTimeout(t);
        resolve();
      };
      const t = setTimeout(() => terminar(null), 1150);
      folha.addEventListener('transitionend', terminar);
    });
  }

  async function virar(delta) {
    if (virando || delta === 0) return;
    const atual = folhaAtual;
    const alvo = atual + delta;
    if (alvo < 0 || alvo > maxIndice()) return;
    virando = true;
    try {
      if (modo === 'duplo') {
        const folha = folhas[delta > 0 ? atual : alvo];
        folha.style.zIndex = 5000;
        folha.classList.add('virando');
        folha.style.transform = 'rotateY(' + (delta > 0 ? -180 : 0) + 'deg)';
        await esperarFim(folha);
        folha.classList.remove('virando');
        folhaAtual = alvo;
        aplicarEstado(false);
      } else if (delta > 0) {
        const folha = folhas[atual];
        const destino = folhas[alvo];
        destino.style.visibility = 'visible';
        folha.style.zIndex = 5000;
        folha.classList.add('virando');
        folha.style.transform = 'rotateY(-90deg)';
        await esperarFim(folha);
        folha.classList.remove('virando');
        folhaAtual = alvo;
        aplicarEstado(true);
        destino.classList.add('surgir');
        setTimeout(() => destino.classList.remove('surgir'), 340);
      } else {
        folhaAtual = alvo;
        const folha = folhas[alvo];
        livroEl.classList.add('sem-animacao');
        folha.style.visibility = 'visible';
        folha.style.transform = 'rotateY(-90deg)';
        folha.style.zIndex = 5000;
        void folha.offsetWidth;
        livroEl.classList.remove('sem-animacao');
        folha.classList.add('virando');
        folha.style.transform = 'rotateY(0deg)';
        await esperarFim(folha);
        folha.classList.remove('virando');
        aplicarEstado(false);
      }
    } finally {
      virando = false;
      salvarPonto();
      atualizarUI();
    }
  }

  async function saltarPara(alvo) {
    alvo = Math.max(0, Math.min(maxIndice(), alvo));
    if (alvo === folhaAtual || virando) return;
    const distancia = Math.abs(alvo - folhaAtual);
    if (distancia <= 2) {
      const delta = alvo > folhaAtual ? 1 : -1;
      let seguranca = 0;
      while (folhaAtual !== alvo && seguranca++ < 60) {
        await virar(delta);
      }
      return;
    }
    folhaAtual = alvo;
    aplicarEstado(true);
    salvarPonto();
    atualizarUI();
  }

  /* ---------------- Interface ---------------- */

  function atualizarUI() {
    const visivel = indicePaginaVisivel();
    const numero = visivel + 1;
    rotulo.textContent = 'pág. ' + numero + ' de ' + paginas.length;
    barra.style.width = (((folhaAtual + 1) / (maxIndice() + 1)) * 100) + '%';
    botaoAnterior.disabled = folhaAtual <= 0;
    botaoProximo.disabled = folhaAtual >= maxIndice();
    zonaEsquerda.classList.toggle('oculta', folhaAtual <= 0);
    zonaDireita.classList.toggle('oculta', folhaAtual >= maxIndice());
  }

  let temporizadorSusurro = null;
  function susurro(mensagem, persistente) {
    susurroEl.textContent = mensagem;
    susurroEl.classList.add('visivel');
    clearTimeout(temporizadorSusurro);
    if (!persistente) {
      temporizadorSusurro = setTimeout(() => susurroEl.classList.remove('visivel'), 2800);
    }
  }

  /* ---------------- Progresso (localStorage) ---------------- */

  function salvarPonto() {
    try {
      const visivel = paginas[indicePaginaVisivel()];
      const ponto = { pagina: indicePaginaVisivel() };
      if (visivel) {
        if (visivel.tipo === 'leitura') {
          ponto.capId = visivel.capId;
          ponto.ancora = visivel.ancora;
        } else {
          ponto.tipo = visivel.tipo;
        }
      }
      localStorage.setItem(CHAVE_PONTO, JSON.stringify(ponto));
    } catch (e) { /* sem localStorage disponível */ }
  }

  function restaurarPonto() {
    try {
      const bruto = localStorage.getItem(CHAVE_PONTO);
      if (!bruto) return;
      const ponto = JSON.parse(bruto);
      let destino = -1;
      if (ponto && ponto.capId) {
        destino = paginas.findIndex(p =>
          p.tipo === 'leitura' && p.capId === ponto.capId && p.ancora === ponto.ancora);
      } else if (ponto && ponto.tipo) {
        destino = paginas.findIndex(p => p.tipo === ponto.tipo);
      }
      if (destino < 0) {
        const pagina = Number(ponto && ponto.pagina);
        if (!Number.isInteger(pagina) || pagina < 0 || pagina >= paginas.length) return;
        destino = pagina;
      }
      folhaAtual = modo === 'duplo' ? Math.floor(destino / 2) : destino;
      folhaAtual = Math.max(0, Math.min(maxIndice(), folhaAtual));
      pontoRestaurado = true;
    } catch (e) { /* ponto corrompido: ignora */ }
  }

  /* ---------------- Reconstrução (resize / fontes) ---------------- */

  function reconstruir() {
    if (!paginas.length) return;
    if (virando) {
      setTimeout(reconstruir, 350);
      return;
    }
    const visivel = paginas[indicePaginaVisivel()];
    let ancora = null;
    if (visivel) {
      if (visivel.tipo === 'leitura') {
        ancora = { capId: visivel.capId, blocoId: visivel.ancora };
      } else {
        ancora = { tipo: visivel.tipo };
      }
    }
    const novoModo = calcularModo();
    const mudouModo = novoModo !== modo;
    modo = novoModo;
    document.body.classList.toggle('modo-simples', modo === 'simples');
    construirPaginas();
    renderFolhas();
    let destino = 0;
    if (ancora) {
      if (ancora.capId) {
        const idx = paginas.findIndex(p =>
          p.tipo === 'leitura' && p.capId === ancora.capId && p.ancora === ancora.blocoId);
        destino = idx >= 0 ? idx : 0;
      } else {
        const idx = paginas.findIndex(p => p.tipo === ancora.tipo);
        destino = idx >= 0 ? idx : 0;
      }
    }
    folhaAtual = modo === 'duplo' ? Math.floor(destino / 2) : destino;
    aplicarEstado(true);
    atualizarUI();
    if (mudouModo) salvarPonto();
  }

  let temporizadorResize = null;

  /* ---------------- Eventos ---------------- */

  function ligarEventos() {
    botaoAnterior.addEventListener('click', () => virar(-1));
    botaoProximo.addEventListener('click', () => virar(1));
    zonaEsquerda.addEventListener('click', () => virar(-1));
    zonaDireita.addEventListener('click', () => virar(1));

    livroEl.addEventListener('click', evento => {
      const linha = evento.target.closest('.linha-sumario');
      if (!linha) return;
      evento.preventDefault();
      const paginaAlvo = Number(linha.dataset.pagina);
      const folhaAlvo = modo === 'duplo' ? Math.floor(paginaAlvo / 2) : paginaAlvo;
      saltarPara(folhaAlvo);
    });

    window.addEventListener('keydown', evento => {
      if (evento.target && /INPUT|TEXTAREA|SELECT/.test(evento.target.tagName)) return;
      switch (evento.key) {
        case 'ArrowRight':
        case 'PageDown':
        case ' ':
          evento.preventDefault();
          virar(1);
          break;
        case 'ArrowLeft':
        case 'PageUp':
          evento.preventDefault();
          virar(-1);
          break;
        case 'Home':
          evento.preventDefault();
          saltarPara(0);
          break;
        case 'End':
          evento.preventDefault();
          saltarPara(maxIndice());
          break;
      }
    });

    let toqueX = 0, toqueY = 0, toqueAtivo = false;
    window.addEventListener('touchstart', evento => {
      if (evento.touches.length !== 1) { toqueAtivo = false; return; }
      toqueX = evento.touches[0].clientX;
      toqueY = evento.touches[0].clientY;
      toqueAtivo = true;
    }, { passive: true });
    window.addEventListener('touchend', evento => {
      if (!toqueAtivo) return;
      toqueAtivo = false;
      const toque = evento.changedTouches[0];
      const dx = toque.clientX - toqueX;
      const dy = toque.clientY - toqueY;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
      virar(dx < 0 ? 1 : -1);
    }, { passive: true });

    window.addEventListener('resize', () => {
      clearTimeout(temporizadorResize);
      temporizadorResize = setTimeout(reconstruir, 300);
    });
  }
})();
