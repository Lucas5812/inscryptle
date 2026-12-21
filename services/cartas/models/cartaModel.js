const db = require('../config/connection');

function agruparPorCarta(linhas) {
    const mapa = new Map();
    for (const linha of linhas) {
        if (!mapa.has(linha.cartaid)) {
            mapa.set(linha.cartaid, []);
        }
        mapa.get(linha.cartaid).push(linha.name);
    }
    return mapa;
}

function converterPoder(power) {
    const numero = Number(power);
    return Number.isNaN(numero) ? power : numero;
}

class CartaModel {

    static async listarTodas() {
        const [linhas] = await db.execute('SELECT * FROM cartas');
        return linhas;
    }

    static async buscarPorId(id) {
        const [linhas] = await db.execute('SELECT * FROM cartas WHERE id = ?', [id]);
        return linhas[0];
    }

    static async listarCompletas() {
        const [cartas] = await db.execute('SELECT * FROM cartas ORDER BY id');

        const [linhasTribos] = await db.execute(`
            SELECT ct.cartaid, t.name
            FROM carta_tribo ct
            JOIN tribos t ON t.id = ct.triboid
            ORDER BY t.id
        `);

        const [linhasSigilos] = await db.execute(`
            SELECT cs.cartaid, s.name
            FROM carta_sigilo cs
            JOIN sigilos s ON s.id = cs.sigiloid
            ORDER BY s.id
        `);

        const [linhasTracos] = await db.execute(`
            SELECT cc.cartaid, c.name
            FROM carta_caracteristica cc
            JOIN caracteristicas c ON c.id = cc.caracteristicaid
            ORDER BY c.id
        `);

        const tribos = agruparPorCarta(linhasTribos);
        const sigilos = agruparPorCarta(linhasSigilos);
        const tracos = agruparPorCarta(linhasTracos);

        return cartas.map(function (c) {
            return {
                id: c.id,
                nome: c.name,
                power: converterPoder(c.power),
                health: c.health,
                costAmount: c.costamount,
                costType: c.costtype,
                tribes: tribos.get(c.id) || [],
                sigils: sigilos.get(c.id) || [],
                traits: tracos.get(c.id) || [],
            };
        });
    }

    static async buscarCompletaPorId(id) {
        const todas = await CartaModel.listarCompletas();
        return todas.find(function (c) {
            return c.id === id;
        });
    }

    static async criar(nome, poder, vida, custo, tipocusto) {
        const [resultado] = await db.execute(
            'INSERT INTO cartas (name, power, health, costamount, costtype) VALUES (?, ?, ?, ?, ?)',
            [nome, poder, vida, custo, tipocusto]
        );
        return resultado;
    }

    static async atualizar(id, nome, poder, vida, custo, tipocusto) {
        const [resultado] = await db.execute(
            'UPDATE cartas SET name = ?, power = ?, health = ?, costamount = ?, costtype = ? WHERE id = ?',
            [nome, poder, vida, custo, tipocusto, id]
        );
        return resultado;
    }

    static async excluir(id) {
        const [resultado] = await db.execute('DELETE FROM cartas WHERE id = ?', [id]);
        return resultado;
    }

    static async adicionarSigilo(cartaID, sigiloID) {
        const [resultado] = await db.execute(
            'INSERT INTO carta_sigilo (cartaid, sigiloid) VALUES (?, ?)',
            [cartaID, sigiloID]
        );
        return resultado;
    }
}

module.exports = CartaModel;
