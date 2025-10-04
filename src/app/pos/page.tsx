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
import { useState } from "react"
import { Plus, Minus, Trash2, CreditCard, Receipt } from "lucide-react"
import { ProductCustomizationModal } from "@/components/product-customization-modal"
import { PaymentModal } from "@/components/payment-modal"
import { ReceiptGenerator } from "@/components/receipt-generator"

// Mock data for now - will be replaced with Supabase data
const mockProducts = [
  {
    id: '1',
    name: 'Margherita Pizza',
    description: 'Classic pizza with tomato sauce, mozzarella, and fresh basil',
    price: 12.99,
    category: 'pizza',
    image: '🍕',
    modifiers: [
      { id: 'size', name: 'Size', required: true, options: [
        { id: 'small', name: 'Small (10")', price: 0 },
        { id: 'medium', name: 'Medium (12")', price: 3 },
        { id: 'large', name: 'Large (14")', price: 6 }
      ]},
      { id: 'crust', name: 'Crust', required: true, options: [
        { id: 'original', name: 'Original', price: 0 },
        { id: 'thin', name: 'Thin', price: 0 },
        { id: 'thick', name: 'Thick', price: 2 }
      ]},
      { id: 'toppings', name: 'Toppings', required: false, options: [
        { id: 'extra-cheese', name: 'Extra Cheese', price: 1.5 },
        { id: 'pepperoni', name: 'Pepperoni', price: 2 },
        { id: 'mushrooms', name: 'Mushrooms', price: 1.5 }
      ]}
    ]
  },
  {
    id: '2',
    name: 'Pepperoni Pizza',
    description: 'Traditional pizza topped with pepperoni and mozzarella',
    price: 14.99,
    category: 'pizza',
    image: '🍕',
    modifiers: [
      { id: 'size', name: 'Size', required: true, options: [
        { id: 'small', name: 'Small (10")', price: 0 },
        { id: 'medium', name: 'Medium (12")', price: 3 },
        { id: 'large', name: 'Large (14")', price: 6 }
      ]},
      { id: 'crust', name: 'Crust', required: true, options: [
        { id: 'original', name: 'Original', price: 0 },
        { id: 'thin', name: 'Thin', price: 0 },
        { id: 'thick', name: 'Thick', price: 2 }
      ]}
    ]
  },
  {
    id: '3',
    name: 'Chicken Wings',
    description: 'Crispy chicken wings with your choice of sauce',
    price: 8.99,
    category: 'appetizer',
    image: '🍗',
    modifiers: []
  },
  {
    id: '4',
    name: 'Coca Cola',
    description: 'Classic cola drink',
    price: 2.99,
    category: 'beverage',
    image: '🥤',
    modifiers: []
  }
]

const categories = [
  { id: 'all', name: 'All', icon: '🍕' },
  { id: 'pizza', name: 'Pizzas', icon: '🍕' },
  { id: 'appetizer', name: 'Appetizers', icon: '🍗' },
  { id: 'beverage', name: 'Beverages', icon: '🥤' },
  { id: 'dessert', name: 'Desserts', icon: '🍰' }
]

interface CartItem {
  id: string
  product: typeof mockProducts[0]
  quantity: number
  selectedModifiers: Record<string, string>
  totalPrice: number
  notes?: string
}

interface Order {
  id: string
  orderNumber: string
  orderType: 'dine_in' | 'takeaway' | 'delivery'
  tableNumber: string | null
  customerPhone: string
  customerName: string
  items: CartItem[]
  subtotal: number
  taxAmount: number
  discountAmount: number
  totalAmount: number
  payments: Array<{
    method: string
    amount: number
    reference?: string
  }>
  status: string
  createdAt: Date
  cashierId?: string
  cashierName?: string
}

