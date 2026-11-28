// IMPORTAÇÃO DO MODEL
const usuarioModels = require("../models/usuarioModels.js")


module.exports = {
    // LOGIN
    login: async (req, res) => {
        const email = texto(req.body?.email)
        const senha = texto(req.body?.senha)

        // VOLTA PARA A TELA DE LOGIN MOSTRANDO O MOTIVO DA FALHA
        const falha = (status, mensagem) =>
            res.status(status).render("login", { mensagem, email })

        try {
            if (!email || !senha) {
                return falha(400, "Preencha o e-mail e a senha.")
            }

            const usuarioLogado = await usuarioModels.login(email, senha)

            // MENSAGEM GENÉRICA: NÃO REVELA SE O ERRO FOI NO E-MAIL OU NA SENHA
            if (!usuarioLogado) {
                return falha(401, "E-mail ou senha incorretos.")
            }

            // CRIA UMA SESSÃO NOVA PARA O USUÁRIO AUTENTICADO
            req.session.regenerate((erro) => {
                if (erro) return falha(500, "Erro ao criar sessão.")

                req.session.usuario = usuarioLogado
                req.session.ultimoAcesso = Date.now()

                req.session.save((erroSalvar) => {
                    if (erroSalvar) return falha(500, "Erro ao criar sessão.")
                    res.redirect("/")
                })
            })
        }
        catch (erro) {
            console.log(erro)
            falha(500, "Erro ao fazer login.")
        }
    }
}