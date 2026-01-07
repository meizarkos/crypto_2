const { Web3 } = require("web3")

// Loading the contract ABI and Bytecode
// (the results of a previous compilation step)
const fs = require("fs")
const { abi, bytecode } = JSON.parse(fs.readFileSync("RiddleContract.json"))

async function main() {
  // Configuring the connection to an Ethereum node
  const network = process.env.ETHEREUM_NETWORK
  const web3 = new Web3(
    new Web3.providers.HttpProvider(
      `https://${network}.infura.io/v3/${process.env.INFURA_API_KEY}`
    )
  )
  // Creating a signing account from a private key
  const signer = web3.eth.accounts.privateKeyToAccount(
    "0x" + process.env.SIGNER_PRIVATE_KEY
  )
  web3.eth.accounts.wallet.add(signer)

  // Using the signing account to deploy the contract
    const contractInstance = new web3.eth.Contract(abi);
    const deployTx = contractInstance.deploy({ data: bytecode });
    const gasEstimate = await deployTx.estimateGas({ from: signer.address });
    const deployed = await deployTx.send({ from: signer.address, gas: gasEstimate + BigInt(10000) })
    .once("transactionHash", (txhash) => {
      console.log(`Mining deployment transaction ...`)
      console.log(`https://${network}.etherscan.io/tx/${txhash}`)
    })
  // The contract is now deployed on chain!
  console.log(`Contract deployed at ${deployed.options.address}`)
  console.log(
    `Add DEMO_CONTRACT to the .env file to store the contract address: ${deployed.options.address}`
  )
}

require("dotenv").config()
main()