'use client'

import { AppSidebar } from "@/components/app-sidebar"
import { ProtectedRoute } from "@/components/protected-route"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"

function DashboardContent() {
  const { profile, signOut } = useAuth()

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 bg-gradient-to-r from-primary/10 to-accent/10 border-b-2 border-primary/20">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1 btn-rasta" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4 bg-rasta-gradient"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/dashboard" className="text-heading font-bold text-rasta-gradient">
                    🍕 रसोई राजा
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-heading font-semibold">Dashboard</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="ml-auto flex items-center gap-3 px-4">
            <div className="text-right">
              <p className="text-sm font-medium text-heading">
                Welcome, <span className="text-rasta-gradient font-bold">{profile?.display_name}</span>
              </p>
              <p className="text-xs text-muted-foreground capitalize">
                {profile?.role} • Main Branch
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={signOut}
              className="btn-rasta border-2 border-destructive text-destructive hover:bg-destructive hover:text-white"
            >
              Sign Out
            </Button>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-6 pt-6">
          {/* Welcome Section */}
                  <div className="text-center space-y-2 mb-6">
                    <h1 className="text-display text-5xl text-rasta-gradient">
                      🍕 रसोई राजा
                    </h1>
                    <p className="text-heading text-xl text-muted-foreground">
                      The King of Kitchens Reigns Here
                    </p>
                  </div>

          {/* Stats Cards */}
          <div className="grid auto-rows-min gap-6 md:grid-cols-3">
            <Card className="card-rasta border-2 border-primary/20 shadow-rasta">
              <CardHeader className="text-center">
                <CardTitle className="text-heading text-xl flex items-center justify-center gap-2">
                  💰 Today&apos;s Sales
                </CardTitle>
                <CardDescription className="text-lg">Total revenue for today</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-4xl font-bold text-rasta-gradient mb-2">$0.00</div>
                <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                  <span className="text-green-500">↗</span> +0% from yesterday
                </p>
              </CardContent>
            </Card>
            
            <Card className="card-rasta border-2 border-secondary/20 shadow-gold">
              <CardHeader className="text-center">
                <CardTitle className="text-heading text-xl flex items-center justify-center gap-2">
                  📋 Orders
                </CardTitle>
                <CardDescription className="text-lg">Orders processed today</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-4xl font-bold text-secondary mb-2">0</div>
                <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
                  <span className="text-green-500">↗</span> +0% from yesterday
                </p>
              </CardContent>
            </Card>
            
            <Card className="card-rasta border-2 border-accent/20 shadow-green">
              <CardHeader className="text-center">
                <CardTitle className="text-heading text-xl flex items-center justify-center gap-2">
                  🔥 Active Orders
                </CardTitle>
                <CardDescription className="text-lg">Currently in progress</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <div className="text-4xl font-bold text-accent mb-2">0</div>
                <p className="text-sm text-muted-foreground">
                  In kitchen: <span className="font-bold text-accent">0</span>
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="card-rasta border-2 border-primary/20 shadow-rasta">
              <CardHeader>
                <CardTitle className="text-heading text-2xl flex items-center gap-2">
                  ⚡ Quick Actions
                </CardTitle>
                <CardDescription className="text-lg">Common POS operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full justify-start btn-rasta bg-rasta-red-gradient hover:glow-red text-white font-bold py-4 px-6 text-lg">
                  <Link href="/pos">
                    🍕 New Order
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start btn-rasta border-2 border-secondary text-secondary hover:bg-secondary hover:text-black font-bold py-4 px-6 text-lg">
                  <Link href="/kitchen">
                    👨‍🍳 Kitchen Display
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start btn-rasta border-2 border-accent text-accent hover:bg-accent hover:text-white font-bold py-4 px-6 text-lg">
                  <Link href="/inventory">
                    📦 Inventory
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start btn-rasta border-2 border-primary text-primary hover:bg-primary hover:text-white font-bold py-4 px-6 text-lg">
                  <Link href="/reports">
                    📊 Reports
                  </Link>
                </Button>
              </CardContent>
            </Card>
            
            <Card className="card-rasta border-2 border-secondary/20 shadow-gold">
              <CardHeader>
                <CardTitle className="text-heading text-2xl flex items-center gap-2">
                  📋 Recent Orders
                </CardTitle>
                <CardDescription className="text-lg">Latest order activity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center text-muted-foreground py-12">
                  <div className="text-6xl mb-4">🍕</div>
                  <p className="text-xl font-medium">No recent orders</p>
                  <p className="text-sm">Start taking orders to see them here!</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function Page() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
