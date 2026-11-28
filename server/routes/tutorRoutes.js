const express = require("express")
const router = express.Router()

const tutorControllers = require("../controllers/tutorControllers.js")

// LISTAR E BUSCAR
router.get("/", tutorControllers.listar)

// CADASTRAR
router.get("/cadastrar", tutorControllers.renderizarCadastrar)
router.post("/cadastrar", tutorControllers.criar)

// EDITAR
router.get("/editar/:id", tutorControllers.renderizarEditar)
router.post("/editar/:id", tutorControllers.editar)

module.exports = router