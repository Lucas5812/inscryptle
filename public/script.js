function semAcento(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizar(s) {
  return semAcento(s).toLowerCase();
}

async function buscarCartas() {
  const resposta = await fetch('/cartas');
  if (!resposta.ok) {
    throw new Error('Falha ao carregar as cartas');
  }
  return resposta.json();
}

async function enviarPalpite(id) {
  const headers = { 'Content-Type': 'application/json' };
  const token = pegarToken();
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }
  const resposta = await fetch('/palpite', {
    method: 'POST',
    headers: headers,
    body: JSON.stringify({ id: id }),
  });
  if (!resposta.ok) {
    throw new Error('Falha ao enviar o palpite');
  }
  return resposta.json();
}

const input = document.getElementById('ReqCarta');
const sugestoes = document.getElementById('sugestoes');
const botao = document.getElementById('AdvBtn');
const mensagem = document.getElementById('mensagem');
const tbody = document.querySelector('#HistoricoTable tbody');
const botaodica = document.getElementById('DicaBtn');

let cartas = [];
let idSelecionado = null;
let jogoTerminado = false;
const jaChutados = new Set();

// ---------- autocomplete ----------
function selecionarCarta(c) {
  input.value = semAcento(c.nome);
  idSelecionado = c.id;
  sugestoes.style.display = 'none';
}

function mostrarSugestoes() {
  idSelecionado = null;
  sugestoes.innerHTML = '';
  const termo = normalizar(input.value.trim());
  if (!termo) {
    sugestoes.style.display = 'none';
    return;
  }

  const filtradas = cartas.filter(function (c) {
    return normalizar(c.nome).includes(termo) && !jaChutados.has(c.id);
  });

  filtradas.forEach(function (c) {
    const div = document.createElement('div');
    const stats = typeof c.power === 'number' ? c.power : 'Var';
    div.textContent = semAcento(c.nome + ' (' + stats + '/' + c.health + ')');

    div.addEventListener('click', function () {
      selecionarCarta(c);
    });

    sugestoes.appendChild(div);
  });

  sugestoes.style.display = filtradas.length ? 'block' : 'none';
}

function fecharSugestoes(e) {
  if (e.target !== input) {
    sugestoes.style.display = 'none';
  }
}

input.addEventListener('input', mostrarSugestoes);
document.addEventListener('click', fecharSugestoes);

// ---------- tabela ----------
function celula(texto, classe) {
  const td = document.createElement('td');

  if (texto === null || texto === undefined) {
    td.textContent = '-';
  }
  else if (Array.isArray(texto)) {
    td.textContent = semAcento(texto.join(', '));
  }
  else {
    td.textContent = semAcento(String(texto));
  }

  if (classe) {
    td.className = classe;
  }

  return td;

}

function celulaNo(no, classe) {
  const td = document.createElement('td');
  td.appendChild(no);
  if (classe) {
    td.className = classe;
  }
  return td;
}

function textoNumero(valor, status) {
  const base = String(valor);
  if (status === 'maior') {
    return base + ' ▲';
  }
  if (status === 'menor') {
    return base + ' ▼';
  }
  return base;
}
function textoLista(lista) {
  return lista.length ? lista.join(', ') : '-';
}

function adicionarLinha(dados) {
  console.log("[script][DEBUG] adicionarLinha chamado");
  const carta = dados.carta;
  const resultado = dados.resultado;


  const tr = document.createElement('tr');
  tr.appendChild(celulaNo(criarCartaCelula(carta)));
  tr.appendChild(celula(textoNumero(carta.power, resultado.power), resultado.power));
  tr.appendChild(celula(textoNumero(carta.health, resultado.health), resultado.health));
  tr.appendChild(celula(textoNumero(carta.costAmount, resultado.costAmount), resultado.costAmount));
  tr.appendChild(celula(carta.costType, resultado.costType));
  tr.appendChild(celulaNo(criarListaIcones('tribos', carta.tribes), resultado.tribes));
  tr.appendChild(celulaNo(criarListaIcones('sigilos', carta.sigils), resultado.sigils));
  tr.appendChild(celula(textoLista(carta.traits), resultado.traits));
  tbody.prepend(tr);
}

const COLUNAS_DICA = ['power', 'health', 'costAmount', 'costType', 'tribes', 'sigils', 'traits'];

function adicionarDica(dados) {
  const tr = document.createElement('tr');
  tr.appendChild(celula('Dica'));

  for (const coluna of COLUNAS_DICA) {
    if (coluna !== dados.atributo) {
      tr.appendChild(celula(''));
      continue;
    }

    const valor = dados.valor;
    const vazio = valor === null || valor === undefined || (Array.isArray(valor) && valor.length === 0);
    if (vazio) {
      tr.appendChild(celula('Nenhum', 'certo'));
    } else if (coluna === 'tribes') {
      tr.appendChild(celulaNo(criarListaIcones('tribos', valor), 'certo'));
    } else if (coluna === 'sigils') {
      tr.appendChild(celulaNo(criarListaIcones('sigilos', valor), 'certo'));
    } else {
      tr.appendChild(celula(valor, 'certo'));
    }
  }

  tbody.prepend(tr);
}

