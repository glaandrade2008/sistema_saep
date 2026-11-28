// PROTEGE AS ROTAS E CONTROLA O TEMPO DE EXPIRAÇÃO DA SESSÃO
module.exports = (req, res, next) => {
    // SEM USUÁRIO NA SESSÃO, VOLTA PARA O LOGIN
    if (!req.session.usuario) {
        return res.redirect("/login?erro=acesso")
    }

    const minutos = Number(process.env.TEMPO_SESSAO_MINUTOS) || 10
    const tempoParado = Date.now() - req.session.ultimoAcesso

    // PASSOU DO TEMPO SEM ATIVIDADE: ENCERRA A SESSÃO
    if (tempoParado > minutos * 60 * 1000) {
        return req.session.destroy((erro) => {
            if (erro) return next(erro)
            res.clearCookie("connect.sid")
            res.redirect("/login?erro=expirado")
        })
    }

    // RENOVA O TEMPO A CADA ACESSO
    req.session.ultimoAcesso = Date.now()
    next()
}