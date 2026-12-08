const express = require("express");
const testMessage = require("../services/testMessage");

const router = express.Router();

router.get("/test-gemini", testMessage);

module.exports = router;