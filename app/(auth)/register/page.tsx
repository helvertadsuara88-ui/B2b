'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Building2, Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

const steps = ['Account', 'Business', 'Done']

export default function RegisterPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [step, setStep] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    businessName: '',
    industry: '',
    country: '',
    website: '',
  })

  function update(field: string, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (step === 0) {
      setStep(1)
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Registration failed')
      setStep(2)
    } catch (err: any) {
      toast({ variant: 'destructive', title: 'Error', description: err.message })
    } finally {
      setIsLoading(false)
    }
  }

  const industries = [
    'Technology', 'Manufacturing', 'Retail', 'Food & Beverage',
    'Healthcare', 'Construction', 'Agriculture', 'Fashion & Apparel',
    'Automotive', 'Electronics', 'Chemicals', 'Other'
  ]

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col bg-gradient-to-br from-brand-900 to-brand-700 p-12 lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">B2B Connect</span>
        </Link>
        <div className="flex flex-1 flex-col justify-center">
          <h2 className="text-3xl font-bold text-white">Join 50,000+ businesses</h2>
          <p className="mt-4 text-lg text-brand-200">Start selling to businesses worldwide in minutes</p>
          <div className="mt-10 space-y-4">
            {[
              'Free to start — no credit card required',
              'List up to 10 products immediately',
              'Access to global B2B buyers',
              'Live selling tools included',
              'Verified business badge',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-brand-100">
                <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-md">
          {step < 2 ? (
            <>
              {/* Progress */}
              <div className="mb-8 flex items-center gap-2">
                {steps.map((s, i) => (
                  <div key={s} className="flex items-center gap-2">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                      i < step ? 'bg-green-500 text-white' : i === step ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {i < step ? <CheckCircle className="h-4 w-4" /> : i + 1}
                    </div>
                    <span className={`text-sm ${i === step ? 'font-medium text-gray-900' : 'text-gray-400'}`}>{s}</span>
                    {i < steps.length - 1 && <div className="w-8 h-px bg-gray-200" />}
                  </div>
                ))}
              </div>

              <h1 className="text-3xl font-bold text-gray-900">
                {step === 0 ? 'Create your account' : 'Set up your business'}
              </h1>
              <p className="mt-2 text-gray-600">
                {step === 0 ? 'Start your free account today' : 'Tell us about your business'}
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                {step === 0 && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" placeholder="John Smith" value={formData.name} onChange={(e) => update('name', e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Work Email</Label>
                      <Input id="email" type="email" placeholder="john@company.com" value={formData.email} onChange={(e) => update('email', e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Min. 8 characters"
                          value={formData.password}
                          onChange={(e) => update('password', e.target.value)}
                          minLength={8}
                          required
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="businessName">Business Name</Label>
                      <Input id="businessName" placeholder="Acme Corp" value={formData.businessName} onChange={(e) => update('businessName', e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="industry">Industry</Label>
                      <select
                        id="industry"
                        className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        value={formData.industry}
                        onChange={(e) => update('industry', e.target.value)}
                        required
                      >
                        <option value="">Select industry...</option>
                        {industries.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="country">Country</Label>
                      <Input id="country" placeholder="United States" value={formData.country} onChange={(e) => update('country', e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="website">Website (optional)</Label>
                      <Input id="website" type="url" placeholder="https://company.com" value={formData.website} onChange={(e) => update('website', e.target.value)} />
                    </div>
                  </>
                )}

                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                  {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {step === 0 ? 'Continue' : 'Create Account'}
                </Button>
              </form>

              {step === 0 && (
                <p className="mt-6 text-center text-sm text-gray-600">
                  Already have an account?{' '}
                  <Link href="/login" className="font-medium text-brand-600 hover:underline">Sign in</Link>
                </p>
              )}
              <p className="mt-4 text-center text-xs text-gray-400">
                By creating an account, you agree to our{' '}
                <Link href="/terms" className="underline">Terms</Link> and{' '}
                <Link href="/privacy" className="underline">Privacy Policy</Link>
              </p>
            </>
          ) : (
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900">You're all set!</h1>
              <p className="mt-3 text-gray-600">
                Welcome to B2B Connect, <strong>{formData.businessName}</strong>!
                Your account has been created successfully.
              </p>
              <Button className="mt-8 w-full" size="lg" onClick={() => router.push('/login')}>
                Sign In to Dashboard
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
