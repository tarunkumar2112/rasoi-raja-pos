import { LoginForm } from "@/components/login-form"

export default function Page() {
  return (
    <div className="min-h-svh w-full bg-gradient-to-br from-rasta-red/10 via-rasta-gold/5 to-rasta-green/10 flex items-center justify-center p-6 md:p-10 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-10 left-10 w-32 h-32 bg-rasta-red rounded-full blur-3xl"></div>
        <div className="absolute top-32 right-20 w-24 h-24 bg-rasta-gold rounded-full blur-2xl"></div>
        <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-rasta-green rounded-full blur-3xl"></div>
        <div className="absolute bottom-32 right-1/3 w-28 h-28 bg-burnt-orange rounded-full blur-2xl"></div>
      </div>
      
      {/* Main Content */}
      <div className="relative z-10 w-full max-w-md">
        <LoginForm />
      </div>
    </div>
  )
}