function terminarJogo(carta) {
  jogoTerminado = true;
  input.disabled = true;
  botao.disabled = true;
  botaodica.disabled = true;
  sugestoes.style.display = 'none';
  mensagem.textContent = 'Você acertou! A carta era ' + semAcento(carta.nome) + '.';
}

async function adivinhar() {
  if (jogoTerminado) {
    return;
  }

  mensagem.textContent = '';
  const id = idSelecionado;

  if (id === null) {
    mensagem.textContent = 'Escolha uma carta da lista.';
    return;
  }
  if (jaChutados.has(id)) {
    mensagem.textContent = 'Você já tentou essa carta.';
    return;
  }

  jaChutados.add(id);
  idSelecionado = null;

  let dados;
  try {
    dados = await enviarPalpite(id);
  } catch (erro) {
    jaChutados.delete(id);
    mensagem.textContent = 'Erro ao enviar o palpite. Tente de novo.';
    return;
  }
  adicionarLinha(dados);
  if (pegarToken() && dados.historico === false) {
    mensagem.textContent = 'Sua sessão expirou: este palpite não foi salvo no histórico. Entre de novo.';
  }
  input.value = '';
  input.focus();

  if (dados.acertou) {
    terminarJogo(dados.carta);
  }
}

function aoApertarTecla(e) {
  if (e.key === 'Enter') {
    adivinhar();
  }
}

const CHAVE_DICA = 'inscryptle_dica';

function diaUTC() {
  return new Date().toISOString().slice(0, 10);
}

function salvarDicaLocal(dica) {
  try {
    localStorage.setItem(CHAVE_DICA, JSON.stringify({ dia: diaUTC(), atributo: dica.atributo, valor: dica.valor }));
  } catch (erro) {
    console.warn('Não foi possível lembrar a dica neste navegador:', erro);
  }
}

function lerDicaLocal() {
  try {
    const guardada = JSON.parse(localStorage.getItem(CHAVE_DICA));
    return guardada && guardada.dia === diaUTC() ? guardada : null;
  } catch (erro) {
    return null;
  }
}

function mostrarDicaJaUsada(dica) {
  adicionarDica(dica);
  botaodica.disabled = true;
}

function cabecalhoDica() {
  const headers = { 'Content-Type': 'application/json' };
  const token = pegarToken();
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }
  return headers;
}

async function pedirDica() {
  if (jogoTerminado || botaodica.disabled) {
    return;
  }
  botaodica.disabled = true;

  try {
    const resposta = await fetch('/dica', {
      method: 'POST',
      headers: cabecalhoDica(),
      body: JSON.stringify({ ids: Array.from(jaChutados) }),
    });

    if (!resposta.ok) {
      throw new Error('Falha ao solicitar dica');
    }

    const dados = await resposta.json();

    if (dados.mensagem) {
      mensagem.textContent = dados.mensagem;
      return; 
    }

    adicionarDica(dados);
    if (!dados.salva) {
      salvarDicaLocal(dados); 
    }
  
  } catch (erro) {
    console.error('Erro ao pedir dica:', erro);
    mensagem.textContent = 'Não foi possível pegar a dica. Tente de novo.';
    botaodica.disabled = false; 
  }
}

botao.addEventListener('click', adivinhar);
botaodica.addEventListener('click', pedirDica);
input.addEventListener('keydown', aoApertarTecla);

function restaurarDicaLocal() {
  const dica = lerDicaLocal();
  if (dica) {
    mostrarDicaJaUsada(dica);
  }
}

async function retomarPartida() {
  const aviso = document.getElementById('avisoLogin');
  const token = pegarToken();
  if (!token) {
    aviso.style.display = 'block';
    restaurarDicaLocal();
    return;
  }

  try {
    const resposta = await fetch('/palpite/hoje', {
      headers: { Authorization: 'Bearer ' + token },
    });
    if (!resposta.ok) {
      return;
    }
    const dados = await resposta.json();

    if (dados.historico === false) {
      aviso.style.display = 'block';
      restaurarDicaLocal();
      return;
    }

    for (const p of dados.palpites) {
      jaChutados.add(p.carta.id);
      adicionarLinha(p);
    }

    if (dados.dica) {
      mostrarDicaJaUsada(dados.dica);
    }

    const ultimo = dados.palpites[dados.palpites.length - 1];
    if (dados.concluido && ultimo) {
      terminarJogo(ultimo.carta);
    }
  } catch (erro) {
    console.error('Não foi possível retomar a partida:', erro);
  }
}

async function iniciar() {
  try {
    cartas = await buscarCartas();
    registrarNomesRepetidos(cartas);
  } catch (erro) {
    mensagem.textContent = 'Não foi possível carregar as cartas.';
    return;
  }
  await retomarPartida();
}
iniciar();