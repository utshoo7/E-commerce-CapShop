import { PrismaClient, Prisma } from "../app/generated/prisma/client";
import { PrismaPg } from '@prisma/adapter-pg'
import 'dotenv/config'
import bcrypt from 'bcrypt'

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
})

const prisma = new PrismaClient({
    adapter,
});

const categoryData: Prisma.CategoryCreateInput[] = [
    
];

export async function main() {
    // Seed categories
    for (const c of categoryData) {
        await prisma.category.create({ data: c });
    }

    // Create default admin account
    const existingAdmin = await prisma.admin.findUnique({
        where: { email: 'admin@example.com' }
    });

    if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash('admin123456', 10);
        await prisma.admin.create({
            data: {
                name: 'Admin User',
                email: 'admin@example.com',
                password: hashedPassword,
                isActive: true,
                emailVerified: false,
            }
        });
        console.log('Default admin account created: admin@example.com / admin123456');
    } else {
        console.log('Admin account already exists');
    }

    // Create default customer account
    const existingCustomer = await prisma.customer.findUnique({
        where: { email: 'customer@example.com' }
    });

    if (!existingCustomer) {
        const hashedPassword = await bcrypt.hash('customer123456', 10);
        await prisma.customer.create({
            data: {
                name: 'Test Customer',
                email: 'customer@example.com',
                password: hashedPassword,
                isActive: true,
                emailVerified: false,
            }
        });
        console.log('Default customer account created: customer@example.com / customer123456');
    } else {
        console.log('Customer account already exists');
    }
}

main();