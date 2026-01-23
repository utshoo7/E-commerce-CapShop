import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { getProductById } from "../../actions"
import { notFound } from "next/navigation"
import { ProductForm } from "../../product-form"
import { ProductImageCarousel } from "@/components/product-image-carousel"

export default async function EditProductPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id: paramId } = await params
    const id = parseInt(paramId)
    const result = await getProductById(id)

    if (!result.success || !result.data) {
        notFound()
    }

    const product = result.data as any
    const images = product.images?.map((img: any) => img.imageUrl) || []
    const displayImages = images.length > 0 ? images : (product.image ? [product.image] : [])

    // Prepare product data with images array for the form
    const productForForm = {
        ...result.data,
        images: images.length > 0 ? images : (product.image ? [product.image] : [])
    }

    return (
        <SidebarProvider
            style={
                {
                    "--sidebar-width": "calc(var(--spacing) * 72)",
                    "--header-height": "calc(var(--spacing) * 12)",
                } as React.CSSProperties
            }
        >
            <AppSidebar variant="inset" />
            <SidebarInset>
                <SiteHeader />
                <div className="flex flex-1 flex-col">
                    <div className="@container/main flex flex-1 flex-col gap-2">
                        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
                            <div>
                                <h1 className="text-3xl font-bold">Edit Product</h1>
                                <p className="text-muted-foreground mt-1">
                                    Update product information
                                </p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2">
                                    <ProductForm product={productForForm} />
                                </div>
                                
                                {displayImages.length > 0 && (
                                    <div className="lg:col-span-1">
                                        <div className="sticky top-20">
                                            <h3 className="text-lg font-semibold mb-4">Product Preview</h3>
                                            <ProductImageCarousel
                                                images={displayImages}
                                                productName={product.name}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}
