const tutorModels = require("../models/tutorModels.js")


// COLETA OS DADOS DO FORMULÁRIO
const dadosDoFormulario = (body = {}) => ({
    nome: texto(body.nome),
    cpf: somenteNumeros(body.cpf),
    telefone: somenteNumeros(body.telefone),
    email: texto(body.email)
})

// REGRAS USADAS NO CADASTRO E NA EDIÇÃO
const validar = async (tutor, id = 0) => {
    const erros = []

    if (!tutor.nome || tutor.nome.length > 100) {
        erros.push("Informe o nome (até 100 caracteres).")
    }
    if (tutor.cpf.length !== 11) {
        erros.push("O CPF deve ter 11 números.")
    } else if (await tutorModels.cpfJaCadastrado(tutor.cpf, id)) {
        erros.push("Este CPF já está cadastrado.")
    }
    if (tutor.telefone.length < 10 || tutor.telefone.length > 11) {
        erros.push("O telefone deve ter DDD e número (10 ou 11 dígitos).")
    }
    if (!tutor.email || test(tutor.email) || tutor.email.length > 100) {
        erros.push("Informe um e-mail válido.")
    }

    return erros
}

module.exports = {
    // LISTAR E BUSCAR
    listar: async (req, res) => {
        try {
            const busca = texto(req.query.busca)
            const listaTutores = await tutorModels.listarTutores(busca)
            res.render("tutores/listar", { listaTutores, busca })
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao listar os tutores" })
        }
    },

    // CADASTRAR
    renderizarCadastrar: (req, res) => {
        const tutor = { nome: "", cpf: "", telefone: "", email: "" }
        res.render("tutores/cadastrar", { tutor, erros: [] })
    },
    criar: async (req, res) => {
        try {
            const tutor = dadosDoFormulario(req.body)
            const erros = await validar(tutor)

            if (erros.length) {
                return res.status(400).render("tutores/cadastrar", { tutor, erros })
            }

            await tutorModels.criarTutor(tutor)
            res.redirect("/tutores")
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao cadastrar o tutor" })
        }
    },

    // EDITAR
    renderizarEditar: async (req, res) => {
        try {
            const tutor = await tutorModels.buscarPorId(req.params.id)
            if (!tutor) return res.redirect("/tutores")

            res.render("tutores/editar", { tutor, id: tutor.id_tutor, erros: [] })
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao buscar o tutor" })
        }
    },
    editar: async (req, res) => {
        try {
            const existente = await tutorModels.buscarPorId(req.params.id)
            if (!existente) return res.redirect("/tutores")

            const id = existente.id_tutor
            const tutor = dadosDoFormulario(req.body)
            const erros = await validar(tutor, id)

            if (erros.length) {
                return res.status(400).render("tutores/editar", { tutor, id, erros })
            }

            await tutorModels.atualizarTutor(id, tutor)
            res.redirect("/tutores")
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao editar o tutor" })
        }
    }
}