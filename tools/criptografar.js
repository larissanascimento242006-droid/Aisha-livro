#!/usr/bin/env node
/**
 * Criptografa os capítulos do livro com o código secreto (AES-256-GCM,
 * chave derivada por PBKDF2-SHA256). O arquivo gerado
 * (src/conteudo-criptografado.js) é o único texto que vai para o ar:
 * sem o código, ele é ilegível.
 *
 * Uso:
 *   node tools/criptografar.js "SEU-CODIGO"
 *
 * Rode de novo SEMPRE que editar um capítulo em content/capitulos/ ou
 * mudar o código.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = path.join(__dirname, '..');
const ITERACOES = 210000;

const codigo = process.argv[2];
if (!codigo || codigo.length < 8) {
  console.error('Uso: node tools/criptografar.js "SEU-CODIGO"  (mínimo 8 caracteres)');
  process.exit(1);
}

const catalogo = JSON.parse(
  fs.readFileSync(path.join(RAIZ, 'content', 'catalogo.json'), 'utf8'));

const capitulos = {};
for (const cap of catalogo.capitulos) {
  const texto = fs.readFileSync(
    path.join(RAIZ, 'content', cap.arquivo), 'utf8');
  const sal = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const chave = crypto.pbkdf2Sync(codigo, sal, ITERACOES, 32, 'sha256');
  const cifra = crypto.createCipheriv('aes-256-gcm', chave, iv);
  const cifrado = Buffer.concat([cifra.update(texto, 'utf8'), cifra.final()]);
  const tag = cifra.getAuthTag();
  capitulos[cap.id] = {
    sal: sal.toString('base64'),
    iv: iv.toString('base64'),
    dados: Buffer.concat([cifrado, tag]).toString('base64')
  };
  console.log('criptografado: ' + cap.id + ' (' + texto.length + ' caracteres)');
}

const pacote = {
  versao: 1,
  kdf: { algoritmo: 'PBKDF2', hash: 'SHA-256', iteracoes: ITERACOES },
  catalogo: catalogo,
  capitulos: capitulos
};

const saida = 'window.AQUAMARINE_CRIPTO = '
  + JSON.stringify(pacote, null, 2) + ';\n';
fs.writeFileSync(path.join(RAIZ, 'src', 'conteudo-criptografado.js'), saida);
console.log('gerado: src/conteudo-criptografado.js');
