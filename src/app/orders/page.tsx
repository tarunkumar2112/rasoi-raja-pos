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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/auth-context"
import { useState } from "react"
import { Search, Filter, Eye, Receipt, Clock, CheckCircle, XCircle } from "lucide-react"

// Mock orders data
const mockOrders = [
  {
    id: '1',
    orderNumber: 'MAIN-20241204-0001',
    orderType: 'dine_in',
    tableNumber: '5',
    customerName: 'John Doe',
    customerPhone: '+1 (555) 123-4567',
    items: [
      { name: 'Margherita Pizza', quantity: 2, price: 12.99 },
      { name: 'Coca Cola', quantity: 1, price: 2.99 }
    ],
    subtotal: 28.97,
    taxAmount: 2.32,
    discountAmount: 0,
    totalAmount: 31.29,
    status: 'completed',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    completedAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
    cashierName: 'Alice Johnson'
  },
  {
    id: '2',
    orderNumber: 'MAIN-20241204-0002',
    orderType: 'takeaway',
    tableNumber: null,
    customerName: 'Jane Smith',
    customerPhone: '+1 (555) 987-6543',
    items: [
      { name: 'Pepperoni Pizza', quantity: 1, price: 14.99 },
      { name: 'Chicken Wings', quantity: 1, price: 8.99 }
    ],
    subtotal: 23.98,
    taxAmount: 1.92,
    discountAmount: 2.40,
    totalAmount: 23.50,
    status: 'preparing',
    createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    completedAt: new Date(),
    cashierName: 'Bob Wilson'
  },
  {
    id: '3',
    orderNumber: 'MAIN-20241204-0003',
    orderType: 'delivery',
    tableNumber: null,
    customerName: 'Mike Johnson',
    customerPhone: '+1 (555) 456-7890',
    items: [
      { name: 'Margherita Pizza', quantity: 1, price: 12.99 },
      { name: 'Coca Cola', quantity: 2, price: 2.99 }
    ],
    subtotal: 18.97,
    taxAmount: 1.52,
    discountAmount: 0,
    totalAmount: 20.49,
    status: 'pending',
    createdAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
    completedAt: new Date(),
    cashierName: 'Alice Johnson'
  }
]

