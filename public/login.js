const formEntrar = document.getElementById('formEntrar');
const formCadastro = document.getElementById('formCadastro');
const abaEntrar = document.getElementById('abaEntrar');
const abaCadastro = document.getElementById('abaCadastro');
const mensagem = document.getElementById('mensagem');

function mostrarAba(cadastro) {
  formEntrar.style.display = cadastro ? 'none' : 'block';
  formCadastro.style.display = cadastro ? 'block' : 'none';
  abaEntrar.classList.toggle('ativa', !cadastro);
  abaCadastro.classList.toggle('ativa', cadastro);
  mensagem.textContent = '';
}

async function enviar(caminho, corpo) {
  const resposta = await fetch(caminho, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  const dados = await resposta.json().catch(function () { return {}; });
  if (!resposta.ok) {
    throw new Error(dados.erro || 'Algo deu errado. Tente de novo.');
  }
  return dados;
}

function concluir(dados) {
  guardarToken(dados.token);
  window.location.href = 'main.html';
}

abaEntrar.addEventListener('click', function () { mostrarAba(false); });
abaCadastro.addEventListener('click', function () { mostrarAba(true); });

formEntrar.addEventListener('submit', async function (e) {
  e.preventDefault();
  mensagem.textContent = '';
  try {
    const dados = await enviar('/usuarios/login', {
      email: document.getElementById('loginEmail').value,
      senha: document.getElementById('loginSenha').value,
    });
    concluir(dados);
  } catch (erro) {
    mensagem.textContent = erro.message;
  }
});

formCadastro.addEventListener('submit', async function (e) {
  e.preventDefault();
  mensagem.textContent = '';

  const senha = document.getElementById('cadSenha').value;
  if (senha !== document.getElementById('cadSenhaConf').value) {
    mensagem.textContent = 'As senhas não são iguais.';
    return;
  }

  try {
    const dados = await enviar('/usuarios/cadastro', {
      nome: document.getElementById('cadNome').value,
      email: document.getElementById('cadEmail').value,
      senha: senha,
    });
    concluir(dados);
  } catch (erro) {
    mensagem.textContent = erro.message;
  }
});

document.getElementById('mostrarSenha').addEventListener('change', function (e) {
  const tipo = e.target.checked ? 'text' : 'password';
  document.getElementById('cadSenha').type = tipo;
  document.getElementById('cadSenhaConf').type = tipo;
});

usuarioLogado().then(function (usuario) {
  if (usuario) {
    window.location.href = 'main.html';
  }
});
