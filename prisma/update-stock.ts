import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from '@prisma/adapter-pg'
import 'dotenv/config'

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
})

const prisma = new PrismaClient({
    adapter
});

async function updateProductStock() {
  try {
    console.log('Starting product stock update...');

    // Find all products with 0 or undefined stock
    const productsWithNoStock = await prisma.product.findMany({
      where: {
        stock: {
          lte: 0
        }
      }
    });

    console.log(`Found ${productsWithNoStock.length} products with stock <= 0`);

    if (productsWithNoStock.length === 0) {
      console.log('No products need updating');
      return;
    }

    // Update all products with stock <= 0 to have 5 stock
    const updateResult = await prisma.product.updateMany({
      where: {
        stock: {
          lte: 0
        }
      },
      data: {
        stock: 5
      }
    });

    console.log(`✅ Updated ${updateResult.count} products to have 5 stock`);

    // Get all products to verify
    const allProducts = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        stock: true,
        price: true
      }
    });

    console.log('\n📦 Current Product Stock:');
    allProducts.forEach((product) => {
      console.log(`  - ${product.name}: ${product.stock} in stock (৳${product.price})`);
    });

  } catch (error) {
    console.error('Error updating product stock:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateProductStock();
