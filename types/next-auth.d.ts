import NextAuth from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name: string | null
      image: string | null
      role: string
      businessId: string | null
      businessSlug: string | null
    }
  }

  interface User {
    id: string
    email: string
    name: string | null
    image: string | null
    role: string
    businessId: string | null
    businessSlug: string | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
    businessId: string | null
    businessSlug: string | null
  }
}
