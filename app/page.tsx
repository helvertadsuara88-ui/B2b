import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowRight,
  ShoppingBag,
  Users,
  TrendingUp,
  MessageSquare,
  Video,
  Shield,
  Star,
  CheckCircle,
  Building2,
  Globe,
  Zap,
} from 'lucide-react'

const features = [
  {
    icon: Users,
    title: 'Business Social Feed',
    description: 'Share updates, product showcases, and industry news. Connect with businesses worldwide.',
  },
  {
    icon: ShoppingBag,
    title: 'B2B Marketplace',
    description: 'List and discover products with bulk pricing, minimum order quantities, and direct business negotiations.',
  },
  {
    icon: Video,
    title: 'Live Selling',
    description: 'Host live product demos and flash sales. Engage buyers in real-time with interactive sessions.',
  },
  {
    icon: MessageSquare,
    title: 'Direct Messaging',
    description: 'Communicate directly with suppliers and buyers. Share quotes, negotiate, and close deals.',
  },
  {
    icon: TrendingUp,
    title: 'Analytics & Insights',
    description: 'Track your store performance, audience growth, and sales metrics with powerful dashboards.',
  },
  {
    icon: Shield,
    title: 'Verified Businesses',
    description: 'All businesses are verified for trust and credibility. Trade with confidence.',
  },
]

