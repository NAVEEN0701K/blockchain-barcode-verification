"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react"
import { useAccount } from "wagmi"

const formSchema = z.object({
  productName: z.string().min(2, { message: "Product name must be at least 2 characters." }),
  manufacturer: z.string().min(2, { message: "Manufacturer name is required." }),
  barcodeNumber: z.string().min(8, { message: "Barcode must be at least 8 characters." }),
  batchNumber: z.string().optional(),
  productionDate: z.string().optional(),
  expiryDate: z.string().optional(),
  additionalInfo: z.string().optional(),
})

type FormValues = z.infer<typeof formSchema>

export function AdminDashboard() {
  const { address } = useAccount()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string } | null>(null)
  const [registeredProducts, setRegisteredProducts] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      productName: "",
      manufacturer: "",
      barcodeNumber: "",
      batchNumber: "",
      productionDate: "",
      expiryDate: "",
      additionalInfo: "",
    },
  })

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true)
    setSubmitResult(null)

    try {
      // This would be replaced with actual blockchain interaction
      const response = await fetch("/api/register-product", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          registeredBy: address,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        setSubmitResult({
          success: true,
          message: "Product successfully registered on the blockchain!",
        })
        form.reset()
        // Refresh the product list
        fetchProducts()
      } else {
        throw new Error(result.message || "Failed to register product")
      }
    } catch (error) {
      console.error("Registration error:", error)
      setSubmitResult({
        success: false,
        message: error instanceof Error ? error.message : "An unknown error occurred",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const fetchProducts = async () => {
    setIsLoading(true)
    try {
      // This would be replaced with actual blockchain interaction
      const response = await fetch(`/api/products?address=${address}`)
      const data = await response.json()

      if (response.ok) {
        setRegisteredProducts(data.products)
      } else {
        console.error("Failed to fetch products:", data.message)
      }
    } catch (error) {
      console.error("Error fetching products:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Load products when the component mounts
  useEffect(() => {
    if (address) {
      fetchProducts()
    }
  }, [address])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Manufacturer Dashboard</CardTitle>
          <CardDescription>Register and manage your products on the blockchain</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="register">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="register">Register Product</TabsTrigger>
              <TabsTrigger value="manage">Manage Products</TabsTrigger>
            </TabsList>

            <TabsContent value="register" className="mt-6">
              {submitResult && (
                <Alert variant={submitResult.success ? "default" : "destructive"} className="mb-6">
                  {submitResult.success ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                  <AlertTitle>{submitResult.success ? "Success" : "Error"}</AlertTitle>
                  <AlertDescription>{submitResult.message}</AlertDescription>
                </Alert>
              )}

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

                  <FormField
                    control={form.control}
                    name="barcodeNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Barcode Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter product barcode" {...field} />
                        </FormControl>
                        <FormDescription>
                          This is the unique identifier that will be used for verification
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="batchNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Batch Number</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter batch number (optional)" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="productionDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Production Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="additionalInfo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Information</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter any additional product details"
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Register Product on Blockchain
                  </Button>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="manage" className="mt-6">
              {isLoading ? (
                <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : registeredProducts.length > 0 ? (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product Name</TableHead>
                        <TableHead>Barcode</TableHead>
                        <TableHead>Registration Date</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {registeredProducts.map((product) => (
                        <TableRow key={product.id}>
                          <TableCell className="font-medium">{product.productName}</TableCell>
                          <TableCell>{product.barcodeNumber}</TableCell>
                          <TableCell>{new Date(product.registrationDate).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <div className="h-2.5 w-2.5 rounded-full bg-green-500 mr-2"></div>
                              Active
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12 border rounded-md">
                  <p className="text-muted-foreground">No products registered yet</p>
                  <Button variant="outline" className="mt-4" onClick={() => form.reset()}>
                    Register Your First Product
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
