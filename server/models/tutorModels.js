const db = require("../config/db.js")

const chave = () => process.env.CHAVE_CPF

// DESCRIPTOGRAFA O CPF NA CONSULTA
const selecao = `SELECT id_tutor, nome,
                        CAST(AES_DECRYPT(cpf, ?) AS CHAR) AS cpf,
                        telefone, email
                 FROM tb_tutores`

module.exports = {
    // READ (COM BUSCA OPCIONAL)
    listarTutores: async (busca = "") => {
        let sql = selecao
        const valores = [chave()]

        if (busca) {
            // IMPEDE QUE % E _ DIGITADOS FUNCIONEM COMO CURINGAS
            const termo = `%${busca.replace(/[\\%_]/g, "\\$&")}%`

            // CPF E TELEFONE PODEM SER DIGITADOS COM PONTOS, TRAÇOS OU PARÊNTESES
            const numeros = busca.replace(/\D/g, "")
            const termoNumero = /^[\d\s().-]+$/.test(busca) && numeros ? `%${numeros}%` : termo

            sql += ` WHERE nome LIKE ? OR email LIKE ? OR telefone LIKE ?
                     OR CAST(AES_DECRYPT(cpf, ?) AS CHAR) LIKE ?`
            valores.push(termo, termo, termoNumero, chave(), termoNumero)
        }

        sql += ` ORDER BY nome`
        const [linhas] = await db.execute(sql, valores)
        return linhas
    },

    buscarPorId: async (id) => {
        const [linhas] = await db.execute(`${selecao} WHERE id_tutor = ?`, [chave(), id])
        return linhas[0]
    },

    cpfJaCadastrado: async (cpf, idIgnorado) => {
        const sql = `SELECT id_tutor FROM tb_tutores
                     WHERE cpf = AES_ENCRYPT(?, ?) AND id_tutor <> ?`
        const [linhas] = await db.execute(sql, [cpf, chave(), idIgnorado])
        return linhas.length > 0
    },

    // CREATE - O CPF É GRAVADO CRIPTOGRAFADO
    criarTutor: async ({ nome, cpf, telefone, email }) => {
        const sql = `INSERT INTO tb_tutores (nome, cpf, telefone, email)
                     VALUES (?, AES_ENCRYPT(?, ?), ?, ?)`
        const [resultado] = await db.execute(sql, [nome, cpf, chave(), telefone, email])
        return resultado.insertId
    },

    // UPDATE
    atualizarTutor: async (id, { nome, cpf, telefone, email }) => {
        const sql = `UPDATE tb_tutores
                     SET nome = ?, cpf = AES_ENCRYPT(?, ?), telefone = ?, email = ?
                     WHERE id_tutor = ?`
        const [resultado] = await db.execute(sql, [nome, cpf, chave(), telefone, email, id])
        return resultado.affectedRows
    }
}