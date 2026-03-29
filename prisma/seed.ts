import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@b2bconnect.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@b2bconnect.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  })
  console.log('Admin created:', admin.email)

  // Create demo businesses
  const businesses = [
    {
      email: 'techsupply@demo.com',
      name: 'Sarah Chen',
      businessName: 'TechSupply Global',
      slug: 'techsupply-global',
      industry: 'Technology',
      country: 'United States',
      description: 'Leading supplier of electronic components and tech accessories for businesses worldwide.',
      isVerified: true,
    },
    {
      email: 'wholesale@demo.com',
      name: 'Marcus Johnson',
      businessName: 'Wholesale Depot',
      slug: 'wholesale-depot',
      industry: 'Manufacturing',
      country: 'Germany',
      description: 'Premium wholesale manufacturer specializing in industrial equipment and tools.',
      isVerified: true,
    },
    {
      email: 'fashion@demo.com',
      name: 'Priya Sharma',
      businessName: 'Fashion Forward B2B',
      slug: 'fashion-forward-b2b',
      industry: 'Fashion & Apparel',
      country: 'India',
      description: 'Bulk fashion supplier offering the latest trends for retailers and boutiques.',
      isVerified: false,
    },
  ]

  for (const biz of businesses) {
    const password = await bcrypt.hash('demo123', 12)
    const user = await prisma.user.upsert({
      where: { email: biz.email },
      update: {},
      create: {
        name: biz.name,
        email: biz.email,
        password,
        role: 'BUSINESS_OWNER',
        business: {
          create: {
            name: biz.businessName,
            slug: biz.slug,
            industry: biz.industry,
            country: biz.country,
            description: biz.description,
            isVerified: biz.isVerified,
            followerCount: Math.floor(Math.random() * 5000),
            rating: 4.5 + Math.random() * 0.5,
            reviewCount: Math.floor(Math.random() * 200),
          },
        },
      },
      include: { business: true },
    })

    if (user.business) {
      // Create sample products
      const products = [
        { name: 'Premium Wireless Earbuds', price: 45.99, category: 'Electronics', stock: 500, minOrder: 10 },
        { name: 'USB-C Hub 7-in-1', price: 28.50, category: 'Electronics', stock: 300, minOrder: 5 },
        { name: 'Mechanical Keyboard', price: 89.99, category: 'Electronics', stock: 150, minOrder: 3 },
      ]

      for (const p of products) {
        const slug = `${p.name.toLowerCase().replace(/\s+/g, '-')}-${user.business.id.slice(-4)}`
        await prisma.product.upsert({
          where: { slug },
          update: {},
          create: {
            businessId: user.business.id,
            name: p.name,
            slug,
            price: p.price,
            category: p.category,
            stock: p.stock,
            minOrder: p.minOrder,
            images: [`https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400`],
            tags: [p.category.toLowerCase()],
            orderCount: Math.floor(Math.random() * 100),
          },
        })
      }

      // Create sample posts
      await prisma.post.create({
        data: {
          businessId: user.business.id,
          content: `Excited to announce our latest product lineup! We're offering special bulk pricing for orders over 50 units. DM us for a custom quote. #B2B #Wholesale #BusinessGrowth`,
          type: 'UPDATE',
          likeCount: Math.floor(Math.random() * 50),
          viewCount: Math.floor(Math.random() * 500),
        },
      })
    }

    console.log(`Created business: ${biz.businessName}`)
  }

  console.log('Seeding complete!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
