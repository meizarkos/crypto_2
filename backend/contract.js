require("dotenv").config({ path: "../.env" });
const ethers = require("ethers");

const contractABI = [{"inputs":[],"stateMutability":"nonpayable","type":"constructor"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"depositor","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"depositNumber","type":"uint256"}],"name":"Deposit","type":"event"},{"anonymous":false,"inputs":[{"indexed":false,"internalType":"bytes32","name":"uuid","type":"bytes32"},{"indexed":false,"internalType":"string","name":"riddle","type":"string"},{"indexed":false,"internalType":"uint256","name":"prize","type":"uint256"}],"name":"NewRiddle","type":"event"},{"anonymous":false,"inputs":[],"name":"NoFund","type":"event"},{"anonymous":false,"inputs":[],"name":"NoRiddle","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"solver","type":"address"},{"indexed":true,"internalType":"bytes32","name":"riddleId","type":"bytes32"},{"indexed":false,"internalType":"uint256","name":"prize","type":"uint256"}],"name":"RiddleSolved","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"owner","type":"address"}],"name":"SetOwner","type":"event"},{"inputs":[{"internalType":"bool","name":"_activate","type":"bool"}],"name":"activatedbotOwner","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"_newOwner","type":"address"}],"name":"changeOwner","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[],"name":"getActiveRiddle","outputs":[{"internalType":"string","name":"question","type":"string"},{"internalType":"uint256","name":"prize","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"getAmountInContract","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"getPersonalParticipation","outputs":[{"internalType":"uint256","name":"depositNumber","type":"uint256"},{"internalType":"uint256","name":"balanceIn","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"getPersonalWins","outputs":[{"internalType":"uint256","name":"numberOfWin","type":"uint256"},{"internalType":"uint256","name":"amountWon","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"bytes32","name":"_uuid","type":"bytes32"}],"name":"getRiddleById","outputs":[{"internalType":"string","name":"question","type":"string"},{"internalType":"address","name":"winner","type":"address"},{"internalType":"bool","name":"isActive","type":"bool"},{"internalType":"uint256","name":"timestamp","type":"uint256"},{"internalType":"uint256","name":"prize","type":"uint256"},{"internalType":"bool","name":"isSolved","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"getSolvedRiddleIds","outputs":[{"internalType":"bytes32[]","name":"","type":"bytes32[]"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"getWaitingRiddleIds","outputs":[{"internalType":"bytes32[]","name":"","type":"bytes32[]"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"string","name":"_riddle","type":"string"},{"internalType":"string","name":"_answer","type":"string"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"setRiddle","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"string","name":"solution","type":"string"}],"name":"solveActiveRiddle","outputs":[],"stateMutability":"nonpayable","type":"function"},{"stateMutability":"payable","type":"receive"}]
const provider = new ethers.JsonRpcProvider(
  `https://${process.env.ETHEREUM_NETWORK}.infura.io/v3/${process.env.INFURA_API_KEY}`
);

const contract = new ethers.Contract(
    process.env.SEPOLIA_ADRESS,
    contractABI,
    provider
)

const signer = new ethers.Wallet(
  process.env.SIGNER_PRIVATE_KEY,
  provider
);


const contractWithSigner = contract.connect(signer);

module.exports = {
  contract,
  contractWithSigner
};