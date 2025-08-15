"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, Download, QrCode, Loader2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { 
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

const formSchema = z.object({
  productName: z.string().min(2, { message: "Product name must be at least 2 characters." }),
  manufacturer: z.string().min(2, { message: "Manufacturer name is required." }),
  productId: z.string().min(4, { message: "Product ID must be at least 4 characters." }),
  batchNumber: z.string().optional(),
  productionDate: z.string().optional(),
  additionalInfo: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

export function BlockchainBarcodeGenerator() {
  const [barcodeUrl, setBarcodeUrl] = useState<string | null>(null)
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [verificationHash, setVerificationHash] = useState<string | null>(null)
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productName: "",
      manufacturer: "",
      productId: "",
      batchNumber: "",
      productionDate: "",
      additionalInfo: "",
    },
  })

  const onSubmit = async (data: FormValues) => {
    setIsGenerating(true)
    setError(null)
    setBarcodeUrl(null)
    setQrCodeUrl(null)
    setVerificationHash(null)

    try {
      // Create a verification payload
      const verificationData = {
        ...data,
        timestamp: new Date().toISOString(),
        verified: true
      }
      
      // In a real application, this would be sent to the blockchain
      // For this demo, we'll simulate blockchain verification
      const response = await fetch("/api/ipfs-upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(verificationData),
      })

      if (!response.ok) {
        throw new Error("Failed to generate blockchain verification")
      }

      const result = await response.json()
      
      // Get the IPFS hash as our verification hash
      const hash = result.ipfsHash
      setVerificationHash(hash)
      
      // Create a verification string that includes the product ID and verification hash
      const verificationString = `${data.productId}:${hash}`
      
      // Generate barcode using JsBarcode API
      const barcodeApiUrl = `https://bwipjs-api.metafloor.com/?bcid=code128&text=${encodeURIComponent(data.productId)}&scale=3&includetext&textxalign=center`
      setBarcodeUrl(barcodeApiUrl)
      
      // Generate QR code using Google Charts API
      const qrCodeApiUrl = `https://chart.googleapis.com/chart?cht=qr&chs=250x250&chl=${encodeURIComponent(verificationString)}&choe=UTF-8`
      setQrCodeUrl(qrCodeApiUrl)
      
    } catch (err) {
      console.error("Error generating blockchain barcode:", err)
      setError("Failed to generate blockchain-verified barcode. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const downloadBarcode = (type: 'barcode' | 'qrcode') => {
    const url = type === 'barcode' ? barcodeUrl : qrCodeUrl
    const productId = form.getValues('productId')
    
    if (!url) return

    // Create a temporary link element
    const link = document.createElement("a")
    link.href = url
    link.download = `${type}-${productId.replace(/[^a-zA-Z0-9]/g, "-")}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl">Blockchain-Verified Barcode Generator</CardTitle>
        <CardDescription>
          Generate barcodes and QR codes with blockchain verification for your products
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="productName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter product name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="manufacturer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Manufacturer</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter manufacturer name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="productId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter unique product ID" {...field} />
                    </FormControl>
                    <FormDescription>
                      This will be encoded in the barcode
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="batchNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Batch Number (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter batch number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="productionDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Production Date (Optional)</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="additionalInfo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Information (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter any additional product details"
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button 
              type="submit" 
              className="w-full"
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <QrCode className="mr-2 h-4 w-4" />
                  Generate Blockchain-Verified Codes
                </>
              )}
            </Button>
          </form>
        </Form>

        {(barcodeUrl || qrCodeUrl) && (
          <div className="mt-8 space-y-6">
            <div className="p-4 bg-muted rounded-md">
              <h3 className="font-medium mb-2">Blockchain Verification Information</h3>
              <p className="text-sm mb-2">Your product has been registered with the following verification hash:</p>
              <code className="bg-background p-2 rounded text-xs block overflow-x-auto">
                {verificationHash}
              </code>
              <p className="text-xs mt-2 text-muted-foreground">
                This hash can be used to verify the authenticity of your product on the blockchain.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {barcodeUrl && (
                <div className="flex flex-col items-center space-y-3">
                  <h3 className="font-medium">Product Barcode</h3>
                  <div className="border p-4 rounded-md bg-white">
                    <img src={barcodeUrl} alt="Barcode" className="max-w-full" />
                  </div>
                  <Button onClick={() => downloadBarcode('barcode')} variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Download Barcode
                  </Button>
                </div>
              )}
              
              {qrCodeUrl && (
                <div className="flex flex-col items-center space-y-3">
                  <h3 className="font-medium">Blockchain Verification QR Code</h3>
                  <div className="border p-4 rounded-md bg-white">
                    <img src={qrCodeUrl} alt="QR Code" width={250} height={250} />
                  </div>
                  <Button onClick={() => downloadBarcode('qrcode')} variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Download QR Code
                  </Button>
                </div>
              )}
            </div>
            
            <Alert className="mt-4">
              <AlertTitle>How to use these codes</AlertTitle>
              <AlertDescription>
                <ul className="list-disc pl-4 space-y-1 text-sm">
                  <li>The <strong>Product Barcode</strong> contains the product ID and can be used for product identification.</li>
                  <li>The <strong>Blockchain Verification QR Code</strong> contains both the product ID and verification hash, enabling full blockchain verification.</li>
                  <li>When scanned, these codes can be verified against the blockchain to confirm product authenticity.</li>
                </ul>
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
