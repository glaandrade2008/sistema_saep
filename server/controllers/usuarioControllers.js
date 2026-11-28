
// IMPORTAÇÃO DO MODEL
const usuarioModels = require("../models/usuarioModels.js")

module.exports = {
    // LOGIN
    login: async (req, res) => {
        const email = String(req.body?.email ?? "").trim()
        const senha = String(req.body?.senha ?? "")

        // VOLTA PARA A TELA DE LOGIN MOSTRANDO O MOTIVO DA FALHA
        const falha = (status, mensagem) =>
            res.status(status).render("login", { mensagem, email })

        try {
            if (!email || !senha) {
                return falha(400, "Preencha o e-mail e a senha.")
            }

            const usuarioLogado = await usuarioModels.login(email, senha)

            // MENSAGEM GENÉRICA
            if (!usuarioLogado) {
                return falha(401, "E-mail ou senha incorretos.")
            }

            // CRIA UMA SESSÃO NOVA
            req.session.regenerate((erro) => {
                if (erro) {
                    return falha(500, "Erro ao criar sessão.")
                }

                req.session.usuario = usuarioLogado
                req.session.ultimoAcesso = Date.now()

                req.session.save((erroSalvar) => {
                    if (erroSalvar) {
                        return falha(500, "Erro ao criar sessão.")
                    }

                    res.redirect("/")
                })
            })
        }
        catch (erro) {
            console.log(erro)
            return falha(500, "Erro ao fazer login.")
        }
    }
}
