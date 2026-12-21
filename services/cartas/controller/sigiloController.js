const SigiloModel = require('../models/sigiloModel.js');

class SigilosController{
    static async Listar(req, res){
        try {
        res.json(await SigiloModel.listarTodas());
        } catch (erro) {
        console.error('Erro ao listar sigilos:', erro);
        res.status(500).json({ erro: 'Não foi possível listar os sigilos.' });
        }
    };
    static async Buscar(req, res){
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ erro: 'Id inválido.' });
            }

            const sigilo = await SigiloModel.buscarPorId(id);
            if (!sigilo) {
                return res.status(404).json({ erro: 'sigilo não encontrado.' });
            }

            res.json(sigilo);
        } catch (erro) {
            console.error('Erro ao buscar sigilo:', erro);
            res.status(500).json({ erro: 'Não foi possível buscar o sigilo.' });
        }
    };
    static async Criar(req, res){
        try{
            const nome = String(req.params.nome);
            const descricao = String(req.params.descricao);
            if(!typeof(nome) == "string"){
                return res.status(400).json({ erro: 'Nome inválido.' });
            };
            const novosigilo = SigiloModel.criar(nome, descricao);
            res.json(novosigilo);

        } catch (erro) {
            console.error('Erro ao criar sigilo:', erro);
            res.status(500).json({ erro: 'Não foi possível cadastrar o sigilo.' });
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
            const novosigilo = SigiloModel.atualizar(id, nome, descricao);
            res.json(novosigilo)

        } catch(erro){
            console.error('Erro ao atualizar sigilo:', erro);
            res.status(500).json({ erro: 'Não foi possível atualizar o sigilo.' });
        }
    };
    static async Excluir(res,req){
        try{
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ erro: 'Id inválido.' });
            };
            const novosigilo = SigiloModel.excluir(id);
            res.json(novosigilo);
        } catch(erro){
            console.error('Erro ao excluir sigilo:', erro);
            res.status(500).json({ erro: 'Não foi possível deletar o sigilo.' });
        }
    };
}
module.exports = SigilosController;