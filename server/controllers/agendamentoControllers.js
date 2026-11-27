const agendamentoModels = require("../models/agendamentoModels.js")
const petModels = require("../models/petModels.js")
const { texto, erroData, hoje } = require("../utils/funcoes.js")

const duplicado = "Este pet já tem um agendamento nesta data."

module.exports = {
    listar: async (req, res) => {
        try {
            const listaAgendamentos = await agendamentoModels.listarAgendamentos()
            res.render("agendamentos/listar", { listaAgendamentos })
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao listar os agendamentos" })
        }
    },

    renderizarCadastrar: async (req, res) => {
        try {
            const listaPets = await petModels.listarPets()
            res.render("agendamentos/cadastrar", {
                listaPets, pet: "", data: "", dataMinima: hoje(), erros: []
            })
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao abrir o agendamento" })
        }
    },

    criar: async (req, res) => {
        try {
            const listaPets = await petModels.listarPets()
            const pet = texto(req.body?.pet)
            const data = texto(req.body?.data)
            const erros = []

            // O TUTOR VEM DO CADASTRO DO PET, EVITANDO COMBINAÇÕES ERRADAS
            const escolhido = listaPets.find((p) => String(p.id_pet) === pet)
            if (!escolhido) erros.push("Selecione o pet.")

            const problema = erroData(data)
            if (problema) erros.push(problema)

            if (!erros.length && await agendamentoModels.jaAgendado(escolhido.id_pet, data)) {
                erros.push(duplicado)
            }

            if (erros.length) {
                return res.status(400).render("agendamentos/cadastrar", {
                    listaPets, pet, data, dataMinima: hoje(), erros
                })
            }

            await agendamentoModels.criarAgendamento(
                data, escolhido.tutor, escolhido.id_pet, req.session.usuario.id_usuario
            )
            res.redirect("/agendamentos")
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao cadastrar o agendamento" })
        }
    },

    renderizarEditar: async (req, res) => {
        try {
            const agendamento = await agendamentoModels.buscarPorId(req.params.id)
            if (!agendamento) return res.redirect("/agendamentos")

            res.render("agendamentos/editar", {
                agendamento, data: agendamento.dt_agendamento, dataMinima: hoje(), erros: []
            })
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao buscar o agendamento" })
        }
    },

    editar: async (req, res) => {
        try {
            const agendamento = await agendamentoModels.buscarPorId(req.params.id)
            if (!agendamento) return res.redirect("/agendamentos")

            const id = agendamento.id_agendamento
            const data = texto(req.body?.data)
            let problema = erroData(data)

            if (!problema && await agendamentoModels.jaAgendado(agendamento.pet, data, id)) {
                problema = duplicado
            }

            if (problema) {
                return res.status(400).render("agendamentos/editar", {
                    agendamento, data, dataMinima: hoje(), erros: [problema]
                })
            }

            await agendamentoModels.atualizarData(id, data)
            res.redirect("/agendamentos")
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao alterar a data" })
        }
    }
}