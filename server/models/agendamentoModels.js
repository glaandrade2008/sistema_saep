const db = require("../config/db.js")

module.exports = {
    // TODOS OS DADOS DO TUTOR E DO PET, ORDENADOS PELA DATA
    listarAgendamentos: async () => {
        const sql = `SELECT a.id_agendamento, a.dt_agendamento,
                            t.id_tutor, t.nome AS tutor_nome,
                            CAST(AES_DECRYPT(t.cpf, ?) AS CHAR) AS tutor_cpf,
                            t.telefone AS tutor_telefone, t.email AS tutor_email,
                            p.id_pet, p.nome AS pet_nome, p.especie, p.idade
                     FROM tb_agendamento a
                     JOIN tb_tutores t ON t.id_tutor = a.tutor
                     JOIN tb_pets p ON p.id_pet = a.pet
                     ORDER BY a.dt_agendamento ASC, a.id_agendamento ASC`
        const [linhas] = await db.execute(sql, [process.env.CHAVE_CPF])
        return linhas
    },

    buscarPorId: async (id) => {
        const sql = `SELECT a.id_agendamento, a.dt_agendamento, a.pet,
                            t.nome AS tutor_nome, p.nome AS pet_nome
                     FROM tb_agendamento a
                     JOIN tb_tutores t ON t.id_tutor = a.tutor
                     JOIN tb_pets p ON p.id_pet = a.pet
                     WHERE a.id_agendamento = ?`
        const [linhas] = await db.execute(sql, [id])
        return linhas[0]
    },

    jaAgendado: async (pet, data, idIgnorado = 0) => {
        const sql = `SELECT id_agendamento FROM tb_agendamento
                     WHERE pet = ? AND dt_agendamento = ? AND id_agendamento <> ?`
        const [linhas] = await db.execute(sql, [pet, data, idIgnorado])
        return linhas.length > 0
    },

    criarAgendamento: async (data, tutor, pet, usuario) => {
        const sql = `INSERT INTO tb_agendamento (dt_agendamento, tutor, pet, usuario)
                     VALUES (?, ?, ?, ?)`
        const [resultado] = await db.execute(sql, [data, tutor, pet, usuario])
        return resultado.insertId
    },

    atualizarData: async (id, data) => {
        const sql = `UPDATE tb_agendamento SET dt_agendamento = ? WHERE id_agendamento = ?`
        const [resultado] = await db.execute(sql, [data, id])
        return resultado.affectedRows
    }
}