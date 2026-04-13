const express = require("express");
const agentController = require("../controllers/agentController");

const router = express.Router();

router.post("/run", agentController.run);

module.exports = router;
