'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, LogIn, Loader2, Building2, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import type { AdminUser } from '@/lib/types'

interface AdminLoginProps {
  onBack: () => void
  onLogin: (user: AdminUser) => void
}

export function AdminLogin({ onBack, onLogin }: AdminLoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!email || !password) {
      toast.error('Please enter email and password.')
      return
    }
    setLoading(true)
    try {
      const resp = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await resp.json()
      if (!resp.ok || !data.success) {
        throw new Error(data.error || 'Login failed')
      }
      toast.success(`Welcome back, ${data.user.name}!`)
      onLogin(data.user as AdminUser)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (which: 'admin' | 'super') => {
    if (which === 'admin') {
      setEmail('kumar@chennaicorp.gov.in')
      setPassword('admin123')
    } else {
      setEmail('priya@chennaicorp.gov.in')
      setPassword('admin123')
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-4 text-zinc-700 hover:bg-zinc-200/60">
          <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to home
        </Button>

        <Card className="border-zinc-200 shadow-xs bg-white rounded-xl">
          <CardHeader className="text-center pb-4">
            <div className="w-11 h-11 mx-auto rounded-lg bg-[#E6F4F1] text-[#0F766E] flex items-center justify-center mb-2">
              <Building2 className="h-5 w-5" />
            </div>
            <CardTitle className="text-xl font-semibold text-zinc-900">Officer Portal</CardTitle>
            <CardDescription className="text-xs text-zinc-500">
              Sign in with your municipal credentials to review ward reports
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="officer@chennaicorp.gov.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
              />
            </div>
            <Button onClick={submit} disabled={loading} className="w-full" size="lg">
              {loading ? <><Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> Signing in…</> : <><LogIn className="h-4 w-4 mr-1.5" /> Sign In</>}
            </Button>

            <Alert className="bg-[#F8F7F4] border-zinc-200">
              <ShieldCheck className="h-4 w-4 text-[#0F766E]" />
              <AlertDescription className="text-xs text-zinc-600">
                <div className="font-medium text-zinc-900 mb-1.5">Demo accounts</div>
                <div className="space-y-1.5">
                  <button
                    onClick={() => fillDemo('admin')}
                    className="block w-full text-left hover:text-zinc-900 hover:underline"
                  >
                    Ward Officer: <code className="bg-white border border-zinc-200 px-1.5 py-0.5 rounded font-mono text-[11px]">kumar@chennaicorp.gov.in</code> / <code className="bg-white border border-zinc-200 px-1.5 py-0.5 rounded font-mono text-[11px]">admin123</code>
                  </button>
                  <button
                    onClick={() => fillDemo('super')}
                    className="block w-full text-left hover:text-zinc-900 hover:underline"
                  >
                    Super Admin: <code className="bg-white border border-zinc-200 px-1.5 py-0.5 rounded font-mono text-[11px]">priya@chennaicorp.gov.in</code> / <code className="bg-white border border-zinc-200 px-1.5 py-0.5 rounded font-mono text-[11px]">admin123</code>
                  </button>
                </div>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
