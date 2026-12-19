// Funções de sessão compartilhadas pelas páginas (login.html, main.html...)
const CHAVE_TOKEN = 'inscryptle_token';

function pegarToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

function guardarToken(token) {
  localStorage.setItem(CHAVE_TOKEN, token);
}

function sair() {
  localStorage.removeItem(CHAVE_TOKEN);
}

// Devolve o usuário logado ou null (token ausente, expirado ou inválido)
async function usuarioLogado() {
  const token = pegarToken();
  if (!token) {
    return null;
  }
  try {
    const resposta = await fetch('/usuarios/me', {
      headers: { Authorization: 'Bearer ' + token },
    });
    if (!resposta.ok) {
      if (resposta.status === 401) {
        sair(); // token vencido ou inválido
      }
      return null;
    }
    const dados = await resposta.json();
    return dados.usuario;
  } catch (erro) {
    return null;
  }
}
