const petModels = require("../models/petModels.js")
const tutorModels = require("../models/tutorModels.js")
const { texto } = require("../utils/funcoes.js")

module.exports = {
    listar: async (req, res) => {
        try {
            const listaPets = await petModels.listarPets()
            res.render("pets/listar", { listaPets })
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao listar os pets" })
        }
    },

    renderizarCadastrar: async (req, res) => {
        try {
            const listaTutores = await tutorModels.listarTutores()
            const pet = { nome: "", especie: "", idade: "", tutor: "" }
            res.render("pets/cadastrar", { pet, listaTutores, erros: [] })
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao abrir o cadastro de pet" })
        }
    },

    criar: async (req, res) => {
        try {
            const listaTutores = await tutorModels.listarTutores()
            const pet = {
                nome: texto(req.body?.nome),
                especie: texto(req.body?.especie),
                idade: texto(req.body?.idade),
                tutor: texto(req.body?.tutor)
            }
            const erros = []

            if (!pet.nome || pet.nome.length > 100) {
                erros.push("Informe o nome do pet (até 100 caracteres).")
            }
            if (!pet.especie || pet.especie.length > 100) {
                erros.push("Informe a espécie (até 100 caracteres).")
            }
            if (!/^\d+$/.test(pet.idade) || Number(pet.idade) > 100) {
                erros.push("A idade deve ser um número inteiro de 0 a 100.")
            }
            // TODO PET PRECISA SER ASSOCIADO A UM TUTOR EXISTENTE
            if (!listaTutores.some((t) => String(t.id_tutor) === pet.tutor)) {
                erros.push("Selecione o tutor do pet.")
            }

            if (erros.length) {
                return res.status(400).render("pets/cadastrar", { pet, listaTutores, erros })
            }

            await petModels.criarPet(pet)
            res.redirect("/pets")
        }
        catch (erro) {
            console.log(erro)
            res.status(500).render("erro", { mensagem: "Erro ao cadastrar o pet" })
        }
    }
}