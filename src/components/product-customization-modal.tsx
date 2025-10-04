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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  modifiers: Array<{
    id: string
    name: string
    required: boolean
    options: Array<{
      id: string
      name: string
      price: number
    }>
  }>
}

interface ProductCustomizationModalProps {
  product: Product | null
  isOpen: boolean
  onClose: () => void
  onAddToCart: (product: Product, selectedModifiers: Record<string, string>, notes?: string) => void
}

export function ProductCustomizationModal({
  product,
  isOpen,
  onClose,
  onAddToCart
}: ProductCustomizationModalProps) {
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, string>>({})
  const [notes, setNotes] = useState('')

  if (!product) return null

  const handleModifierChange = (modifierId: string, optionId: string) => {
    setSelectedModifiers(prev => ({
      ...prev,
      [modifierId]: optionId
    }))
  }

  const calculateTotalPrice = () => {
    let total = product.price
    Object.entries(selectedModifiers).forEach(([modifierId, optionId]) => {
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

  const isModifierSelectionValid = () => {
    return product.modifiers.every(modifier => 
      !modifier.required || selectedModifiers[modifier.id]
    )
  }

  const handleAddToCart = () => {
    if (isModifierSelectionValid()) {
      onAddToCart(product, selectedModifiers, notes)
      setSelectedModifiers({})
      setNotes('')
      onClose()
    }
  }

  const handleClose = () => {
    setSelectedModifiers({})
    setNotes('')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-heading text-2xl flex items-center gap-3">
            <span className="text-4xl">{product.image}</span>
            {product.name}
          </DialogTitle>
          <DialogDescription className="text-lg">
            {product.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Modifiers */}
          {product.modifiers.map((modifier) => (
            <Card key={modifier.id} className="border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="text-heading text-lg flex items-center gap-2">
                  {modifier.name}
                  {modifier.required && (
                    <Badge variant="destructive" className="text-xs">Required</Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  {modifier.required ? 'Please select one option' : 'Optional - select if desired'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {modifier.options.map((option) => (
                    <Button
                      key={option.id}
                      variant={selectedModifiers[modifier.id] === option.id ? 'default' : 'outline'}
                      onClick={() => handleModifierChange(modifier.id, option.id)}
                      className={`btn-rasta justify-between ${
                        selectedModifiers[modifier.id] === option.id
                          ? 'bg-rasta-red-gradient text-white'
                          : 'border-2 border-primary text-primary hover:bg-primary hover:text-white'
                      }`}
                    >
                      <span>{option.name}</span>
                      {option.price > 0 && (
                        <span className="font-bold">+${option.price.toFixed(2)}</span>
                      )}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Special Instructions */}
          <Card className="border-2 border-secondary/20">
            <CardHeader>
              <CardTitle className="text-heading text-lg flex items-center gap-2">
                📝 Special Instructions
              </CardTitle>
              <CardDescription>
                Any special requests or notes for this item
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  placeholder="e.g., Extra crispy, No onions, etc."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>

          {/* Price Summary */}
          <Card className="border-2 border-accent/20 bg-gradient-to-r from-accent/5 to-primary/5">
            <CardContent className="p-6">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-heading text-lg font-bold">Total Price</div>
                  <div className="text-sm text-muted-foreground">
                    Base: ${product.price.toFixed(2)}
                    {Object.entries(selectedModifiers).map(([modifierId, optionId]) => {
                      const modifier = product.modifiers.find(m => m.id === modifierId)
                      const option = modifier?.options.find(o => o.id === optionId)
                      return option && option.price > 0 ? ` + ${option.name}: +$${option.price.toFixed(2)}` : ''
                    }).join('')}
                  </div>
                </div>
                <div className="text-3xl font-bold text-rasta-gradient">
                  ${calculateTotalPrice().toFixed(2)}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleClose}
              className="flex-1 btn-rasta border-2 border-muted-foreground text-muted-foreground hover:bg-muted-foreground hover:text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddToCart}
              disabled={!isModifierSelectionValid()}
              className="flex-1 btn-rasta bg-rasta-green-gradient hover:glow-green text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🍕 Add to Cart - ${calculateTotalPrice().toFixed(2)}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
