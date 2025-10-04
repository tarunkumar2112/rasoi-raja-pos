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
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/contexts/auth-context"
import { useState } from "react"
import { Timer } from "lucide-react"

// Mock kitchen orders data
const mockKitchenOrders = [
  {
    id: '1',
    orderNumber: 'MAIN-20241204-0001',
    orderType: 'dine_in',
    tableNumber: '5',
    items: [
      {
        id: '1',
        productName: 'Margherita Pizza',
        quantity: 2,
        modifiers: 'Large, Thin Crust, Extra Cheese',
        status: 'preparing',
        startedAt: new Date(Date.now() - 5 * 60000), // 5 minutes ago
        estimatedTime: 15,
        notes: 'Extra crispy'
      },
      {
        id: '2',
        productName: 'Chicken Wings',
        quantity: 1,
        modifiers: 'BBQ Sauce',
        status: 'ready',
        startedAt: new Date(Date.now() - 8 * 60000), // 8 minutes ago
        estimatedTime: 12,
        notes: ''
      }
    ],
    priority: 'normal',
    totalTime: 15
  },
  {
    id: '2',
    orderNumber: 'MAIN-20241204-0002',
    orderType: 'takeaway',
    tableNumber: null,
    items: [
      {
        id: '3',
        productName: 'Pepperoni Pizza',
        quantity: 1,
        modifiers: 'Medium, Original Crust',
        status: 'pending',
        startedAt: new Date(),
        estimatedTime: 15,
        notes: ''
      }
    ],
    priority: 'high',
    totalTime: 15
  }
]

