import { ethers } from "ethers"
import fs from "fs"
import dotenv from "dotenv"

dotenv.config()

async function main() {
  // Load environment variables
  const PRIVATE_KEY = process.env.PRIVATE_KEY
  const RPC_URL = process.env.POLYGON_MUMBAI_RPC_URL

  if (!PRIVATE_KEY || !RPC_URL) {
    throw new Error("Missing environment variables. Please set PRIVATE_KEY and POLYGON_MUMBAI_RPC_URL")
  }

  // Connect to the network
  const provider = new ethers.JsonRpcProvider(RPC_URL)
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider)

  console.log(`Deploying contracts with the account: ${wallet.address}`)

  // Read the compiled contract
  const contractJSON = JSON.parse(
    fs.readFileSync("./artifacts/contracts/ProductVerification.sol/ProductVerification.json", "utf8"),
  )

  // Deploy the contract
  const ContractFactory = new ethers.ContractFactory(contractJSON.abi, contractJSON.bytecode, wallet)

  console.log("Deploying ProductVerification contract...")
  const contract = await ContractFactory.deploy()

  console.log(`Contract deployed to: ${contract.target}`)
  console.log("Transaction hash:", contract.deploymentTransaction().hash)

  // Wait for the contract to be mined
  await contract.waitForDeployment()
  console.log("Contract deployment confirmed!")

  // Save the contract address and ABI
  const deploymentInfo = {
    contractAddress: contract.target,
    abi: contractJSON.abi,
    network: "mumbai",
    deploymentTime: new Date().toISOString(),
  }

  fs.writeFileSync("./deployment-info.json", JSON.stringify(deploymentInfo, null, 2))

  console.log("Deployment information saved to deployment-info.json")
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error)
    process.exit(1)
  })
