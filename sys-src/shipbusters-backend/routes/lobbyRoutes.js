const express = require("express");
const router = express.Router();

// Route um eine Lobby über seine ID beizutreten
router.get("/join/:gameId", (req, res) => {
  const { gameId } = req.params;
  res.send(`Du möchtest Spiel ${gameId} beitreten`);
});

module.exports = router;