function KitchenContent() {
  const { profile } = useAuth()
  const [orders, setOrders] = useState(mockKitchenOrders)
  const [selectedOrder] = useState<string | null>(null)

  const updateItemStatus = (orderId: string, itemId: string, status: string) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId 
        ? {
            ...order,
            items: order.items.map(item => 
              item.id === itemId 
                ? { ...item, status, startedAt: status === 'preparing' ? new Date() : item.startedAt }
                : item
            )
          }
        : order
    ))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500'
      case 'preparing': return 'bg-blue-500'
      case 'ready': return 'bg-green-500'
      case 'served': return 'bg-gray-500'
      default: return 'bg-gray-500'
    }
  }

  // const getStatusIcon = (status: string) => {
  //   switch (status) {
  //     case 'pending': return <Clock className="w-4 h-4" />
  //     case 'preparing': return <ChefHat className="w-4 h-4" />
  //     case 'ready': return <CheckCircle className="w-4 h-4" />
  //     case 'served': return <CheckCircle className="w-4 h-4" />
  //     default: return <AlertCircle className="w-4 h-4" />
  //   }
  // }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500'
      case 'high': return 'bg-orange-500'
      case 'normal': return 'bg-blue-500'
      default: return 'bg-gray-500'
    }
  }

  const getElapsedTime = (startedAt: Date | null) => {
    if (!startedAt) return 'Not started'
    const elapsed = Math.floor((Date.now() - startedAt.getTime()) / 60000)
    return `${elapsed}m`
  }

  const getTimeRemaining = (startedAt: Date | null, estimatedTime: number) => {
    if (!startedAt) return `${estimatedTime}m`
    const elapsed = Math.floor((Date.now() - startedAt.getTime()) / 60000)
    const remaining = Math.max(0, estimatedTime - elapsed)
    return `${remaining}m`
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 bg-gradient-to-r from-accent/10 to-primary/10 border-b-2 border-accent/20">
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
                    🍕 DOMINOPOS
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-heading font-semibold">Kitchen Display</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="ml-auto flex items-center gap-3 px-4">
            <div className="text-right">
              <p className="text-sm font-medium text-heading">
                <span className="text-rasta-gradient font-bold">{profile?.display_name}</span> • Kitchen Staff
              </p>
              <p className="text-xs text-muted-foreground">
                Main Branch Kitchen
              </p>
            </div>
          </div>
        </header>

        <div className="flex flex-1 p-6 overflow-y-auto">
          <div className="w-full space-y-6">
            {/* Kitchen Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="card-rasta border-2 border-yellow-500/20 shadow-gold">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {orders.reduce((total, order) => total + order.items.filter(item => item.status === 'pending').length, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Pending</div>
                </CardContent>
              </Card>
              <Card className="card-rasta border-2 border-blue-500/20 shadow-rasta">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {orders.reduce((total, order) => total + order.items.filter(item => item.status === 'preparing').length, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Preparing</div>
                </CardContent>
              </Card>
              <Card className="card-rasta border-2 border-green-500/20 shadow-green">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {orders.reduce((total, order) => total + order.items.filter(item => item.status === 'ready').length, 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Ready</div>
                </CardContent>
              </Card>
              <Card className="card-rasta border-2 border-primary/20 shadow-rasta">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-rasta-gradient">
                    {orders.length}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Orders</div>
                </CardContent>
              </Card>
            </div>

            {/* Kitchen Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {orders.map((order) => (
                <Card 
                  key={order.id} 
                  className={`card-rasta border-2 ${
                    selectedOrder === order.id 
                      ? 'border-primary shadow-rasta' 
                      : 'border-primary/20 shadow-rasta'
                  }`}
                >
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-heading text-lg flex items-center gap-2">
                          {order.orderType === 'dine_in' ? '🍽️' : order.orderType === 'takeaway' ? '📦' : '🚚'}
                          {order.orderNumber}
                        </CardTitle>
                        <CardDescription>
                          {order.orderType === 'dine_in' ? `Table ${order.tableNumber}` : 
                           order.orderType === 'takeaway' ? 'Takeaway' : 'Delivery'}
                        </CardDescription>
                      </div>
                      <Badge 
                        className={`${getPriorityColor(order.priority)} text-white`}
                      >
                        {order.priority.toUpperCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {order.items.map((item) => (
                      <div 
                        key={item.id}
                        className={`p-3 rounded-lg border-2 ${
                          item.status === 'ready' ? 'border-green-500 bg-green-50' :
                          item.status === 'preparing' ? 'border-blue-500 bg-blue-50' :
                          'border-yellow-500 bg-yellow-50'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h4 className="font-bold text-heading">{item.productName}</h4>
                            <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                            {item.modifiers && (
                              <p className="text-xs text-muted-foreground">{item.modifiers}</p>
                            )}
                            {item.notes && (
                              <p className="text-xs text-orange-600 font-medium">Note: {item.notes}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full ${getStatusColor(item.status)}`}></div>
                            <span className="text-xs font-medium capitalize">{item.status}</span>
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center text-sm">
                          <div className="flex items-center gap-1">
                            <Timer className="w-4 h-4" />
                            <span>
                              {item.status === 'preparing' ? getElapsedTime(item.startedAt) : getTimeRemaining(item.startedAt, item.estimatedTime)}
                            </span>
                          </div>
                          <div className="flex gap-1">
                            {item.status === 'pending' && (
                              <Button
                                size="sm"
                                onClick={() => updateItemStatus(order.id, item.id, 'preparing')}
                                className="btn-rasta bg-blue-500 hover:bg-blue-600 text-white text-xs px-2 py-1"
                              >
                                Start
                              </Button>
                            )}
                            {item.status === 'preparing' && (
                              <Button
                                size="sm"
                                onClick={() => updateItemStatus(order.id, item.id, 'ready')}
                                className="btn-rasta bg-green-500 hover:bg-green-600 text-white text-xs px-2 py-1"
                              >
                                Ready
                              </Button>
                            )}
                            {item.status === 'ready' && (
                              <Button
                                size="sm"
                                onClick={() => updateItemStatus(order.id, item.id, 'served')}
                                className="btn-rasta bg-gray-500 hover:bg-gray-600 text-white text-xs px-2 py-1"
                              >
                                Served
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>

            {orders.length === 0 && (
              <Card className="card-rasta border-2 border-primary/20 shadow-rasta">
                <CardContent className="text-center py-12">
                  <div className="text-6xl mb-4">👨‍🍳</div>
                  <h3 className="text-heading text-xl mb-2">No Active Orders</h3>
                  <p className="text-muted-foreground">All caught up! New orders will appear here.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function KitchenPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'kitchen', 'manager']}>
      <KitchenContent />
    </ProtectedRoute>
  )
}
