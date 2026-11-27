const express = require("express")
const router = express.Router()

const agendamentoControllers = require("../controllers/agendamentoControllers.js")

// LISTAR
router.get("/", agendamentoControllers.listar)

// CADASTRAR
router.get("/cadastrar", agendamentoControllers.renderizarCadastrar)
router.post("/cadastrar", agendamentoControllers.criar)

// ALTERAR A DATA
router.get("/editar/:id", agendamentoControllers.renderizarEditar)
router.post("/editar/:id", agendamentoControllers.editar)

module.exports = router