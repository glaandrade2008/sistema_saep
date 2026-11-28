const express = require("express")
const router = express.Router()

const petControllers = require("../controllers/petControllers.js")

router.get("/", petControllers.listar)
router.get("/cadastrar", petControllers.renderizarCadastrar)
router.post("/cadastrar", petControllers.criar)

module.exports = router