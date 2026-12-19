const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UsuarioModel = require('../models/usuarioModel.js');

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// hash de mentira: usado quando o email não existe, para o login demorar o mesmo tempo
const HASH_FALSO = bcrypt.hashSync('senha-que-nunca-sera-usada', 10);

function publico(usuario) {
  return { id: usuario.id, nome: usuario.nome, email: usuario.email, tipo: usuario.tipo };
}

function gerarToken(usuario) {
  return jwt.sign({ tipo: usuario.tipo }, process.env.JWT_SECRET, {
    subject: String(usuario.id),
    expiresIn: process.env.JWT_EXPIRA || '1d',
  });
}

class UsuarioController {
  static async cadastrar(req, res) {
    try {
      const corpo = req.body || {};
      const nome = String(corpo.nome || '').trim();
      const email = String(corpo.email || '').trim().toLowerCase();
      const senha = String(corpo.senha || '');

      if (nome.length < 3 || nome.length > 50) {
        return res.status(400).json({ erro: 'O nome de usuário deve ter entre 3 e 50 caracteres.' });
      }
      if (!EMAIL_VALIDO.test(email) || email.length > 100) {
        return res.status(400).json({ erro: 'Informe um email válido.' });
      }
      if (senha.length < 6) {
        return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres.' });
      }
      if (Buffer.byteLength(senha) > 72) {
        return res.status(400).json({ erro: 'A senha pode ter no máximo 72 caracteres.' });
      }

      if (await UsuarioModel.buscarPorEmail(email)) {
        return res.status(409).json({ erro: 'Já existe uma conta com esse email.' });
      }
      if (await UsuarioModel.buscarPorNome(nome)) {
        return res.status(409).json({ erro: 'Esse nome de usuário já está em uso.' });
      }

      const hash = await bcrypt.hash(senha, 10);
      let id;
      try {
        id = await UsuarioModel.criar(nome, email, hash);
      } catch (erro) {
        // duas pessoas cadastrando o mesmo email/nome ao mesmo tempo: o UNIQUE do banco barra
        if (erro.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ erro: 'Email ou nome de usuário já cadastrado.' });
        }
        throw erro;
      }

      const usuario = await UsuarioModel.buscarPorId(id);
      res.status(201).json({ usuario: publico(usuario), token: gerarToken(usuario) });
    } catch (erro) {
      console.error('Erro ao cadastrar usuário:', erro);
      res.status(500).json({ erro: 'Não foi possível concluir o cadastro.' });
    }
  }

  static async entrar(req, res) {
    try {
      const corpo = req.body || {};
      const email = String(corpo.email || '').trim().toLowerCase();
      const senha = String(corpo.senha || '');

      if (!email || !senha) {
        return res.status(400).json({ erro: 'Informe email e senha.' });
      }

      const usuario = await UsuarioModel.buscarPorEmail(email);
      const confere = await bcrypt.compare(senha, usuario ? usuario.senha : HASH_FALSO);

      // mesma mensagem para "email não existe" e "senha errada"
      if (!usuario || !confere) {
        return res.status(401).json({ erro: 'Email ou senha incorretos.' });
      }

      res.json({ usuario: publico(usuario), token: gerarToken(usuario) });
    } catch (erro) {
      console.error('Erro ao fazer login:', erro);
      res.status(500).json({ erro: 'Não foi possível fazer login.' });
    }
  }

  // Quem sou eu? Usado pelo site para saber se o token guardado ainda vale
  static async eu(req, res) {
    try {
      const usuario = await UsuarioModel.buscarPorId(req.usuario.id);
      if (!usuario) {
        return res.status(401).json({ erro: 'Usuário não existe mais.' });
      }
      res.json({ usuario: publico(usuario) });
    } catch (erro) {
      console.error('Erro ao buscar usuário logado:', erro);
      res.status(500).json({ erro: 'Não foi possível buscar o usuário.' });
    }
  }
}

module.exports = UsuarioController;
