'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push('/dashboard')
      } else {
        router.push('/login')
      }
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rasta-red/10 via-rasta-gold/5 to-rasta-green/10 flex items-center justify-center">
        <div className="text-center space-y-6">
                  <div className="text-display text-6xl text-rasta-gradient animate-pulse">
                    🍕 रसोई राजा
                  </div>
          <div className="flex justify-center space-x-2">
            <div className="w-3 h-3 bg-rasta-red rounded-full animate-bounce"></div>
            <div className="w-3 h-3 bg-rasta-gold rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-3 h-3 bg-rasta-green rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
                  <p className="text-heading text-xl text-muted-foreground">
                    Loading the Kitchen King...
                  </p>
        </div>
      </div>
    )
  }

  return null
}
