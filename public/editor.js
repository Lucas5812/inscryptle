
function semAcento(s) {
    return String(s ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function normalizar(s) {
    return semAcento(s).toLowerCase().trim();
}

// Elementos HTML
const input = document.getElementById('BuscaCarta');
const sugestoes = document.getElementById('sugestoes');
const botao = document.getElementById('BuscaBtn');
const mensagem = document.getElementById('mensagem');

// Campos do formulário
const campos = {
    id: document.getElementById('CartaId'),
    nome: document.getElementById('CartaNome'),
    poder: document.getElementById('CartaPoder'),
    vida: document.getElementById('CartaVida'),
    custo: document.getElementById('CartaCusto'),
    sacrificio: document.getElementById('CartaSacrificio'),
    tribos: document.getElementById('TribosListadas'),
    sigilos: document.getElementById('SigilosListados'),
    caracteristicas: document.getElementById('CaracteristicasListadas')
};

// Dados
let cartas = [];
let cartaSelecionada = null;


// ---------- Buscar cartas na API ----------

async function buscarCartas() {
    const resposta = await fetch('/cartas');

    if (!resposta.ok) {
        throw new Error('Falha ao carregar as cartas.');
    }

    return await resposta.json();
}


// ---------- Autocomplete ----------

function selecionarCarta(carta) {
    cartaSelecionada = carta;

    input.value = carta.nome;

    sugestoes.style.display = 'none';
    mensagem.textContent = '';
}

function mostrarSugestoes() {
    cartaSelecionada = null;
    sugestoes.innerHTML = '';

    const termo = normalizar(input.value);

    if (!termo) {
        sugestoes.style.display = 'none';
        return;
    }

    const filtradas = cartas.filter(carta =>
        normalizar(carta.nome).includes(termo)
    );

    if (filtradas.length === 0) {
        sugestoes.style.display = 'none';
        return;
    }

    filtradas.forEach(carta => {
        const div = document.createElement('div');

        div.textContent = `${carta.nome} (${carta.power}/${carta.health})`;

        div.addEventListener('click', () => {
            selecionarCarta(carta);
        });

        sugestoes.appendChild(div);
    });

    sugestoes.style.display = 'block';
}

function fecharSugestoes(event) {
    if (
        event.target !== input &&
        !sugestoes.contains(event.target)
    ) {
        sugestoes.style.display = 'none';
    }
}


// ---------- Preencher formulário ----------

function preencherFormulario(carta) {
    campos.id.value = carta.id ?? '';
    campos.nome.value = carta.nome ?? '';
    campos.poder.value = carta.power ?? '';
    campos.vida.value = carta.health ?? '';
    campos.custo.value = carta.costAmount ?? '';

    campos.sacrificio.value = carta.costType ?? '';

    campos.tribos.value = Array.isArray(carta.tribes)
        ? carta.tribes.join(', ')
        : carta.tribes ?? '';

    campos.sigilos.value = Array.isArray(carta.sigils)
        ? carta.sigils.join(', ')
        : carta.sigils ?? '';

    campos.caracteristicas.value = Array.isArray(carta.traits)
        ? carta.traits.join(', ')
        : carta.traits ?? '';

    // Habilitar campos para edição
    Object.values(campos).forEach(campo => {
        campo.disabled = false;
    });

    mensagem.textContent = 'Carta carregada! Você pode editá-la.';
}


// ---------- Botão Buscar ----------

function buscarCartaSelecionada() {
    if (!cartaSelecionada) {
        mensagem.textContent = 'Selecione uma carta na lista primeiro.';
        return;
    }

    preencherFormulario(cartaSelecionada);
}

// ---------- Lançar update ----------
async function AtualizarCarta(CartaId, CartaNome, CartaPoder, CartaVida, CartaCusto, CartaSacrificio, TribosListadas, SigilosListados, CaracteristicasListadas) {
    
}


// ---------- Inicialização ----------

async function iniciar() {
    try {
        cartas = await buscarCartas();

        console.log('Cartas carregadas:', cartas);

    } catch (erro) {
        console.error(erro);
        mensagem.textContent = 'Não foi possível carregar as cartas.';
        return;
    }

    input.addEventListener('input', mostrarSugestoes);
    document.addEventListener('click', fecharSugestoes);
    botao.addEventListener('click', buscarCartaSelecionada);
}

iniciar();
