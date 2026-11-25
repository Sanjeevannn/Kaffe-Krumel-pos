import { useState } from 'react'
import { CartProvider } from '../context/CartContext'
import { PosHeader } from '../components/PosHeader'
import { ProductGrid } from '../components/ProductGrid'
import { OrderSidebar } from '../components/OrderSidebar'
import { OrdersPanel } from '../components/OrdersPanel'
import './PosPage.css'

export function PosPage() {
  const [activeTab, setActiveTab] = useState<'pos' | 'order'>('pos')

  return (
    <CartProvider>
      <div className="pos-page">
        <PosHeader activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="pos-body">
          {activeTab === 'pos' ? (
            <>
              <ProductGrid />
              <OrderSidebar />
            </>
          ) : (
            <OrdersPanel />
          )}
        </div>
      </div>
    </CartProvider>
  )
}
