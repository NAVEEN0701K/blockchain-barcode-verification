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

  // Load deployment info
  const deploymentInfo = JSON.parse(fs.readFileSync("./deployment-info.json", "utf8"))
  const contractAddress = deploymentInfo.contractAddress
  const abi = deploymentInfo.abi

  // Connect to the network
  const provider = new ethers.JsonRpcProvider(RPC_URL)
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider)

  console.log(`Interacting with contract at: ${contractAddress}`)
  console.log(`Using account: ${wallet.address}`)

  // Create contract instance
  const contract = new ethers.Contract(contractAddress, abi, wallet)

  // Register a manufacturer (example values)
  const manufacturerAddress = process.argv[2] || wallet.address // Use provided address or default to the deployer
  const manufacturerName = "Example Manufacturer"
  const manufacturerDetails = "Trusted manufacturer of premium products"

  console.log(`Registering manufacturer: ${manufacturerName} (${manufacturerAddress})`)

  // Call the contract
  const tx = await contract.registerManufacturer(manufacturerAddress, manufacturerName, manufacturerDetails)

  console.log(`Transaction hash: ${tx.hash}`)
  console.log("Waiting for transaction confirmation...")

  // Wait for the transaction to be mined
  await tx.wait()

  console.log("Manufacturer registration confirmed!")

  // Verify the registration
  const manufacturerInfo = await contract.getManufacturerDetails(manufacturerAddress)

  console.log("\nManufacturer details:")
  console.log(`- Is registered: ${manufacturerInfo[0]}`)
  console.log(`- Name: ${manufacturerInfo[1]}`)
  console.log(`- Details: ${manufacturerInfo[2]}`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Error:", error)
    process.exit(1)
  })
