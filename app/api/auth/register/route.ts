import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { generateSlug } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, businessName, industry, country, website } = await req.json()

    if (!name || !email || !password || !businessName) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 })
    }

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ message: 'Email already registered' }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    // Generate a unique slug for the business
    let slug = generateSlug(businessName)
    const slugExists = await db.business.findUnique({ where: { slug } })
    if (slugExists) slug = `${slug}-${Date.now()}`

    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'BUSINESS_OWNER',
        business: {
          create: {
            name: businessName,
            slug,
            industry: industry ?? null,
            country: country ?? null,
            website: website ?? null,
          },
        },
      },
    })

    return NextResponse.json({ id: user.id, email: user.email }, { status: 201 })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
