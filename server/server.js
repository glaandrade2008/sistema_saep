// IMPORTAÇÃO DO MÓDULO DO EXPRESS
const express = require("express")
const app = express()

// MÓDULO DO NODE PARA LIDAR COM CAMINHO DE ARQUIVOS
const path = require("path")

// LÊ O ARQUIVO .ENV (MESMO QUE O SERVIDOR SEJA INICIADO DE OUTRA PASTA)
require("dotenv").config({ path: path.join(__dirname, ".env") })

// DEFINE A PORTA DO SERVIDOR
const port = process.env.PORT || 5000

// CONFIGURA O EJS COMO TEMPLATE ENGINE
app.set("view engine", "ejs")
app.set("views", path.join(__dirname, "../client/views"))

// FUNÇÕES DE FORMATAÇÃO DISPONÍVEIS NAS PÁGINAS
const { mascararCpf, formatarTelefone, formatarData } = require("./utils/funcoes.js")
Object.assign(app.locals, { mascararCpf, formatarTelefone, formatarData })

// MIDDLEWARES PARA LER OS DADOS ENVIADOS
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// CONFIGURAÇÃO DO EXPRESS-SESSION
const session = require("express-session")
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax" }
}))

// DISPONIBILIZA O USUÁRIO DA SESSÃO PARA O EJS USAR
app.use((req, res, next) => {
    res.locals.usuario = req.session?.usuario || null
    next()
})

// TELA DE LOGIN (TAMBÉM É USADA PARA SAIR DO SISTEMA)
const avisos = {
    acesso: "Faça login para acessar o sistema.",
    expirado: "Sua sessão expirou. Faça login novamente."
}

app.get("/login", (req, res, next) => {
    const mostrarLogin = () => {
        res.locals.usuario = null
        res.render("login", { mensagem: avisos[req.query.erro] || null, email: "" })
    }

    // SE EXISTIR UMA SESSÃO ATIVA, ELA É DESTRUÍDA
    if (!req.session.usuario) return mostrarLogin()

    req.session.destroy((erro) => {
        if (erro) return next(erro)
        res.clearCookie("connect.sid")
        mostrarLogin()
    })
})

// ROTAS DE USUÁRIO (LOGIN)
app.use("/usuarios", require("./routes/usuarioRoutes.js"))

// A PARTIR DAQUI, TODAS AS ROTAS EXIGEM LOGIN
const autenticar = require("./middlewares/auth.js")

// FUNCIONALIDADE PRINCIPAL
app.get("/", autenticar, (req, res) => {
    res.render("index")
})

app.use("/tutores", autenticar, require("./routes/tutorRoutes.js"))
app.use("/pets", autenticar, require("./routes/petRoutes.js"))
app.use("/agendamentos", autenticar, require("./routes/agendamentoRoutes.js"))

// PÁGINA NÃO ENCONTRADA
app.use((req, res) => {
    res.status(404).render("erro", { mensagem: "Página não encontrada" })
})

// TRAZ AS CONFIGURAÇÕES DO BANCO
const pool = require("./config/db.js");

// FORÇA A CONEXÃO COM O BANCO
(async () => {
    try {
        // SE O BANCO ESTIVER ATIVO, INICIA O SERVIDOR
        const conexao = await pool.getConnection()
        conexao.release()
        console.log("Banco foi conectado")

        app.listen(port, () => {
            console.log(`Servidor na porta: ${port}`)
            console.log(`Link: http://localhost:${port}/login`)
        })
    }
    catch (erro) {
        console.log("Erro ao conectar com o banco:", erro.message)
        process.exit(1)
    }
})()