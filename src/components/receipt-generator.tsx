'use client'

import { useRef } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Printer, Download, Share } from "lucide-react"

interface Order {
  id: string
  orderNumber: string
  orderType: 'dine_in' | 'takeaway' | 'delivery'
  tableNumber: string | null
  customerPhone: string
  customerName: string
  items: Array<{
    id: string
    product: {
      name: string
      price: number
    }
    quantity: number
    selectedModifiers: Record<string, string>
    totalPrice: number
    notes?: string
  }>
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
  cashierName?: string
}

interface ReceiptGeneratorProps {
  order: Order | null
  onClose: () => void
}

export function ReceiptGenerator({ order, onClose }: ReceiptGeneratorProps) {
  const receiptRef = useRef<HTMLDivElement>(null)

  if (!order) return null

  const printReceipt = () => {
    if (receiptRef.current) {
      const printWindow = window.open('', '_blank')
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Receipt - ${order.orderNumber}</title>
              <style>
                body { 
                  font-family: 'Courier New', monospace; 
                  font-size: 12px; 
                  line-height: 1.4; 
                  margin: 0; 
                  padding: 20px;
                  max-width: 300px;
                }
                .header { text-align: center; margin-bottom: 20px; }
                .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
                .order-info { margin-bottom: 15px; }
                .items { margin-bottom: 15px; }
                .item { margin-bottom: 8px; }
                .item-name { font-weight: bold; }
                .item-details { font-size: 10px; color: #666; margin-left: 10px; }
                .totals { border-top: 1px solid #000; padding-top: 10px; margin-bottom: 15px; }
                .total-line { display: flex; justify-content: space-between; margin-bottom: 5px; }
                .total-final { font-weight: bold; font-size: 14px; border-top: 1px solid #000; padding-top: 5px; }
                .payments { margin-bottom: 15px; }
                .payment { display: flex; justify-content: space-between; margin-bottom: 3px; }
                .footer { text-align: center; font-size: 10px; color: #666; }
                @media print { body { margin: 0; padding: 10px; } }
              </style>
            </head>
            <body>
              ${receiptRef.current.innerHTML}
            </body>
          </html>
        `)
        printWindow.document.close()
        printWindow.print()
      }
    }
  }

  const downloadReceipt = () => {
    if (receiptRef.current) {
      const content = receiptRef.current.innerHTML
      const blob = new Blob([`
        <html>
          <head>
            <title>Receipt - ${order.orderNumber}</title>
            <style>
              body { 
                font-family: 'Courier New', monospace; 
                font-size: 12px; 
                line-height: 1.4; 
                margin: 0; 
                padding: 20px;
                max-width: 300px;
              }
              .header { text-align: center; margin-bottom: 20px; }
              .logo { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
              .order-info { margin-bottom: 15px; }
              .items { margin-bottom: 15px; }
              .item { margin-bottom: 8px; }
              .item-name { font-weight: bold; }
              .item-details { font-size: 10px; color: #666; margin-left: 10px; }
              .totals { border-top: 1px solid #000; padding-top: 10px; margin-bottom: 15px; }
              .total-line { display: flex; justify-content: space-between; margin-bottom: 5px; }
              .total-final { font-weight: bold; font-size: 14px; border-top: 1px solid #000; padding-top: 5px; }
              .payments { margin-bottom: 15px; }
              .payment { display: flex; justify-content: space-between; margin-bottom: 3px; }
              .footer { text-align: center; font-size: 10px; color: #666; }
            </style>
          </head>
          <body>
            ${content}
          </body>
        </html>
      `], { type: 'text/html' })
      
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `receipt-${order.orderNumber}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  const shareReceipt = () => {
    if (navigator.share) {
      navigator.share({
        title: `Receipt - ${order.orderNumber}`,
        text: `Order ${order.orderNumber} - Total: $${order.totalAmount.toFixed(2)}`,
        url: window.location.href
      })
    } else {
      // Fallback: copy to clipboard
      const text = `Order: ${order.orderNumber}\nTotal: $${order.totalAmount.toFixed(2)}\nDate: ${order.createdAt.toLocaleString()}`
      navigator.clipboard.writeText(text).then(() => {
        alert('Receipt details copied to clipboard!')
      })
    }
  }

  return (
    <Card className="card-rasta border-2 border-primary/20 shadow-rasta max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-heading text-xl flex items-center gap-2">
          🧾 Receipt - {order.orderNumber}
        </CardTitle>
        <CardDescription>
          Order completed successfully
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Receipt Content */}
        <div ref={receiptRef} className="bg-white p-4 border-2 border-gray-200 rounded-lg font-mono text-sm">
          <div className="header">
            <div className="logo">🍕 DOMINOPOS</div>
            <div>Pizza Revolution</div>
            <div>123 Pizza Street</div>
            <div>City, State 12345</div>
            <div>Phone: (555) 123-PIZZA</div>
          </div>

          <div className="order-info">
            <div><strong>Order:</strong> {order.orderNumber}</div>
            <div><strong>Date:</strong> {order.createdAt.toLocaleString()}</div>
            <div><strong>Type:</strong> {order.orderType.replace('_', ' ').toUpperCase()}</div>
            {order.tableNumber && <div><strong>Table:</strong> {order.tableNumber}</div>}
            {order.customerName && <div><strong>Customer:</strong> {order.customerName}</div>}
            {order.customerPhone && <div><strong>Phone:</strong> {order.customerPhone}</div>}
            <div><strong>Cashier:</strong> {order.cashierName || 'System'}</div>
          </div>

          <div className="items">
            <div><strong>ITEMS:</strong></div>
            {order.items.map((item) => (
              <div key={item.id} className="item">
                <div className="item-name">
                  {item.quantity}x {item.product.name}
                </div>
                <div className="item-details">
                  {Object.entries(item.selectedModifiers).map(([modifierId, optionId]) => (
                    <div key={modifierId}>+ {optionId.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</div>
                  ))}
                  {item.notes && <div>Note: {item.notes}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>${item.totalPrice.toFixed(2)}</div>
              </div>
            ))}
          </div>

          <div className="totals">
            <div className="total-line">
              <span>Subtotal:</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="total-line">
              <span>Tax (8%):</span>
              <span>${order.taxAmount.toFixed(2)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="total-line">
                <span>Discount:</span>
                <span>-${order.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="total-line total-final">
              <span>TOTAL:</span>
              <span>${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="payments">
            <div><strong>PAYMENT:</strong></div>
            {order.payments.map((payment, index) => (
              <div key={index} className="payment">
                <span>{payment.method.replace('_', ' ').toUpperCase()}</span>
                <span>${payment.amount.toFixed(2)}</span>
              </div>
            ))}
            <div className="payment">
              <span><strong>Total Paid:</strong></span>
              <span><strong>${order.payments.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}</strong></span>
            </div>
          </div>

          <div className="footer">
            <div>Thank you for your order!</div>
            <div>Visit us again soon</div>
            <div>🍕 Fresh • Fast • Delicious 🍕</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={printReceipt}
            className="flex-1 btn-rasta bg-rasta-red-gradient hover:glow-red text-white font-bold"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print
          </Button>
          <Button
            onClick={downloadReceipt}
            variant="outline"
            className="flex-1 btn-rasta border-2 border-secondary text-secondary hover:bg-secondary hover:text-black font-bold"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button
            onClick={shareReceipt}
            variant="outline"
            className="flex-1 btn-rasta border-2 border-accent text-accent hover:bg-accent hover:text-white font-bold"
          >
            <Share className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>

        <Button
          onClick={onClose}
          className="w-full btn-rasta bg-rasta-green-gradient hover:glow-green text-white font-bold"
        >
          ✅ Close
        </Button>
      </CardContent>
    </Card>
  )
}
