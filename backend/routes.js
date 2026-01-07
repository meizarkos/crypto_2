const express = require("express");
const router = express.Router();
const { contract, contractWithSigner } = require("./contract");
const ethers = require("ethers");

router.get("/balance", async (req, res) => {
  try {
    const amount = await contract.getAmountInContract();
    res.json({
      amountWei: amount.toString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/active-riddle", async (req, res) => {
  try {
    const [question, prize] = await contract.getActiveRiddle();
    res.json({
      question,
      prize: prize.toString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/waiting-ids", async (req, res) => {
  try {
    const ids = await contract.getWaitingRiddleIds();
    res.json({
      waitingRiddleIds: ids
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/solved-ids", async (req, res) => {
  try {
    const ids = await contract.getSolvedRiddleIds();
    res.json({
      solvedRiddleIds: ids
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get("/riddle/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    if (!uuid) {
      return res.status(400).json({ error: "Missing uuid" });
    }

    const riddle = await contract.getRiddleById(uuid);
    res.json({
      question: riddle.question,
      winner: riddle.winner,
      isActive: riddle.isActive,
      timestamp: riddle.timestamp.toString(),
      prize: riddle.prize.toString(),
      isSolved: riddle.isSolved
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/waiting-ids", async (req,res) => {
  try {
    const { solution } = req.body;

    const tx = await contractWithSigner.solveActiveRiddle(solution);
    const receipt = await tx.wait();

    res.json({
      success : "U guess right congrats",
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
})

router.get("/personal-wins", async (req, res) => {
  try {
    const wins = await contractWithSigner.getPersonalWins();
    res.json({
      numberOfWin: wins.numberOfWin.toString(),
      amountWon: wins.amountWon.toString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/personal-participation", async (req, res) => {
  try {
    const participation = await contractWithSigner.getPersonalParticipation();
    res.json({
      depositNumber: participation.depositNumber.toString(),
      balanceIn: participation.balanceIn.toString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/solve", async (req, res) => {
  try {
    const { solution } = req.body;

    const tx = await contractWithSigner.solveActiveRiddle(solution);
    const receipt = await tx.wait();

    res.json({
      success : "U guess right congrats",
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.post("/set-riddle", async (req, res) => {
  try {
    const { riddle, answer, amount } = req.body;
    if (!riddle || !answer || !amount) {
      return res.status(400).json({
        error: "Missing riddle, answer, or amount"
      });
    }

    const prizeAmount = ethers.parseUnits(amount.toString(), "wei");
    const tx = await contractWithSigner.setRiddle(riddle, answer, prizeAmount);
    const receipt = await tx.wait();

    res.json({
      txHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber
    });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
