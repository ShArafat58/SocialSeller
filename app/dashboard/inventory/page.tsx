'use client'

import { useState, useEffect } from 'react'
import { Plus, Package2, Eye, ShieldAlert } from 'lucide-react'

interface Product {
  id: string
  title: string
  sku: string
  price_poisha: number
  reseller_price_poisha: number
  cost_price_poisha: number
  quantity?: number
  image_url?: string
}

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([
    {
      id: '1',
      title: 'Premium Linen Kurti (Red)',
      sku: 'LK-RED-M',
      price_poisha: 120000,
      reseller_price_poisha: 100000,
      cost_price_poisha: 65000,
      quantity: 45,
      image_url: 'https://images.unsplash.com/photo-1543087903-1ac2ec7aa8c5?w=500&auto=format&fit=crop'
    },
    {
      id: '2',
      title: 'Cotton Summer Kurti (Blue)',
      sku: 'CK-BLUE-L',
      price_poisha: 95000,
      reseller_price_poisha: 80000,
      cost_price_poisha: 50000,
      quantity: 3,
      image_url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&auto=format&fit=crop'
    }
  ])

  const [language, setLanguage] = useState<'EN' | 'BN'>('EN')
  const [showModal, setShowModal] = useState(false)
  
  // Form states
  const [title, setTitle] = useState('')
  const [sku, setSku] = useState('')
  const [price, setPrice] = useState('')
  const [resellerPrice, setResellerPrice] = useState('')
  const [costPrice, setCostPrice] = useState('')
  const [quantity, setQuantity] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const syncLang = () => {
      const stored = localStorage.getItem('socialseller_lang') as 'EN' | 'BN'
      if (stored) setLanguage(stored)
    }
    syncLang()
    window.addEventListener('languageChange', syncLang)

    // Load actual products from api if available
    const loadProducts = async () => {
      try {
        const res = await fetch('/api/products')
        const data = await res.json()
        if (data.products && data.products.length > 0) {
          // Map DB keys to UI state keys
          const mapped = data.products.map((p: any) => ({
            id: p.id,
            title: p.title,
            sku: p.sku,
            price_poisha: p.price_poisha,
            reseller_price_poisha: p.reseller_price_poisha,
            cost_price_poisha: p.cost_price_poisha,
            quantity: p.inventory_stock?.[0]?.quantity || 0,
            image_url: p.product_images?.[0]?.image_url || 'https://images.unsplash.com/photo-1543087903-1ac2ec7aa8c5?w=500&auto=format&fit=crop'
          }))
          setProducts(prev => [...mapped, ...prev.filter(x => x.id === '1' || x.id === '2')])
        }
      } catch (err) {
        console.warn('Backend products not loaded, executing in Sandbox view.')
      }
    }
    loadProducts()

    return () => window.removeEventListener('languageChange', syncLang)
  }, [])

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const payload = {
      title,
      sku,
      price: parseFloat(price) || 0,
      reseller_price: parseFloat(resellerPrice) || 0,
      cost_price: parseFloat(costPrice) || 0,
      quantity: parseInt(quantity) || 0
    }

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (data.success && data.product) {
        const newProd: Product = {
          id: data.product.id,
          title: data.product.title,
          sku: data.product.sku,
          price_poisha: data.product.price_poisha,
          reseller_price_poisha: data.product.reseller_price_poisha,
          cost_price_poisha: data.product.cost_price_poisha,
          quantity: payload.quantity,
          image_url: 'https://images.unsplash.com/photo-1543087903-1ac2ec7aa8c5?w=500&auto=format&fit=crop'
        }
        setProducts(prev => [newProd, ...prev])
      } else {
        // Safe simulator addition fallback
        const simulatedProd: Product = {
          id: String(Date.now()),
          title: payload.title,
          sku: payload.sku,
          price_poisha: payload.price * 100,
          reseller_price_poisha: payload.reseller_price * 100,
          cost_price_poisha: payload.cost_price * 100,
          quantity: payload.quantity,
          image_url: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&auto=format&fit=crop'
        }
        setProducts(prev => [simulatedProd, ...prev])
      }
    } catch (err) {
      // Safe simulator addition fallback
      const simulatedProd: Product = {
        id: String(Date.now()),
        title: payload.title,
        sku: payload.sku,
        price_poisha: payload.price * 100,
        reseller_price_poisha: payload.reseller_price * 100,
        cost_price_poisha: payload.cost_price * 100,
        quantity: payload.quantity,
        image_url: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&auto=format&fit=crop'
      }
      setProducts(prev => [simulatedProd, ...prev])
    }

    // Reset Form
    setTitle('')
    setSku('')
    setPrice('')
    setResellerPrice('')
    setCostPrice('')
    setQuantity('')
    setLoading(false)
    setShowModal(false)
  }

  const t = {
    EN: {
      title: "Inventory Master",
      subtitle: "Add new products, variants, SKUs and track stock thresholds",
      cta: "Add New Product",
      headers: {
        prod: "Product Description",
        sku: "SKU Code",
        qty: "Stock Quantity",
        price: "Retail Price",
        reseller: "Reseller Price",
        cost: "Cost Price"
      },
      addTitle: "New Product Form",
      cancel: "Cancel",
      submit: "Register Product",
      lowStock: "Low Stock Alert"
    },
    BN: {
      title: "ইনভেন্টরি মাস্টার",
      subtitle: "নতুন পণ্য, ভেরিয়েন্ট, এসকেইউ যুক্ত করুন এবং স্টক লেভেল ট্র্যাক করুন",
      cta: "নতুন পণ্য যুক্ত করুন",
      headers: {
        prod: "পণ্য বিবরণ",
        sku: "এসকেইউ কোড",
        qty: "স্টক পরিমাণ",
        price: "খুচরা মূল্য",
        reseller: "রিসেলার মূল্য",
        cost: "ক্রয় মূল্য"
      },
      addTitle: "নতুন পণ্য ফর্ম",
      cancel: "বাতিল",
      submit: "পণ্য রেজিস্টার করুন",
      lowStock: "স্টক ফুরিয়ে যাচ্ছে"
    }
  }[language]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-100 font-sans">{t.title}</h2>
          <p className="text-slate-400 text-sm mt-1">{t.subtitle}</p>
        </div>
        
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold rounded-xl text-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          {t.cta}
        </button>
      </div>

      {/* Inventory Listings Grid */}
      <div className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="p-4">{t.headers.prod}</th>
                <th className="p-4">{t.headers.sku}</th>
                <th className="p-4">{t.headers.qty}</th>
                <th className="p-4">{t.headers.price}</th>
                <th className="p-4">{t.headers.reseller}</th>
                <th className="p-4">{t.headers.cost}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-slate-300">
              {products.map((p) => {
                const isLow = (p.quantity || 0) <= 5
                return (
                  <tr key={p.id} className="hover:bg-slate-900/30 transition-all">
                    <td className="p-4 flex items-center gap-3">
                      <img 
                        src={p.image_url} 
                        alt={p.title} 
                        className="w-10 h-10 object-cover rounded-lg border border-slate-800" 
                      />
                      <div>
                        <p className="font-semibold text-slate-200 text-xs">{p.title}</p>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-xs text-violet-400">{p.sku}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${isLow ? 'text-rose-400' : 'text-slate-200'}`}>
                          {p.quantity} pcs
                        </span>
                        {isLow && (
                          <span className="flex items-center gap-0.5 px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full">
                            <ShieldAlert className="w-2.5 h-2.5" /> LOW
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-semibold">৳{p.price_poisha / 100}</td>
                    <td className="p-4 font-semibold text-slate-400">৳{p.reseller_price_poisha / 100}</td>
                    <td className="p-4 font-semibold text-slate-500">৳{p.cost_price_poisha / 100}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-lg glass-card rounded-2xl border border-slate-800 p-6 space-y-6">
            <h3 className="text-xl font-bold text-slate-100">{t.addTitle}</h3>

            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Product Title</label>
                <input 
                  type="text" 
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Designer Georgette Shari"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-650 text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">SKU Code</label>
                  <input 
                    type="text" 
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="DGS-BLUE-M"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-650 text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Initial Stock</label>
                  <input 
                    type="number" 
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="50"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-650 text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Retail Price (TK)</label>
                  <input 
                    type="number" 
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="1200"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-650 text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Reseller Price (TK)</label>
                  <input 
                    type="number" 
                    required
                    value={resellerPrice}
                    onChange={(e) => setResellerPrice(e.target.value)}
                    placeholder="1000"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-650 text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Cost Price (TK)</label>
                  <input 
                    type="number" 
                    required
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    placeholder="650"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-650 text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 bg-slate-900 border border-slate-800 text-slate-400 text-sm rounded-lg transition-all"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold text-sm rounded-lg transition-all"
                >
                  {loading ? 'Registering...' : t.submit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
