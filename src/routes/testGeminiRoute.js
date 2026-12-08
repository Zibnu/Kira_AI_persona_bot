const express = require("express");
const testMessages = require("../services/testMessage");

const router = express.Router();

router.get("/test-gemini", testMessages);

module.exports = router;