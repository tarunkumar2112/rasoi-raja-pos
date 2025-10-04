'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CreditCard, Banknote, Smartphone, Gift, X, Plus } from "lucide-react"

interface CartItem {
  id: string
  product: {
    id: string
    name: string
    price: number
    image: string
  }
  quantity: number
  selectedModifiers: Record<string, string>
  totalPrice: number
  notes?: string
}

interface PaymentMethod {
  id: string
  type: 'cash' | 'card' | 'digital_wallet' | 'loyalty_points'
  name: string
  icon: React.ReactNode
  enabled: boolean
}

interface Payment {
  method: string
  amount: number
  reference?: string
}

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  cart: CartItem[]
  subtotal: number
  taxRate: number
  onProcessPayment: (payments: Payment[], customerInfo?: {phone?: string, name?: string, coupon?: {discount: number, type: string, name: string}}) => void
}

export function PaymentModal({
  isOpen,
  onClose,
  cart,
  subtotal,
  taxRate,
  onProcessPayment
}: PaymentModalProps) {
  const [payments, setPayments] = useState<Payment[]>([])
  const [currentPayment, setCurrentPayment] = useState<Partial<Payment>>({})
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{discount: number, type: string, name: string} | null>(null)
  const [discountAmount, setDiscountAmount] = useState(0)

  const taxAmount = subtotal * taxRate
  const totalAmount = subtotal + taxAmount - discountAmount
  const paidAmount = payments.reduce((sum, payment) => sum + payment.amount, 0)
  const remainingAmount = totalAmount - paidAmount

  const paymentMethods: PaymentMethod[] = [
    {
      id: 'cash',
      type: 'cash',
      name: 'Cash',
      icon: <Banknote className="w-5 h-5" />,
      enabled: true
    },
    {
      id: 'card',
      type: 'card',
      name: 'Card',
      icon: <CreditCard className="w-5 h-5" />,
      enabled: true
    },
    {
      id: 'digital_wallet',
      type: 'digital_wallet',
      name: 'Digital Wallet',
      icon: <Smartphone className="w-5 h-5" />,
      enabled: true
    },
    {
      id: 'loyalty_points',
      type: 'loyalty_points',
      name: 'Loyalty Points',
      icon: <Gift className="w-5 h-5" />,
      enabled: true
    }
  ]

  const addPayment = () => {
    if (currentPayment.method && currentPayment.amount && currentPayment.amount > 0) {
      setPayments([...payments, currentPayment as Payment])
      setCurrentPayment({})
    }
  }

  const removePayment = (index: number) => {
    setPayments(payments.filter((_, i) => i !== index))
  }

  const applyCoupon = () => {
    // Mock coupon validation
    const mockCoupons = {
      'WELCOME10': { discount: 0.1, type: 'percentage', name: 'Welcome 10% Off' },
      'SAVE5': { discount: 5, type: 'fixed', name: 'Save $5' },
      'PIZZA20': { discount: 0.2, type: 'percentage', name: 'Pizza 20% Off' }
    }

    const coupon = mockCoupons[couponCode.toUpperCase() as keyof typeof mockCoupons]
    if (coupon) {
      setAppliedCoupon(coupon)
      if (coupon.type === 'percentage') {
        setDiscountAmount(subtotal * coupon.discount)
      } else {
        setDiscountAmount(Math.min(coupon.discount, subtotal))
      }
    } else {
      alert('Invalid coupon code')
    }
  }

  const processPayment = () => {
    if (remainingAmount <= 0) {
      onProcessPayment(payments, {
        phone: customerPhone,
        name: customerName,
        coupon: appliedCoupon || undefined
      })
      // Reset form
      setPayments([])
      setCurrentPayment({})
      setCustomerPhone('')
      setCustomerName('')
      setCouponCode('')
      setAppliedCoupon(null)
      setDiscountAmount(0)
      onClose()
    } else {
      alert(`Please add payment for remaining $${remainingAmount.toFixed(2)}`)
    }
  }

  const handleClose = () => {
    // Reset form
    setPayments([])
    setCurrentPayment({})
    setCustomerPhone('')
    setCustomerName('')
    setCouponCode('')
    setAppliedCoupon(null)
    setDiscountAmount(0)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-heading text-2xl flex items-center gap-3">
            💳 Payment Processing
          </DialogTitle>
          <DialogDescription className="text-lg">
            Process payment for order total: ${totalAmount.toFixed(2)}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Order Summary */}
          <div className="space-y-4">
            <Card className="border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="text-heading text-lg">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {cart.map((item) => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div className="flex-1">
                      <div className="font-medium">{item.product.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Qty: {item.quantity} × ${item.product.price.toFixed(2)}
                      </div>
                    </div>
                    <div className="font-bold">${item.totalPrice.toFixed(2)}</div>
                  </div>
                ))}
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax ({(taxRate * 100).toFixed(1)}%):</span>
                    <span>${taxAmount.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({appliedCoupon?.name}):</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total:</span>
                    <span className="text-rasta-gradient">${totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Customer Info */}
            <Card className="border-2 border-secondary/20">
              <CardHeader>
                <CardTitle className="text-heading text-lg">Customer Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label htmlFor="customerPhone">Phone Number</Label>
                  <Input
                    id="customerPhone"
                    placeholder="+1 (555) 123-4567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="customerName">Name (Optional)</Label>
                  <Input
                    id="customerName"
                    placeholder="John Doe"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Coupon */}
            <Card className="border-2 border-accent/20">
              <CardHeader>
                <CardTitle className="text-heading text-lg">Coupon Code</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                  />
                  <Button
                    onClick={applyCoupon}
                    className="btn-rasta bg-rasta-green-gradient hover:glow-green text-white"
                  >
                    Apply
                  </Button>
                </div>
                {appliedCoupon && (
                  <div className="mt-2">
                    <Badge className="bg-green-500 text-white">
                      {appliedCoupon.name} Applied
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Payment Methods */}
          <div className="space-y-4">
            <Card className="border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="text-heading text-lg">Payment Methods</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {paymentMethods.map((method) => (
                  <Button
                    key={method.id}
                    variant={currentPayment.method === method.id ? 'default' : 'outline'}
                    onClick={() => setCurrentPayment({ ...currentPayment, method: method.id })}
                    className={`w-full justify-start btn-rasta ${
                      currentPayment.method === method.id
                        ? 'bg-rasta-red-gradient text-white'
                        : 'border-2 border-primary text-primary hover:bg-primary hover:text-white'
                    }`}
                  >
                    {method.icon}
                    <span className="ml-2">{method.name}</span>
                  </Button>
                ))}

                {currentPayment.method && (
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="paymentAmount">Amount</Label>
                      <Input
                        id="paymentAmount"
                        type="number"
                        step="0.01"
                        placeholder={`Max: $${remainingAmount.toFixed(2)}`}
                        value={currentPayment.amount || ''}
                        onChange={(e) => setCurrentPayment({
                          ...currentPayment,
                          amount: parseFloat(e.target.value) || 0
                        })}
                      />
                    </div>
                    {currentPayment.method === 'card' && (
                      <div>
                        <Label htmlFor="cardReference">Card Reference</Label>
                        <Input
                          id="cardReference"
                          placeholder="Card ending in 1234"
                          value={currentPayment.reference || ''}
                          onChange={(e) => setCurrentPayment({
                            ...currentPayment,
                            reference: e.target.value
                          })}
                        />
                      </div>
                    )}
                    <Button
                      onClick={addPayment}
                      disabled={!currentPayment.amount || currentPayment.amount <= 0}
                      className="w-full btn-rasta bg-rasta-green-gradient hover:glow-green text-white"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Payment
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Summary */}
            {payments.length > 0 && (
              <Card className="border-2 border-accent/20">
                <CardHeader>
                  <CardTitle className="text-heading text-lg">Payment Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {payments.map((payment, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        {paymentMethods.find(m => m.id === payment.method)?.icon}
                        <span className="capitalize">{payment.method.replace('_', ' ')}</span>
                        {payment.reference && (
                          <span className="text-sm text-muted-foreground">
                            ({payment.reference})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">${payment.amount.toFixed(2)}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removePayment(index)}
                          className="text-destructive hover:text-destructive p-1"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  <Separator />
                  
                  <div className="flex justify-between items-center">
                    <span className="font-bold">Paid:</span>
                    <span className="font-bold text-green-600">${paidAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold">Remaining:</span>
                    <span className={`font-bold ${remainingAmount <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${remainingAmount.toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Process Payment Button */}
            <Button
              onClick={processPayment}
              disabled={remainingAmount > 0}
              className={`w-full btn-rasta py-4 text-lg font-bold ${
                remainingAmount <= 0
                  ? 'bg-rasta-green-gradient hover:glow-green text-white'
                  : 'bg-gray-400 text-gray-600 cursor-not-allowed'
              }`}
            >
              {remainingAmount <= 0 ? '✅ Process Payment' : `Pay Remaining $${remainingAmount.toFixed(2)}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
