const TribosModel = require('../models/triboModel.js');

class TribosController{
    static async Listar(req, res){
        try {
        res.json(await TribosModel.listarTodas());
        } catch (erro) {
        console.error('Erro ao listar tribos:', erro);
        res.status(500).json({ erro: 'Não foi possível listar as tribos.' });
        }
    };
    static async Buscar(req, res){
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ erro: 'Id inválido.' });
            }

            const tribo = await TribosModel.buscarPorId(id);
            if (!tribo) {
                return res.status(404).json({ erro: 'tribo não encontrada.' });
            }

            res.json(tribo);
        } catch (erro) {
            console.error('Erro ao buscar tribo:', erro);
            res.status(500).json({ erro: 'Não foi possível buscar a tribo.' });
        }
    };
    static async Criar(req, res){
        try{
            const nome = String(req.params.nome);
            const descricao = String(req.params.descricao);
            if(!typeof(nome) == "string"){
                return res.status(400).json({ erro: 'Nome inválido.' });
            };
            const novatribo = TribosModel.criar(nome, descricao);
            res.json(novatribo);

        } catch (erro) {
            console.error('Erro ao criar tribo:', erro);
            res.status(500).json({ erro: 'Não foi possível cadastrar a tribo.' });
        }

    };
    static async Atualizar(req, res){
        try{
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ erro: 'Id inválido.' });
            }
            const nome = String(req.params.nome);
            const descricao = String(req.params.descricao);
            if(!typeof(nome) == "string"){
                return res.status(400).json({ erro: 'Nome inválido.' });
            };
            const novatribo = TribosModel.atualizar(id, nome, descricao);
            res.json(novatribo)

        } catch(erro){
            console.error('Erro ao atualizar tribo:', erro);
            res.status(500).json({ erro: 'Não foi possível atualizar a tribo.' });
        }
    };
    static async Excluir(res,req){
        try{
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ erro: 'Id inválido.' });
            };
            const novatribo = TribosModel.excluir(id);
            res.json(novatribo);
        } catch(erro){
            console.error('Erro ao excluir característica:', erro);
            res.status(500).json({ erro: 'Não foi possível deletar a característica.' });
        }
    };
}
module.exports = TribosController;