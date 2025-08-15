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

  // Check if the wallet is a registered manufacturer
  const manufacturerInfo = await contract.getManufacturerDetails(wallet.address)

  if (!manufacturerInfo[0]) {
    console.log("This wallet is not registered as a manufacturer. Please register first.")
    process.exit(1)
  }

  // Product details (example values)
  const barcode = process.argv[2] || "123456789012" // Use provided barcode or default
  const productName = "Premium Headphones"
  const ipfsHash = "QmXyZ123456789" // This would normally come from IPFS upload
  const batchNumber = "BT2023-04"
  const productionDate = "2023-04-15"

  console.log(`Registering product: ${productName} (${barcode})`)

  // Call the contract
  const tx = await contract.registerProduct(barcode, productName, ipfsHash, batchNumber, productionDate)

  console.log(`Transaction hash: ${tx.hash}`)
  console.log("Waiting for transaction confirmation...")

  // Wait for the transaction to be mined
  await tx.wait()

  console.log("Product registration confirmed!")

  // Verify the registration
  const productInfo = await contract.getProductDetails(barcode)

  console.log("\nProduct details:")
  console.log(`- Exists: ${productInfo[0]}`)
  console.log(`- Manufacturer: ${productInfo[1]}`)
  console.log(`- Product Name: ${productInfo[2]}`)
  console.log(`- IPFS Hash: ${productInfo[3]}`)
  console.log(`- Registration Timestamp: ${new Date(Number(productInfo[4]) * 1000).toISOString()}`)
  console.log(`- Batch Number: ${productInfo[5]}`)
  console.log(`- Production Date: ${productInfo[6]}`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Error:", error)
    process.exit(1)
  })
