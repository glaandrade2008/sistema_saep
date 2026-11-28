
// IMPORTANDO AS CONFIGURAÇÕES DO BANCO
const db = require("../config/db.js")
const bcrypt = require("bcrypt")

module.exports = {
    // LOGIN
    login: async (email, senha) => {
        const emailLimpo = String(email).trim().toLowerCase()

        const sql = `
            SELECT id_usuario, nome, senha
            FROM tb_usuarios
            WHERE email = ?
        `

        const [resultado] = await db.execute(sql, [emailLimpo])
        const usuario = resultado[0]

        // VERIFICA SE O USUÁRIO EXISTE
        if (!usuario) {
            return null
        }

        // COMPARA A SENHA COM O HASH DO BANCO
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha)

        if (!senhaCorreta) {
            return null
        }

        // NÃO ENVIA A SENHA PARA A SESSÃO
        return {
            id_usuario: usuario.id_usuario,
            nome: usuario.nome
        }
    }
}
