// IMPORTAÇÃO DO MÓDULO DO EXPRESS
const express = require("express")
const router = express.Router()

// IMPORTAR O CONTROLLER DO USUÁRIO
const usuarioControllers = require("../controllers/usuarioControllers.js")

// LOGIN
router.post("/login", usuarioControllers.login)

// EXPORTAR O ROUTER
module.exports = router