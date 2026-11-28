// IMPORTANDO AS CONFIGURAÇÕES DO BANCO
const db = require("../config/db.js")
const bcrypt = require("bcrypt")

module.exports = {
    // LOGIN
    login: async (email, senha) => {
        const sql = `SELECT id_usuario, nome, senha FROM tb_usuarios WHERE email = ?`
        const [resultado] = await db.execute(sql, [email])
        const usuario = resultado[0]

        // COMPARA A SENHA DIGITADA COM O HASH GRAVADO NO BANCO
        if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
            return null
        }

        // A SENHA NÃO VAI PARA A SESSÃO
        return { id_usuario: usuario.id_usuario, nome: usuario.nome }
    }
}