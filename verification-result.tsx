"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, XCircle, AlertTriangle, ExternalLink, RotateCcw } from "lucide-react"
import Link from "next/link"

interface VerificationResultProps {
  result: {
    isAuthentic: boolean
    productName?: string
    manufacturer?: string
    productionDate?: string
    batchNumber?: string
    ipfsHash?: string
    transactionHash?: string
    error?: string
  }
  scannedCode: string
  onScanAgain: () => void
}

export function VerificationResult({ result, scannedCode, onScanAgain }: VerificationResultProps) {
  const { isAuthentic, productName, manufacturer, productionDate, batchNumber, ipfsHash, transactionHash, error } =
    result

  if (error) {
    return (
      <Card className="w-full">
        <CardHeader className="bg-yellow-50 dark:bg-yellow-900/20">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-500" />
            <CardTitle>Verification Error</CardTitle>
          </div>
          <CardDescription>We encountered an issue while verifying this product</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <p className="text-muted-foreground mb-4">{error}</p>
          <p className="text-sm font-medium">Scanned code:</p>
          <p className="text-sm font-mono bg-muted p-2 rounded mt-1 break-all">{scannedCode}</p>
        </CardContent>
        <CardFooter>
          <Button onClick={onScanAgain} className="w-full">
            <RotateCcw className="mr-2 h-4 w-4" />
            Scan Again
          </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader className={isAuthentic ? "bg-green-50 dark:bg-green-900/20" : "bg-red-50 dark:bg-red-900/20"}>
        <div className="flex items-center gap-2">
          {isAuthentic ? (
            <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-500" />
          ) : (
            <XCircle className="h-6 w-6 text-red-600 dark:text-red-500" />
          )}
          <CardTitle>{isAuthentic ? "Authentic Product" : "Counterfeit Alert"}</CardTitle>
        </div>
        <CardDescription>
          {isAuthentic
            ? "This product has been verified as authentic on the blockchain"
            : "This product could not be verified on the blockchain"}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-1">Barcode</p>
            <p className="text-sm font-mono bg-muted p-2 rounded break-all">{scannedCode}</p>
          </div>

          {isAuthentic && (
            <>
              <div className="grid grid-cols-2 gap-4">
                {productName && (
                  <div>
                    <p className="text-sm font-medium mb-1">Product</p>
                    <p className="text-sm">{productName}</p>
                  </div>
                )}

                {manufacturer && (
                  <div>
                    <p className="text-sm font-medium mb-1">Manufacturer</p>
                    <p className="text-sm">{manufacturer}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {productionDate && (
                  <div>
                    <p className="text-sm font-medium mb-1">Production Date</p>
                    <p className="text-sm">{productionDate}</p>
                  </div>
                )}

                {batchNumber && (
                  <div>
                    <p className="text-sm font-medium mb-1">Batch Number</p>
                    <p className="text-sm">{batchNumber}</p>
                  </div>
                )}
              </div>

              {(ipfsHash || transactionHash) && (
                <div className="border-t pt-4 mt-4">
                  <p className="text-sm font-medium mb-2">Blockchain Verification</p>
                  <div className="space-y-2">
                    {ipfsHash && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">IPFS Data</span>
                        <Link
                          href={`https://ipfs.io/ipfs/${ipfsHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm flex items-center text-blue-600 hover:underline"
                        >
                          View <ExternalLink className="ml-1 h-3 w-3" />
                        </Link>
                      </div>
                    )}

                    {transactionHash && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Transaction</span>
                        <Link
                          href={`https://polygonscan.com/tx/${transactionHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm flex items-center text-blue-600 hover:underline"
                        >
                          View <ExternalLink className="ml-1 h-3 w-3" />
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        <Button onClick={onScanAgain} className="w-full">
          <RotateCcw className="mr-2 h-4 w-4" />
          Scan Another Product
        </Button>

        {!isAuthentic && (
          <p className="text-sm text-muted-foreground text-center mt-2">
            If you believe this is an error, please contact the manufacturer for verification.
          </p>
        )}
      </CardFooter>
    </Card>
  )
}
