
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import RelatedProduct from '@/components/shared/RelatedProduct';
import DetailsTitle from '@/components/shared/DetailsTitle';
import ProductDetails from '@/components/sections/product-details';
import { Product } from '@/app/generated/prisma/client';

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>; 
}) {
  const { id } = await params;

  // Convert safely
  const productId = Number(id);

  if (isNaN(productId)) {
    notFound();
  }

  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
    include: {
      category: true,
      images: {
        orderBy: {
          order: 'asc'
        }
      }
    },
  });

  // If product not found → show 404
  if (!product) {
    notFound();
  }

  // Fetch all products except current one, then randomize
  const allProducts = await prisma.product.findMany({
    where: {
      id: {
        not: productId
      }
    },
    select: {
      id: true,
      name: true,
      price: true,
      image: true,
      stock: true,
      description: true,
      categoryId: true,
    }
  });

  // Shuffle and take 8 random products, filter out those with null images
  const shuffledProducts = allProducts
    .filter(product => product.image !== null)
    .sort(() => Math.random() - 0.5)
    .slice(0, 8) as Array<{
      id: number;
      name: string;
      price: number;
      image: string;
      stock: number;
      description: string;
      categoryId: number;
    }>;
  const relatedProducts = shuffledProducts;

  return (
    <main>
      {/* Dynamic breadcrumb – much better UX */}
      <DetailsTitle
        items={[
          'Home',
          product.category?.name || "Caps & Hats", // fallback if no category
          product.name,
        ]}
      />

      <section className="products-wrapper mt-15">
        {/* Pass the full product with relations */}
        <ProductDetails product={product} />

        {/* RELATED PRODUCTS */}
        <RelatedProduct products={relatedProducts} />
      </section>
    </main>
  );
}