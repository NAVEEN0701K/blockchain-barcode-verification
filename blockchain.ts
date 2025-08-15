import { ethers } from "ethers"
import ProductVerificationABI from "../artifacts/contracts/ProductVerification.sol/ProductVerification.json"

// Contract address (would be loaded from environment variables or deployment info)
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || ""

// Create a provider
const getProvider = () => {
  // Use different providers based on environment
  if (process.env.NODE_ENV === "production") {
    return new ethers.JsonRpcProvider(process.env.POLYGON_RPC_URL)
  } else {
    return new ethers.JsonRpcProvider(process.env.POLYGON_MUMBAI_RPC_URL)
  }
}

// Create a contract instance
const getContract = (signerOrProvider: ethers.Signer | ethers.Provider) => {
  return new ethers.Contract(CONTRACT_ADDRESS, ProductVerificationABI.abi, signerOrProvider)
}

// Verify a product
export async function verifyProduct(barcode: string): Promise<any> {
  try {
    const provider = getProvider()
    const contract = getContract(provider)

    // Call the verifyProduct function
    const isAuthentic = await contract.verifyProduct(barcode)

    if (!isAuthentic) {
      return { isAuthentic: false }
    }

    // Get product details
    const productDetails = await contract.getProductDetails(barcode)

    // Format the product details
    const product = {
      isAuthentic: true,
      productName: productDetails[2],
      manufacturer: productDetails[1],
      ipfsHash: productDetails[3],
      registrationTimestamp: Number(productDetails[4]),
      batchNumber: productDetails[5],
      productionDate: productDetails[6],
    }

    // Get manufacturer details
    const manufacturerInfo = await contract.getManufacturerDetails(product.manufacturer)

    // Add manufacturer info to the product
    product.manufacturerName = manufacturerInfo[1]
    product.manufacturerDetails = manufacturerInfo[2]

    return product
  } catch (error) {
    console.error("Error verifying product:", error)
    throw error
  }
}

// Register a product
export async function registerProduct(
  signer: ethers.Signer,
  barcode: string,
  productName: string,
  ipfsHash: string,
  batchNumber: string,
  productionDate: string,
): Promise<any> {
  try {
    const contract = getContract(signer)

    // Call the registerProduct function
    const tx = await contract.registerProduct(barcode, productName, ipfsHash, batchNumber, productionDate)

    // Wait for the transaction to be mined
    const receipt = await tx.wait()

    return {
      success: true,
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
    }
  } catch (error) {
    console.error("Error registering product:", error)
    throw error
  }
}

// Get all products for a manufacturer
export async function getManufacturerProducts(manufacturerAddress: string): Promise<any[]> {
  // Note: This is a simplified implementation
  // In a real application, you would need to use events or a subgraph to get all products
  // This is because Solidity doesn't support returning arrays of structs directly

  try {
    const provider = getProvider()
    const contract = getContract(provider)

    // Get product registered events for this manufacturer
    const filter = contract.filters.ProductRegistered(null, manufacturerAddress)
    const events = await contract.queryFilter(filter)

    // Get product details for each event
    const products = await Promise.all(
      events.map(async (event) => {
        const barcode = event.args[0]
        const productDetails = await contract.getProductDetails(barcode)

        return {
          barcode,
          productName: productDetails[2],
          ipfsHash: productDetails[3],
          registrationTimestamp: Number(productDetails[4]),
          batchNumber: productDetails[5],
          productionDate: productDetails[6],
        }
      }),
    )

    return products
  } catch (error) {
    console.error("Error getting manufacturer products:", error)
    throw error
  }
}
