import { create } from "ipfs-http-client"

// Configure IPFS client
// Note: In a production environment, you would use your own IPFS node or a service like Infura or Pinata
const projectId = process.env.IPFS_PROJECT_ID
const projectSecret = process.env.IPFS_PROJECT_SECRET
const auth = "Basic " + Buffer.from(projectId + ":" + projectSecret).toString("base64")

const ipfsClient = create({
  host: "ipfs.infura.io",
  port: 5001,
  protocol: "https",
  headers: {
    authorization: auth,
  },
})

export async function uploadToIPFS(data: any): Promise<string> {
  try {
    // Convert data to JSON string
    const jsonData = JSON.stringify(data)

    // Add data to IPFS
    const added = await ipfsClient.add(jsonData)

    // Return the IPFS hash (CID)
    return added.path
  } catch (error) {
    console.error("Error uploading to IPFS:", error)
    throw error
  }
}

export async function getFromIPFS(cid: string): Promise<any> {
  try {
    // Get data from IPFS
    const chunks = []
    for await (const chunk of ipfsClient.cat(cid)) {
      chunks.push(chunk)
    }

    // Combine chunks and parse JSON
    const data = Buffer.concat(chunks).toString()
    return JSON.parse(data)
  } catch (error) {
    console.error("Error getting from IPFS:", error)
    throw error
  }
}