function POSContent() {
  const { profile } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedProduct, setSelectedProduct] = useState<typeof mockProducts[0] | null>(null)
  const [orderType, setOrderType] = useState<'dine_in' | 'takeaway' | 'delivery'>('dine_in')
  const [tableNumber, setTableNumber] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null)
  const [showReceipt, setShowReceipt] = useState(false)

  const filteredProducts = selectedCategory === 'all' 
    ? mockProducts 
    : mockProducts.filter(product => product.category === selectedCategory)

  const addToCart = (product: typeof mockProducts[0], selectedModifiers: Record<string, string> = {}, notes?: string) => {
    const existingItemIndex = cart.findIndex(item => 
      item.product.id === product.id && 
      JSON.stringify(item.selectedModifiers) === JSON.stringify(selectedModifiers) &&
      item.notes === notes
    )

    if (existingItemIndex >= 0) {
      const updatedCart = [...cart]
      updatedCart[existingItemIndex].quantity += 1
      updatedCart[existingItemIndex].totalPrice = updatedCart[existingItemIndex].quantity * calculateItemPrice(product, selectedModifiers)
      setCart(updatedCart)
    } else {
      const newItem: CartItem = {
        id: `${product.id}-${Date.now()}`,
        product,
        quantity: 1,
        selectedModifiers,
        totalPrice: calculateItemPrice(product, selectedModifiers),
        notes: notes || ''
      }
      setCart([...cart, newItem])
    }
    setSelectedProduct(null)
  }

  const calculateItemPrice = (product: typeof mockProducts[0], modifiers: Record<string, string>) => {
    let total = product.price
    Object.entries(modifiers).forEach(([modifierId, optionId]) => {
      const modifier = product.modifiers.find(m => m.id === modifierId)
      if (modifier) {
        const option = modifier.options.find(o => o.id === optionId)
        if (option) {
          total += option.price
        }
      }
    })
    return total
  }

  const updateCartItemQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.id !== itemId))
    } else {
      setCart(cart.map(item => 
        item.id === itemId 
          ? { ...item, quantity, totalPrice: item.product.price * quantity }
          : item
      ))
    }
  }

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(item => item.id !== itemId))
  }

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.totalPrice, 0)
  }

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const processPayment = (payments: Array<{method: string, amount: number, reference?: string}>, customerInfo?: {phone?: string, name?: string, coupon?: {discount: number, type: string, name: string}}) => {
    // Create order
    const order = {
      id: `ORDER-${Date.now()}`,
      orderNumber: `MAIN-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(orders.length + 1).padStart(4, '0')}`,
      orderType,
      tableNumber: orderType === 'dine_in' ? tableNumber : null,
      customerPhone: customerInfo?.phone || customerPhone,
      customerName: customerInfo?.name || '',
      items: cart,
      subtotal: getCartTotal(),
      taxAmount: getCartTotal() * 0.08, // 8% tax
      discountAmount: customerInfo?.coupon ? getCartTotal() * 0.1 : 0, // 10% discount for demo
      totalAmount: getCartTotal() * 1.08 - (customerInfo?.coupon ? getCartTotal() * 0.1 : 0),
      payments,
      status: 'confirmed',
      createdAt: new Date(),
      cashierId: profile?.id,
      cashierName: profile?.display_name
    }

    // Add to orders
    setOrders([...orders, order])
    setCurrentOrder(order)

    // Clear cart
    setCart([])
    setTableNumber('')
    setCustomerPhone('')

    // Show receipt
    setShowReceipt(true)
  }

  const calculateTax = () => {
    return getCartTotal() * 0.08 // 8% tax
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
                  <BreadcrumbPage className="text-heading font-semibold">POS System</BreadcrumbPage>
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

        <div className="flex flex-1 h-[calc(100vh-4rem)]">
          {/* Product Selection Area */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Order Type Selection */}
              <Card className="card-rasta border-2 border-primary/20 shadow-rasta">
                <CardHeader>
                  <CardTitle className="text-heading text-xl flex items-center gap-2">
                    🍕 Order Type
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-3">
                    <Button
                      variant={orderType === 'dine_in' ? 'default' : 'outline'}
                      onClick={() => setOrderType('dine_in')}
                      className={`btn-rasta ${orderType === 'dine_in' ? 'bg-rasta-red-gradient text-white' : 'border-2 border-primary text-primary hover:bg-primary hover:text-white'}`}
                    >
                      🍽️ Dine In
                    </Button>
                    <Button
                      variant={orderType === 'takeaway' ? 'default' : 'outline'}
                      onClick={() => setOrderType('takeaway')}
                      className={`btn-rasta ${orderType === 'takeaway' ? 'bg-rasta-red-gradient text-white' : 'border-2 border-primary text-primary hover:bg-primary hover:text-white'}`}
                    >
                      📦 Takeaway
                    </Button>
                    <Button
                      variant={orderType === 'delivery' ? 'default' : 'outline'}
                      onClick={() => setOrderType('delivery')}
                      className={`btn-rasta ${orderType === 'delivery' ? 'bg-rasta-red-gradient text-white' : 'border-2 border-primary text-primary hover:bg-primary hover:text-white'}`}
                    >
                      🚚 Delivery
                    </Button>
                  </div>
                  {orderType === 'dine_in' && (
                    <div className="mt-4">
                      <input
                        type="text"
                        placeholder="Table Number"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        className="w-32 px-3 py-2 border-2 border-primary/20 rounded-lg focus:border-primary focus:outline-none"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Category Filter */}
              <Card className="card-rasta border-2 border-secondary/20 shadow-gold">
                <CardHeader>
                  <CardTitle className="text-heading text-xl flex items-center gap-2">
                    📋 Categories
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <Button
                        key={category.id}
                        variant={selectedCategory === category.id ? 'default' : 'outline'}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`btn-rasta ${selectedCategory === category.id ? 'bg-rasta-gold-gradient text-black' : 'border-2 border-secondary text-secondary hover:bg-secondary hover:text-black'}`}
                      >
                        {category.icon} {category.name}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Product Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.map((product) => (
                  <Card
                    key={product.id}
                    className="card-rasta border-2 border-primary/20 shadow-rasta cursor-pointer"
                    onClick={() => setSelectedProduct(product)}
                  >
                    <CardHeader className="text-center">
                      <div className="text-6xl mb-2">{product.image}</div>
                      <CardTitle className="text-heading text-lg">{product.name}</CardTitle>
                      <CardDescription className="text-sm">{product.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                      <div className="text-2xl font-bold text-rasta-gradient mb-3">
                        ${product.price.toFixed(2)}
                      </div>
                      <Button
                        className="w-full btn-rasta bg-rasta-red-gradient hover:glow-red text-white font-bold"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (product.modifiers.length === 0) {
                            addToCart(product)
                          } else {
                            setSelectedProduct(product)
                          }
                        }}
                      >
                        {product.modifiers.length === 0 ? 'Add to Cart' : 'Customize'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Cart Sidebar */}
          <div className="w-96 border-l-2 border-primary/20 bg-gradient-to-b from-ivory-smoke/50 to-white">
            <div className="p-6 h-full flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-heading text-2xl flex items-center gap-2">
                  🛒 Cart ({getCartItemCount()})
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCart([])}
                  className="btn-rasta border-2 border-destructive text-destructive hover:bg-destructive hover:text-white"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3">
                {cart.length === 0 ? (
                  <div className="text-center text-muted-foreground py-12">
                    <div className="text-6xl mb-4">🛒</div>
                    <p className="text-lg">Your cart is empty</p>
                    <p className="text-sm">Add some delicious items!</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <Card key={item.id} className="border-2 border-primary/10">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-bold text-heading">{item.product.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {Object.entries(item.selectedModifiers).map(([modifierId, optionId]) => {
                                const modifier = item.product.modifiers.find(m => m.id === modifierId)
                                const option = modifier?.options.find(o => o.id === optionId)
                                return option?.name
                              }).join(', ')}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                              className="w-8 h-8 p-0"
                            >
                              <Minus className="w-4 h-4" />
                            </Button>
                            <span className="font-bold text-lg">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 p-0"
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-rasta-gradient">
                              ${item.totalPrice.toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t-2 border-primary/20 pt-4 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-heading">Subtotal:</span>
                      <span>${getCartTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-heading">Tax (8%):</span>
                      <span>${calculateTax().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xl font-bold border-t pt-2">
                      <span className="text-heading">Total:</span>
                      <span className="text-rasta-gradient">${(getCartTotal() + calculateTax()).toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Button 
                      onClick={() => setShowPaymentModal(true)}
                      className="w-full btn-rasta bg-rasta-green-gradient hover:glow-green text-white font-bold py-4 text-lg"
                    >
                      <CreditCard className="w-5 h-5 mr-2" />
                      Process Payment
                    </Button>
                    <Button variant="outline" className="w-full btn-rasta border-2 border-primary text-primary hover:bg-primary hover:text-white font-bold py-3">
                      <Receipt className="w-5 h-5 mr-2" />
                      Hold Order
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Product Customization Modal */}
        <ProductCustomizationModal
          product={selectedProduct}
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />

        {/* Payment Modal */}
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          cart={cart}
          subtotal={getCartTotal()}
          taxRate={0.08}
          onProcessPayment={processPayment}
        />

        {/* Receipt Generator */}
        {showReceipt && currentOrder && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <ReceiptGenerator
              order={currentOrder}
              onClose={() => {
                setShowReceipt(false)
                setCurrentOrder(null)
              }}
            />
          </div>
        )}
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function POSPage() {
  return (
    <ProtectedRoute allowedRoles={['admin', 'cashier', 'manager']}>
      <POSContent />
    </ProtectedRoute>
  )
}