function OrdersContent() {
  const { profile } = useAuth()
  const [orders, setOrders] = useState(mockOrders)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customerPhone?.includes(searchTerm)
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter
    const matchesType = typeFilter === 'all' || order.orderType === typeFilter
    return matchesSearch && matchesStatus && matchesType
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500'
      case 'preparing': return 'bg-blue-500'
      case 'completed': return 'bg-green-500'
      case 'cancelled': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />
      case 'preparing': return <Clock className="w-4 h-4" />
      case 'completed': return <CheckCircle className="w-4 h-4" />
      case 'cancelled': return <XCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const getOrderTypeIcon = (type: string) => {
    switch (type) {
      case 'dine_in': return '🍽️'
      case 'takeaway': return '📦'
      case 'delivery': return '🚚'
      default: return '🍕'
    }
  }

  const updateOrderStatus = (orderId: string, newStatus: string) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId 
        ? { 
            ...order, 
            status: newStatus,
            completedAt: newStatus === 'completed' ? new Date() : order.completedAt
          }
        : order
    ))
  }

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
                  <BreadcrumbPage className="text-heading font-semibold">Order History</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <div className="ml-auto flex items-center gap-3 px-4">
            <div className="text-right">
              <p className="text-sm font-medium text-heading">
                <span className="text-rasta-gradient font-bold">{profile?.display_name}</span> • {profile?.role}
              </p>
              <p className="text-xs text-muted-foreground">
                Main Branch
              </p>
            </div>
          </div>
        </header>

        <div className="flex flex-1 p-6 overflow-y-auto">
          <div className="w-full space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
              <h1 className="text-display text-4xl text-rasta-gradient">
                📋 Order History
              </h1>
              <p className="text-heading text-xl text-muted-foreground">
                Track and manage all orders
              </p>
            </div>

            {/* Filters */}
            <Card className="card-rasta border-2 border-primary/20 shadow-rasta">
              <CardHeader>
                <CardTitle className="text-heading text-xl flex items-center gap-2">
                  🔍 Search & Filters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search orders..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 border-2 border-primary/20 rounded-lg focus:border-primary focus:outline-none"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="preparing">Preparing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="px-3 py-2 border-2 border-primary/20 rounded-lg focus:border-primary focus:outline-none"
                  >
                    <option value="all">All Types</option>
                    <option value="dine_in">Dine In</option>
                    <option value="takeaway">Takeaway</option>
                    <option value="delivery">Delivery</option>
                  </select>
                  <Button
                    variant="outline"
                    className="btn-rasta border-2 border-secondary text-secondary hover:bg-secondary hover:text-black"
                  >
                    <Filter className="w-4 h-4 mr-2" />
                    More Filters
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Orders List */}
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <Card className="card-rasta border-2 border-primary/20 shadow-rasta">
                  <CardContent className="text-center py-12">
                    <div className="text-6xl mb-4">📋</div>
                    <h3 className="text-heading text-xl mb-2">No Orders Found</h3>
                    <p className="text-muted-foreground">Try adjusting your search or filters</p>
                  </CardContent>
                </Card>
              ) : (
                filteredOrders.map((order) => (
                  <Card key={order.id} className="card-rasta border-2 border-primary/20 shadow-rasta">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-2xl">{getOrderTypeIcon(order.orderType)}</span>
                            <h3 className="text-heading text-xl font-bold">{order.orderNumber}</h3>
                            <Badge className={`${getStatusColor(order.status)} text-white`}>
                              {getStatusIcon(order.status)}
                              <span className="ml-1 capitalize">{order.status}</span>
                            </Badge>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
                            <div>
                              <strong>Customer:</strong> {order.customerName}
                            </div>
                            <div>
                              <strong>Phone:</strong> {order.customerPhone}
                            </div>
                            <div>
                              <strong>Cashier:</strong> {order.cashierName}
                            </div>
                            {order.tableNumber && (
                              <div>
                                <strong>Table:</strong> {order.tableNumber}
                              </div>
                            )}
                            <div>
                              <strong>Created:</strong> {order.createdAt.toLocaleString()}
                            </div>
                            {order.completedAt && (
                              <div>
                                <strong>Completed:</strong> {order.completedAt.toLocaleString()}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-rasta-gradient mb-2">
                            ${order.totalAmount.toFixed(2)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="mb-4">
                        <h4 className="font-bold text-heading mb-2">Items:</h4>
                        <div className="space-y-1">
                          {order.items.map((item, index) => (
                            <div key={index} className="flex justify-between items-center text-sm">
                              <span>{item.quantity}x {item.name}</span>
                              <span>${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Order Summary */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span>${order.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax:</span>
                          <span>${order.taxAmount.toFixed(2)}</span>
                        </div>
                        {order.discountAmount > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>Discount:</span>
                            <span>-${order.discountAmount.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-bold">
                          <span>Total:</span>
                          <span>${order.totalAmount.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="btn-rasta border-2 border-primary text-primary hover:bg-primary hover:text-white"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="btn-rasta border-2 border-secondary text-secondary hover:bg-secondary hover:text-black"
                        >
                          <Receipt className="w-4 h-4 mr-2" />
                          Print Receipt
                        </Button>
                        {order.status === 'pending' && (
                          <Button
                            size="sm"
                            onClick={() => updateOrderStatus(order.id, 'preparing')}
                            className="btn-rasta bg-blue-500 hover:bg-blue-600 text-white"
                          >
                            Start Preparing
                          </Button>
                        )}
                        {order.status === 'preparing' && (
                          <Button
                            size="sm"
                            onClick={() => updateOrderStatus(order.id, 'completed')}
                            className="btn-rasta bg-green-500 hover:bg-green-600 text-white"
                          >
                            Mark Complete
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function OrdersPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'cashier', 'manager']}>
      <OrdersContent />
    </ProtectedRoute>
  )
}
