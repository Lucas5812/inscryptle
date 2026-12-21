const USUARIOS_URL = process.env.USUARIOS_URL || 'http://localhost:3003';

// O token de login da pessoa é repassado como veio: quem valida é o serviço de usuários.
class UsuariosClient {

    static async chamar(caminho, autorizacao, opcoes = {}) {
        let resposta;
        try {
            resposta = await fetch(USUARIOS_URL + caminho, {
                ...opcoes,
                headers: { 'Content-Type': 'application/json', Authorization: autorizacao },
            });
        } catch (erro) {
            throw new Error('Serviço de Usuários indisponível.');
        }
        if (!resposta.ok) {
            throw new Error('Serviço de Usuários respondeu ' + resposta.status + '.');
        }
        return resposta.json();
    }

    static registrarPalpite(autorizacao, dados) {
        return UsuariosClient.chamar('/partidas/palpite', autorizacao, {
            method: 'POST',
            body: JSON.stringify(dados),
        });
    }

    static buscarPartida(autorizacao, desafioId) {
        return UsuariosClient.chamar('/partidas/desafio/' + desafioId, autorizacao);
    }
}

module.exports = UsuariosClient;
