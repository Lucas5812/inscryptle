const CartaModel = require('../models/cartaModel.js');

class CartaController {
  static async listar(req, res) {
    try {
      res.json(await CartaModel.listarCompletas());
    } catch (erro) {
      console.error('Erro ao listar cartas:', erro);
      res.status(500).json({ erro: 'Não foi possível listar as cartas.' });
    }
  };

  static async buscar(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ erro: 'Id inválido.' });
      }

      const carta = await CartaModel.buscarCompletaPorId(id);
      if (!carta) {
        return res.status(404).json({ erro: 'Carta não encontrada.' });
      }

      res.json(carta);
    } catch (erro) {
      console.error('Erro ao buscar carta:', erro);
      res.status(500).json({ erro: 'Não foi possível buscar a carta.' });
    }
  };
  static async Criar(req, res){
    try{
      const nome = String(req.params.nome);
      if(!typeof(nome) == "string"){
          return res.status(400).json({ erro: 'Nome inválido.' });
      };

      const poder = String(req.params.poder);
      if(!typeof(poder) == "string"){
        return res.status(400).json({ erro: 'Poder inválido.' });
      };

      const vida = Number(req.params.vida);
      if (!Number.isInteger(vida)) {
          return res.status(400).json({ erro: 'Vida inválida.' });
      };

      const custo = Number(req.params.custo);
      if (!Number.isInteger(custo)) {
          return res.status(400).json({ erro: 'Custo inválido.' });
      };

      const tipocusto = String(req.params.custotipo);
      if (!typeof(tipocusto) == "string"){
        return res.status(400).json({ erro: 'Custo de tipo inválido.' });
      }

      const novaCarta = CartaModel.criar(nome, poder, vida, custo, tipocusto)
      res.json(novaCarta)
    }  catch(erro){
      console.error('Erro ao criar carta:', erro);
      res.status(500).json({ erro: 'Não foi possível criar a carta.' });
    }
  };
  static async Atualizar(req, res){
    try{

      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ erro: 'Id inválido.' });
      };

      const nome = String(req.params.nome);
      if(!typeof(nome) == "string"){
          return res.status(400).json({ erro: 'Nome inválido.' });
      };

      const poder = String(req.params.poder);
      if(!typeof(poder) == "string"){
        return res.status(400).json({ erro: 'Poder inválido.' });
      };

      const vida = Number(req.params.vida);
      if (!Number.isInteger(vida)) {
          return res.status(400).json({ erro: 'Vida inválida.' });
      };

      const custo = Number(req.params.custo);
      if (!Number.isInteger(custo)) {
          return res.status(400).json({ erro: 'Custo inválido.' });
      };

      const tipocusto = String(req.params.custotipo);
      if (!typeof(tipocusto) == "string"){
        return res.status(400).json({ erro: 'Custo de tipo inválido.' });
      };
      const novaCarta = CartaModel.atualizar(id, nome, poder, vida, custo, tipocusto);
      res.json(novaCarta);

    } catch(erro){
      console.error('Erro ao atualizar carta:', erro);
      res.status(500).json({ erro: 'Não foi possível atualizar a carta.' });
    }
  };
  static async excluir(req, res){
    try{
      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        return res.status(400).json({ erro: 'Id inválido.' });
      };
      const novaCarta = CartaModel.excluir(id);
      res.json(novaCarta);

    } catch(erro){
      console.error('Erro ao excluir carta:', erro);
      res.status(500).json({ erro: 'Não foi possível deletar a carta.' });
    }
  }
}

module.exports = CartaController;