function normalizaNome(texto) {
  return texto
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function iniciais(nome) {
  return normalizaNome(nome).split('-').filter(Boolean).slice(0, 2)
    .map(function (p) { return p[0].toUpperCase(); }).join('') || '?';
}

let nomesRepetidos = new Set();
function registrarNomesRepetidos(lista) {
  const contagem = new Map();
  for (const c of lista) {
    contagem.set(c.nome, (contagem.get(c.nome) || 0) + 1);
  }
  nomesRepetidos = new Set([...contagem].filter(function (par) { return par[1] > 1; }).map(function (par) { return par[0]; }));
}

function criarIcone(tipo, nome) {
  const span = document.createElement('span');
  span.className = 'icone';
  span.dataset.nome = nome;    
  span.tabIndex = 0;              
  span.setAttribute('role', 'img');
  span.setAttribute('aria-label', nome);

  const img = document.createElement('img');
  img.alt = '';
  img.src = 'img/' + tipo + '/' + normalizaNome(nome) + '.png';
  img.addEventListener('error', function () {
    img.remove();
    span.classList.add('icone-texto');
    span.textContent = iniciais(nome);
  });
  span.appendChild(img);
  return span;
}

function criarCartaCelula(carta) {
  const box = document.createElement('div');
  box.className = 'carta-celula';

  const arquivo = normalizaNome(carta.nome) + (nomesRepetidos.has(carta.nome) ? '-' + carta.id : '');
  const img = document.createElement('img');
  img.className = 'carta-img';
  img.alt = carta.nome;
  img.src = 'img/cartas/' + arquivo + '.png';
  img.addEventListener('error', function () {
    const vazio = document.createElement('div');
    vazio.className = 'carta-img carta-img-vazia';
    vazio.textContent = '?';
    img.replaceWith(vazio);
  });

  const nome = document.createElement('span');
  nome.textContent = carta.nome;

  box.appendChild(img);
  box.appendChild(nome);
  return box;
}

function criarListaIcones(tipo, nomes) {
  const box = document.createElement('div');
  box.className = 'icones';
  if (!nomes || nomes.length === 0) {
    box.textContent = '-';
    return box;
  }
  for (const nome of nomes) {
    box.appendChild(criarIcone(tipo, nome));
  }
  return box;
}
