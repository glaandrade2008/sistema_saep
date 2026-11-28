const db = require("../config/db.js")

module.exports = {
    listarPets: async () => {
        const sql = `SELECT p.id_pet, p.nome, p.especie, p.idade,
                            p.tutor, t.nome AS tutor_nome
                     FROM tb_pets p
                     JOIN tb_tutores t ON t.id_tutor = p.tutor
                     ORDER BY p.nome`
        const [linhas] = await db.execute(sql)
        return linhas
    },

    criarPet: async ({ nome, especie, idade, tutor }) => {
        const sql = `INSERT INTO tb_pets (nome, especie, idade, tutor)
                     VALUES (?, ?, ?, ?)`
        const [resultado] = await db.execute(sql, [nome, especie, Number(idade), Number(tutor)])
        return resultado.insertId
    }
}