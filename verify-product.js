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

  // Barcode to verify
  const barcode = process.argv[2]

  if (!barcode) {
    console.log("Please provide a barcode to verify as a command line argument")
    process.exit(1)
  }

  console.log(`Verifying product with barcode: ${barcode}`)

  // Call the contract to verify the product
  const isAuthentic = await contract.verifyProduct(barcode)

  console.log(`\nVerification result: ${isAuthentic ? "AUTHENTIC" : "NOT AUTHENTIC"}`)

  // If authentic, get the product details
  if (isAuthentic) {
    const productInfo = await contract.getProductDetails(barcode)

    console.log("\nProduct details:")
    console.log(`- Manufacturer: ${productInfo[1]}`)
    console.log(`- Product Name: ${productInfo[2]}`)
    console.log(`- IPFS Hash: ${productInfo[3]}`)
    console.log(`- Registration Timestamp: ${new Date(Number(productInfo[4]) * 1000).toISOString()}`)
    console.log(`- Batch Number: ${productInfo[5]}`)
    console.log(`- Production Date: ${productInfo[6]}`)

    // Get manufacturer details
    const manufacturerInfo = await contract.getManufacturerDetails(productInfo[1])

    console.log("\nManufacturer details:")
    console.log(`- Name: ${manufacturerInfo[1]}`)
    console.log(`- Details: ${manufacturerInfo[2]}`)
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Error:", error)
    process.exit(1)
  })