const stats = [
  { value: '50K+', label: 'Active Businesses' },
  { value: '$2.4B+', label: 'GMV Processed' },
  { value: '120+', label: 'Countries' },
  { value: '4.9★', label: 'Average Rating' },
]

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'CEO, TechSupplies Co.',
    avatar: 'SC',
    content: 'B2B Connect transformed how we find suppliers. The live selling feature helped us launch our new product line to 5,000 buyers in one session!',
    rating: 5,
  },
  {
    name: 'Marcus Johnson',
    role: 'Founder, Wholesale Depot',
    avatar: 'MJ',
    content: 'The marketplace commission is fair and the platform brings serious buyers. Our revenue tripled in 6 months.',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'Procurement Manager, RetailChain',
    avatar: 'PS',
    content: 'Finding verified suppliers has never been easier. The social aspect helps us evaluate companies before reaching out.',
    rating: 5,
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">B2B Connect</span>
          </div>
          <div className="hidden items-center gap-8 md:flex">
            <Link href="#features" className="text-sm font-medium text-gray-600 hover:text-gray-900">Features</Link>
            <Link href="#pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900">Pricing</Link>
            <Link href="#testimonials" className="text-sm font-medium text-gray-600 hover:text-gray-900">Testimonials</Link>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">Get Started Free</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 pb-24 pt-32">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="relative mx-auto max-w-7xl px-6 text-center">
          <Badge variant="info" className="mb-6 inline-flex">
            <Zap className="mr-1 h-3 w-3" /> Now with Live Selling
          </Badge>
          <h1 className="mb-6 text-5xl font-bold leading-tight text-white md:text-7xl">
            The Social Marketplace
            <span className="block text-brand-300">Built for Business</span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-brand-200 md:text-xl">
            Connect, promote, and sell your products to thousands of verified businesses worldwide.
            Social media meets B2B commerce — with live selling, direct messaging, and real-time analytics.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button size="xl" className="bg-white text-brand-900 hover:bg-brand-50" asChild>
              <Link href="/register">
                Start Selling Free <ArrowRight className="ml-1 h-5 w-5" />
              </Link>
            </Button>
            <Button size="xl" variant="outline" className="border-brand-400 text-white hover:bg-brand-800" asChild>
              <Link href="/marketplace">Browse Marketplace</Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-white md:text-4xl">{stat.value}</div>
                <div className="mt-1 text-sm text-brand-300">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <h2 className="text-4xl font-bold text-gray-900">
              Everything your business needs
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              A complete platform to grow your B2B business through social commerce
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border p-8 transition-all hover:border-brand-200 hover:shadow-lg hover:shadow-brand-50"
              >
                <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-gray-900">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <h2 className="text-4xl font-bold text-gray-900">How it works</h2>
            <p className="mt-4 text-lg text-gray-600">Get started in minutes</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { step: '01', title: 'Create your business profile', desc: 'Sign up, verify your business, and set up your storefront in minutes.' },
              { step: '02', title: 'List your products', desc: 'Add products with bulk pricing, images, and detailed specifications.' },
              { step: '03', title: 'Connect & sell', desc: 'Post updates, host live sessions, and start receiving orders from businesses worldwide.' },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="text-6xl font-bold text-brand-100">{item.step}</div>
                <h3 className="mt-2 text-xl font-semibold text-gray-900">{item.title}</h3>
                <p className="mt-2 text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <h2 className="text-4xl font-bold text-gray-900">Simple, transparent pricing</h2>
            <p className="mt-4 text-lg text-gray-600">
              We only earn when you earn — 5% commission on successful sales
            </p>
          </div>
          <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
            <div className="rounded-2xl border p-8">
              <h3 className="text-2xl font-bold text-gray-900">Free</h3>
              <div className="mt-4 text-5xl font-bold text-gray-900">$0<span className="text-lg font-normal text-gray-500">/mo</span></div>
              <p className="mt-2 text-gray-600">Perfect for getting started</p>
              <ul className="mt-8 space-y-3">
                {['Up to 10 product listings', 'Basic analytics', 'Direct messaging', '5% commission on sales', 'Community access'].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-gray-700">
                    <CheckCircle className="h-5 w-5 text-green-500" /> {f}
                  </li>
                ))}
              </ul>
              <Button variant="outline" className="mt-8 w-full" asChild>
                <Link href="/register">Get Started Free</Link>
              </Button>
            </div>
            <div className="relative rounded-2xl bg-brand-600 p-8 text-white">
              <Badge className="absolute right-4 top-4 bg-white text-brand-600">Popular</Badge>
              <h3 className="text-2xl font-bold">Pro</h3>
              <div className="mt-4 text-5xl font-bold">$49<span className="text-lg font-normal opacity-75">/mo</span></div>
              <p className="mt-2 opacity-90">For serious businesses</p>
              <ul className="mt-8 space-y-3">
                {['Unlimited product listings', 'Advanced analytics', 'Live selling sessions', '3% commission on sales', 'Verified badge', 'Priority support', 'Featured placement'].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-brand-200" /> {f}
                  </li>
                ))}
              </ul>
              <Button className="mt-8 w-full bg-white text-brand-600 hover:bg-brand-50" asChild>
                <Link href="/register?plan=pro">Start Pro Trial</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="bg-gray-50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <h2 className="text-4xl font-bold text-gray-900">Trusted by thousands of businesses</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-2xl bg-white p-8 shadow-sm">
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="mt-4 text-gray-700 leading-relaxed">"{t.content}"</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{t.name}</div>
                    <div className="text-sm text-gray-500">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-600 py-24">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-4xl font-bold text-white">Ready to grow your B2B business?</h2>
          <p className="mt-4 text-xl text-brand-200">
            Join 50,000+ businesses already selling on B2B Connect
          </p>
          <Button size="xl" className="mt-10 bg-white text-brand-600 hover:bg-brand-50" asChild>
            <Link href="/register">
              Start for Free <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 text-gray-400">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
                <Building2 className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-white">B2B Connect</span>
            </div>
            <div className="flex gap-8 text-sm">
              <Link href="/about" className="hover:text-white">About</Link>
              <Link href="/privacy" className="hover:text-white">Privacy</Link>
              <Link href="/terms" className="hover:text-white">Terms</Link>
              <Link href="/contact" className="hover:text-white">Contact</Link>
            </div>
            <p className="text-sm">© 2024 B2B Connect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
