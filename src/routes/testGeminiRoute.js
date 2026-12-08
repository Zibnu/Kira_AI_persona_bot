const express = require("express");
const testMessageServices = require("../services/testMessage");

const router = express.Router();

router.get("/test-gemini", testMessageServices.testMessage);

module.exports = router;