//backend>routes>codeRoutes.js

const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const runCode = require("../executor/dockerRunner");

router.post("/run", auth, async (req, res) => {
  const { code, language } = req.body;

  if (!code || typeof code !== "string") {
    return res.status(400).json({ output: "Invalid code input" });
  }

  if (!language) {
    return res.status(400).json({ output: "Language required" });
  }
  if (!["javascript", "python"].includes(language)) {
    return res.status(400).json({ output: "Invalid language" });
  }

  try {
    const output = await runCode(code, language);
    res.json({ output });
  } catch (err) {
    res.status(500).json({ error: "Execution failed" });
  }
});

module.exports = router;