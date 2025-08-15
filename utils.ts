import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// IPFS helper functions
export async function uploadToIPFS(data: any): Promise<string> {
  try {
    const response = await fetch("/api/ipfs-upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || "Failed to upload to IPFS")
    }

    return result.ipfsHash
  } catch (error) {
    console.error("IPFS upload error:", error)
    throw error
  }
}

// Blockchain helper functions
export async function verifyProductOnChain(barcode: string): Promise<any> {
  try {
    const response = await fetch(`/api/verify?code=${encodeURIComponent(barcode)}`)

    if (!response.ok) {
      throw new Error("Failed to verify product")
    }

    return await response.json()
  } catch (error) {
    console.error("Verification error:", error)
    throw error
  }
}

export async function registerProductOnChain(productData: any): Promise<any> {
  try {
    const response = await fetch("/api/register-product", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(productData),
    })

    if (!response.ok) {
      throw new Error("Failed to register product")
    }

    return await response.json()
  } catch (error) {
    console.error("Registration error:", error)
    throw error
  }
}

// Format helpers
export function formatDate(dateString: string): string {
  if (!dateString) return ""

  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export function truncateAddress(address: string): string {
  if (!address) return ""

  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function truncateHash(hash: string): string {
  if (!hash) return ""

  return `${hash.slice(0, 10)}...${hash.slice(-6)}`
}
