'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/auth-context"
import { Alert, AlertDescription } from "@/components/ui/alert"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSignUp, setIsSignUp] = useState(false)
  const [displayName, setDisplayName] = useState("")
  
  const { signIn, signUp, signInWithMagicLink } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      let result
      if (isSignUp) {
        result = await signUp(email, password, displayName)
      } else {
        result = await signIn(email, password)
      }

      if (result.error) {
        setError(result.error.message)
      } else {
        if (isSignUp) {
          setError("Check your email for verification link!")
        } else {
          router.push("/dashboard")
        }
      }
    } catch {
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleMagicLink = async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await signInWithMagicLink(email)
      if (result.error) {
        setError(result.error.message)
      } else {
        setError("Check your email for the magic link!")
      }
    } catch {
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="card-rasta border-2 border-primary/20 shadow-rasta">
        <CardHeader className="text-center space-y-4">
          <div className="space-y-2">
                    <h1 className="text-display text-4xl text-rasta-gradient">
                      🍕 रसोई राजा
                    </h1>
            <div className="w-20 h-1 bg-rasta-gradient mx-auto rounded-full"></div>
          </div>
          <CardTitle className="text-heading text-2xl">
            {isSignUp ? "Join the Revolution" : "Welcome Back"}
          </CardTitle>
          <CardDescription className="text-lg">
            {isSignUp 
              ? "Create your account to access the POS system"
              : "Enter your credentials to access the POS system"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              {isSignUp && (
                <Field>
                  <FieldLabel htmlFor="displayName">Display Name</FieldLabel>
                  <Input
                    id="displayName"
                    type="text"
                    placeholder="John Doe"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required={isSignUp}
                  />
                </Field>
              )}
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <button
                    type="button"
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    {isSignUp ? "Already have an account?" : "Don't have an account?"}
                  </button>
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!isSignUp}
                />
              </Field>
              {error && (
                <Alert>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Field>
                <Button 
                  type="submit" 
                  disabled={loading} 
                  className="w-full btn-rasta bg-rasta-red-gradient hover:glow-red text-white font-bold py-3 px-6 rounded-lg transition-all duration-300"
                >
                  {loading ? "Loading..." : (isSignUp ? "🚀 Sign Up" : "🔥 Login")}
                </Button>
                <Button 
                  variant="outline" 
                  type="button" 
                  onClick={handleMagicLink}
                  disabled={loading || !email}
                  className="w-full btn-rasta border-2 border-rasta-gold text-rasta-gold hover:bg-rasta-gold hover:text-black font-bold py-3 px-6 rounded-lg transition-all duration-300"
                >
                  ✨ Send Magic Link
                </Button>
                <FieldDescription className="text-center">
                  {isSignUp 
                    ? "Already have an account? " 
                    : "Don't have an account? "
                  }
                  <button
                    type="button"
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="underline-offset-4 hover:underline"
                  >
                    {isSignUp ? "Sign in" : "Sign up"}
                  </button>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
