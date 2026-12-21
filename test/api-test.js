const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

const BASE = 'http://localhost:3000';
const JSON_HEADERS = { 'Content-Type': 'application/json' };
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

async function esperarSistema() {
  for (let i = 0; i < 60; i++) {
    try {
      const resposta = await fetch(BASE + '/cartas');
      if (resposta.ok) {
        return;
      }
    } catch (erro) {

    }
    await new Promise(function (resolver) {
      setTimeout(resolver, 500);
    });
  }
  throw new Error('O sistema não subiu em 30 segundos. Log dos serviços:\n' + saida);
}

async function palpite(id) {
  const resposta = await fetch(BASE + '/palpite', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify({ id: id }),
  });
  return { status: resposta.status, dados: await resposta.json() };
}

// A API não entrega a carta do dia, por isso ela tem que chutar todas até acertar.
async function descobrirCartaDoDia() {
  const cartas = await (await fetch(BASE + '/cartas')).json();
  for (const carta of cartas) {
    const { dados } = await palpite(carta.id);
    if (dados.acertou) {
      return carta;
    }
  }
  throw new Error('Nenhuma carta foi a carta do dia.');
}

//Confere se as portas 3000, 3001 e 3002 estão livres
before(async function () {
  for (const porta of [3000, 3001, 3002]) {
    if (await portaEmUso(porta)) {
      throw new Error('A porta ' + porta + ' já está em uso. Pare o sistema antes de rodar os testes.');
    }
  }
  //Roda iniciar.js como processo filho e guarda a saída dele na variável saida
  sistema = spawn(process.execPath, [path.join(__dirname, '..', 'iniciar.js')], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  sistema.stdout.on('data', function (d) {
    saida += d;
  });
  sistema.stderr.on('data', function (d) {
    saida += d;
  });
  await esperarSistema(); 
  //consulta GET /cartas e só libera os testes quando responde OK. Se estourar o prazo, o erro mostra o log dos serviços.
});

after(function () {
  if (sistema) {
    sistema.kill(); //mata o processo filho, derrubando os três serviços
  }
});

test('a página inicial e a página do jogo são servidas', async function () {
  for (const caminho of ['/', '/index.html']) {
    const resposta = await fetch(BASE + caminho);
    assert.equal(resposta.status, 200, caminho);
    assert.match(resposta.headers.get('content-type'), /text\/html/, caminho);
  }
});

test('GET /cartas lista as cartas com tribos, sigilos e traços', async function () {
  const resposta = await fetch(BASE + '/cartas');
  assert.equal(resposta.status, 200);
  const cartas = await resposta.json();
  assert.ok(Array.isArray(cartas) && cartas.length > 0, 'a lista de cartas está vazia');

  for (const campo of ['id', 'nome', 'power', 'health', 'costAmount', 'costType']) {
    assert.ok(campo in cartas[0], 'falta o campo ' + campo);
  }
  for (const campo of ['tribes', 'sigils', 'traits']) {
    assert.ok(Array.isArray(cartas[0][campo]), campo + ' deveria ser uma lista');
  }
});

test('GET /cartas/:id devolve a carta, e 404 se ela não existe', async function () {
  const cartas = await (await fetch(BASE + '/cartas')).json();
  const existe = await fetch(BASE + '/cartas/' + cartas[0].id);
  assert.equal(existe.status, 200);
  assert.equal((await existe.json()).id, cartas[0].id);

  const naoExiste = await fetch(BASE + '/cartas/999999');
  assert.equal(naoExiste.status, 404);
});

// Este teste precisa rodar antes de qualquer palpite, quando nenhum atributo foi descoberto ainda.
test('GET /dica revela um único atributo da carta do dia, e ele é verdadeiro', async function () {
  const resposta = await fetch(BASE + '/dica');
  assert.equal(resposta.status, 200);
  const dica = await resposta.json();

  const campos = ['costAmount', 'costType', 'health', 'power', 'sigils', 'traits', 'tribes'];
  assert.deepEqual(Object.keys(dica), ['resultado']);
  assert.deepEqual(Object.keys(dica.resultado).sort(), campos);

  const reveladas = campos.filter(function (campo) {
    return dica.resultado[campo] !== null;
  });
  assert.equal(reveladas.length, 1, 'a dica deve revelar um único atributo');

  const cartaDoDia = await descobrirCartaDoDia();
  assert.deepEqual(dica.resultado[reveladas[0]], cartaDoDia[reveladas[0]]);
});

test('POST /palpite devolve a comparação e não revela a carta do dia', async function () {
  const cartas = await (await fetch(BASE + '/cartas')).json();
  const { status, dados } = await palpite(cartas[0].id);

  assert.equal(status, 200);
  assert.deepEqual(Object.keys(dados).sort(), ['acertou', 'carta', 'resultado']);
  assert.equal(typeof dados.acertou, 'boolean');
  assert.equal(dados.carta.id, cartas[0].id);
  assert.deepEqual(
    Object.keys(dados.resultado).sort(),
    ['costAmount', 'costType', 'health', 'power', 'sigils', 'traits', 'tribes']
  );
});

test('existe exatamente uma carta do dia, e ela não muda', async function () {
  const cartas = await (await fetch(BASE + '/cartas')).json();
  const acertos = [];
  for (const carta of cartas) {
    const { dados } = await palpite(carta.id);
    if (dados.acertou) {
      acertos.push(carta.id);
    }
  }
  assert.equal(acertos.length, 1, 'deveria haver uma única carta do dia');

  const denovo = await palpite(acertos[0]);
  assert.equal(denovo.dados.acertou, true);
});

// Depende de os acertos serem guardados no servidor. O teste anterior acertou a carta do dia então não tem oq revelar
test('GET /dica avisa quando todos os atributos já foram descobertos', async function () {
  const resposta = await fetch(BASE + '/dica');
  assert.equal(resposta.status, 200);
  const dica = await resposta.json();
  assert.equal(dica.resultado, undefined);
  assert.match(dica.mensagem, /descobertos/);
});

test('POST /palpite rejeita entradas inválidas', async function () {
  const semId = await fetch(BASE + '/palpite', { method: 'POST', headers: JSON_HEADERS, body: '{}' });
  assert.equal(semId.status, 400);

  const jsonQuebrado = await fetch(BASE + '/palpite', { method: 'POST', headers: JSON_HEADERS, body: '{id:' });
  assert.equal(jsonQuebrado.status, 400);

  const inexistente = await palpite(-1);
  assert.equal(inexistente.status, 404);
});