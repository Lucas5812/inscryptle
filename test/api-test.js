const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const fs = require('node:fs');
const path = require('node:path');

const BASE = 'http://localhost:3000';
const PORTAS = [3000, 3001, 3002, 3003];
const SUFIXO = Date.now().toString(36);
const SENHA = 'senha-de-teste-123';
let sistema;
let saida = '';

function portaEmUso(porta) {
  return new Promise(function (resolve) {
    const socket = net.connect(porta, '127.0.0.1');
    socket.once('connect', function () {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', function () {
      resolve(false);
    });
  });
}

async function chamar(metodo, caminho, opcoes = {}) {
  const cabecalhos = { 'Content-Type': 'application/json', ...(opcoes.cabecalhos || {}) };
  if (opcoes.token) {
    cabecalhos.Authorization = 'Bearer ' + opcoes.token;
  }
  const resposta = await fetch(BASE + caminho, {
    method: metodo,
    headers: cabecalhos,
    body: opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo),
  });
  const texto = await resposta.text();
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch (erro) {
    dados = texto;
  }
  return { status: resposta.status, dados: dados, cabecalhos: resposta.headers };
}

async function statusDe(caminho) {
  try {
    return (await fetch(BASE + caminho)).status;
  } catch (erro) {
    return 0;
  }
}

async function esperarSistema() {
  for (let i = 0; i < 60; i++) {
    if ((await statusDe('/cartas')) === 200 && (await statusDe('/palpite/hoje')) === 200 && (await statusDe('/usuarios/me')) === 401) {
      return;
    }
    await new Promise(function (resolver) {
      setTimeout(resolver, 500);
    });
  }
  throw new Error('O sistema não subiu em 30 segundos. Log dos serviços:\n' + saida);
}

async function listarCartas() {
  return (await chamar('GET', '/cartas')).dados;
}

async function descobrirCartaDoDia() {
  for (const carta of await listarCartas()) {
    const { dados } = await chamar('POST', '/palpite', { corpo: { id: carta.id } });
    if (dados.acertou) {
      return carta;
    }
  }
  throw new Error('Nenhuma carta foi a carta do dia.');
}

async function cadastrar(nome) {
  const { status, dados } = await chamar('POST', '/usuarios/cadastro', {
    corpo: { nome: nome + SUFIXO, email: nome + SUFIXO + '@example.com', senha: SENHA },
  });
  assert.equal(status, 201);
  return dados;  
}

before(async function () {
  for (const porta of PORTAS) {
    if (await portaEmUso(porta)) {
      throw new Error('A porta ' + porta + ' já está em uso. Pare o sistema antes de rodar os testes.');
    }
  }
  sistema = spawn(process.execPath, [path.join(__dirname, '..', 'iniciar.js')], {
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, CACHE_HTTP_CARTAS_SEG: '300' },
  });
  sistema.stdout.on('data', function (d) {
    saida += d;
  });
  sistema.stderr.on('data', function (d) {
    saida += d;
  });
  await esperarSistema();
});

after(function () {
  if (sistema) {
    sistema.kill();  
  }
});

//páginas e cartas

test('a página inicial e a página do jogo são servidas', async function () {
  for (const caminho of ['/', '/index.html']) {
    const resposta = await fetch(BASE + caminho);
    assert.equal(resposta.status, 200, caminho);
    assert.match(resposta.headers.get('content-type'), /text\/html/, caminho);
  }
});

test('GET /cartas lista as cartas com tribos, sigilos e traços', async function () {
  const { status, dados: cartas } = await chamar('GET', '/cartas');
  assert.equal(status, 200);
  assert.ok(Array.isArray(cartas) && cartas.length > 0, 'a lista de cartas está vazia');

  for (const campo of ['id', 'nome', 'power', 'health', 'costAmount', 'costType']) {
    assert.ok(campo in cartas[0], 'falta o campo ' + campo);
  }
  for (const campo of ['tribes', 'sigils', 'traits']) {
    assert.ok(Array.isArray(cartas[0][campo]), campo + ' deveria ser uma lista');
  }
});

test('GET /cartas/:id devolve a carta, e 404 se ela não existe', async function () {
  const cartas = await listarCartas();
  const existe = await chamar('GET', '/cartas/' + cartas[0].id);
  assert.equal(existe.status, 200);
  assert.equal(existe.dados.id, cartas[0].id);

  const naoExiste = await chamar('GET', '/cartas/999999');
  assert.equal(naoExiste.status, 404);
});

//palpites e dica

test('POST /palpite devolve a comparação e não revela a carta do dia', async function () {
  const cartas = await listarCartas();
  const { status, dados } = await chamar('POST', '/palpite', { corpo: { id: cartas[0].id } });

  assert.equal(status, 200);
  assert.deepEqual(Object.keys(dados).sort(), ['acertou', 'carta', 'historico', 'resultado']);
  assert.equal(typeof dados.acertou, 'boolean');
  assert.equal(dados.historico, false, 'visitante não tem histórico');
  assert.equal(dados.carta.id, cartas[0].id);
  assert.deepEqual(
    Object.keys(dados.resultado).sort(),
    ['costAmount', 'costType', 'health', 'power', 'sigils', 'traits', 'tribes']
  );
});

test('existe exatamente uma carta do dia, e ela não muda', async function () {
  const acertos = [];
  for (const carta of await listarCartas()) {
    const { dados } = await chamar('POST', '/palpite', { corpo: { id: carta.id } });
    if (dados.acertou) {
      acertos.push(carta.id);
    }
  }
  assert.equal(acertos.length, 1, 'deveria haver uma única carta do dia');

  const denovo = await chamar('POST', '/palpite', { corpo: { id: acertos[0] } });
  assert.equal(denovo.dados.acertou, true);
});

test('POST /palpite rejeita entradas inválidas', async function () {
  const semId = await fetch(BASE + '/palpite', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  assert.equal(semId.status, 400);

  const jsonQuebrado = await fetch(BASE + '/palpite', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{id:' });
  assert.equal(jsonQuebrado.status, 400);

  const inexistente = await chamar('POST', '/palpite', { corpo: { id: -1 } });
  assert.equal(inexistente.status, 404);
});

test('POST /dica revela um único atributo, e ele é verdadeiro', async function () {
  const { status, dados: dica } = await chamar('POST', '/dica', { corpo: { ids: [] } });
  assert.equal(status, 200);
  assert.equal(dica.salva, false, 'visitante não grava a dica');

  const atributos = ['costAmount', 'costType', 'health', 'power', 'sigils', 'traits', 'tribes'];
  assert.ok(atributos.includes(dica.atributo), 'atributo inesperado: ' + dica.atributo);

  const cartaDoDia = await descobrirCartaDoDia();
  assert.deepEqual(dica.valor, cartaDoDia[dica.atributo]);
});

test('POST /dica avisa quando todos os atributos já foram descobertos', async function () {
  const cartaDoDia = await descobrirCartaDoDia();
  const { status, dados } = await chamar('POST', '/dica', { corpo: { ids: [cartaDoDia.id] } });
  assert.equal(status, 200);
  assert.equal(dados.atributo, undefined);
  assert.match(dados.mensagem, /descobertos/);
});

test('POST /dica rejeita uma lista de cartas inválida', async function () {
  const { status } = await chamar('POST', '/dica', { corpo: { ids: ['x'] } });
  assert.equal(status, 400);
});