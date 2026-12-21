const CaracteristicasModel = require('../models/caracteristicasModel.js');

class CaracteristicasController{
    static async Listar(req, res){
        try {
        res.json(await CaracteristicasModel.listarCompletas());
        } catch (erro) {
        console.error('Erro ao listar Características:', erro);
        res.status(500).json({ erro: 'Não foi possível listar as características.' });
        }
    };
    static async Buscar(req, res){
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ erro: 'Id inválido.' });
            }

            const caracteristica = await CaracteristicasModel.buscarPorId(id);
            if (!caracteristica) {
                return res.status(404).json({ erro: 'Característica não encontrada.' });
            }

            res.json(carta);
        } catch (erro) {
            console.error('Erro ao buscar caracteristica:', erro);
            res.status(500).json({ erro: 'Não foi possível buscar a característica.' });
        }
    };
    static async Criar(req, res){
        try{
            const nome = String(req.params.nome);
            const descricao = String(req.params.descricao);
            if(!typeof(nome) == "string"){
                return res.status(400).json({ erro: 'Nome inválido.' });
            };
            const novacaracteristica = CaracteristicasModel.criar(nome, descricao)
            res.json(novacaracteristica)

        } catch (erro) {
            console.error('Erro ao criar característica:', erro);
            res.status(500).json({ erro: 'Não foi possível cadastrar a característica.' });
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
            const novacaracteristica = CaracteristicasModel.atualizar(id, nome, descricao);
            res.json(novacaracteristica)

        } catch(erro){
            console.error('Erro ao atualizar característica:', erro);
            res.status(500).json({ erro: 'Não foi possível atualizar a característica.' });
        }
    };
    static async Excluir(res,req){
        try{
            const id = Number(req.params.id);
            if (!Number.isInteger(id)) {
                return res.status(400).json({ erro: 'Id inválido.' });
            };
            const novacaracteristica = CaracteristicasModel.excluir(id);
            res.json(novacaracteristica)
        } catch(erro){
            console.error('Erro ao excluir característica:', erro);
            res.status(500).json({ erro: 'Não foi possível deletar a característica.' });
        }
    };
}
module.exports = CaracteristicasController;