// @ts-nocheck
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  ShoppingCart, 
  Package, 
  CreditCard, 
  MapPin, 
  Plus, 
  Loader2,
  Search,
  ExternalLink,
  X,
  ChevronRight,
  Home,
  Settings,
  LogOut,
  User,
  Sparkles,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Ban,
  ShoppingBag,
  Truck
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Database } from "@/lib/types";

type Order = Database["public"]["Tables"]["orders"]["Row"];
type ShippingAddress = Database["public"]["Tables"]["shipping_addresses"]["Row"];
type PaymentMethod = Database["public"]["Tables"]["payment_methods"]["Row"];

const statusConfig: Record<string, { 
  color: string; 
  bg: string; 
  border: string; 
  icon: React.ReactNode;
  label: string;
}> = {
  pending: { 
    color: "text-amber-700", 
    bg: "bg-amber-50", 
    border: "border-amber-200",
    icon: <Clock className="h-3 w-3" />,
    label: "Pending"
  },
  searching: { 
    color: "text-blue-700", 
    bg: "bg-blue-50", 
    border: "border-blue-200",
    icon: <Search className="h-3 w-3" />,
    label: "Searching"
  },
  comparing: { 
    color: "text-indigo-700", 
    bg: "bg-indigo-50", 
    border: "border-indigo-200",
    icon: <TrendingUp className="h-3 w-3" />,
    label: "Comparing"
  },
  awaiting_login: { 
    color: "text-orange-700", 
    bg: "bg-orange-50", 
    border: "border-orange-200",
    icon: <User className="h-3 w-3" />,
    label: "Awaiting Login"
  },
  awaiting_2fa: { 
    color: "text-orange-700", 
    bg: "bg-orange-50", 
    border: "border-orange-200",
    icon: <AlertTriangle className="h-3 w-3" />,
    label: "Awaiting 2FA"
  },
  awaiting_confirmation: { 
    color: "text-orange-700", 
    bg: "bg-orange-50", 
    border: "border-orange-200",
    icon: <AlertTriangle className="h-3 w-3" />,
    label: "Confirm"
  },
  purchasing: { 
    color: "text-violet-700", 
    bg: "bg-violet-50", 
    border: "border-violet-200",
    icon: <ShoppingBag className="h-3 w-3" />,
    label: "Purchasing"
  },
  purchased: { 
    color: "text-emerald-700", 
    bg: "bg-emerald-50", 
    border: "border-emerald-200",
    icon: <CheckCircle2 className="h-3 w-3" />,
    label: "Purchased"
  },
  failed: { 
    color: "text-red-700", 
    bg: "bg-red-50", 
    border: "border-red-200",
    icon: <X className="h-3 w-3" />,
    label: "Failed"
  },
  cancelled: { 
    color: "text-gray-700", 
    bg: "bg-gray-50", 
    border: "border-gray-200",
    icon: <Ban className="h-3 w-3" />,
    label: "Cancelled"
  },
  killed: { 
    color: "text-gray-700", 
    bg: "bg-gray-50", 
    border: "border-gray-200",
    icon: <Ban className="h-3 w-3" />,
    label: "Killed"
  },
};

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createSupabaseClient();
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [payments, setPayments] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);

  const [newProduct, setNewProduct] = useState("");
  const [newMaxPrice, setNewMaxPrice] = useState("");
  const [selectedAddress, setSelectedAddress] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("");
  const [creating, setCreating] = useState(false);
  const [showProducts, setShowProducts] = useState(false);
  const [productResults, setProductResults] = useState<{name: string; price: string; source: string; url: string; image: string}[]>([]);

  useEffect(() => {
    if (!supabase) return;
    
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/login");
          return;
        }
        setUser(user);

        const [ordersRes, addressesRes, paymentsRes] = await Promise.all([
          supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
          supabase.from("shipping_addresses").select("*").eq("user_id", user.id),
          supabase.from("payment_methods").select("*").eq("user_id", user.id),
        ]);

        if (ordersRes.error && ordersRes.error.code === "PGRST205") {
          alert("Database tables are missing. Please run the scripts/schema.sql in your Supabase SQL Editor.");
        }

        if (ordersRes.data) setOrders(ordersRes.data);
        if (addressesRes.data) setAddresses(addressesRes.data);
        if (paymentsRes.data) setPayments(paymentsRes.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [supabase, router]);

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    router.push("/login");
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct || !newMaxPrice) return;

    setCreating(true);
    try {
      const response = await fetch('/api/products/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: newProduct, maxPrice: newMaxPrice }),
      });
      
      const products = await response.json();
      setProductResults(products.slice(0, 3));
      setShowProducts(true);
    } catch (err) {
      console.error("Failed to search products:", err);
    } finally {
      setCreating(false);
    }
  };

  const handleSelectProduct = (product: {name: string; price: string; source: string; url: string; image: string}) => {
    window.open(product.url, "_blank");
    setShowProducts(false);
    setProductResults([]);
    setNewProduct("");
    setNewMaxPrice("");
  };

  const activeOrders = orders.filter(o => !['purchased', 'failed', 'cancelled', 'killed'].includes(o.status)).length;
  const completedOrders = orders.filter(o => o.status === 'purchased').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-primary animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-primary border-2 border-slate-50" />
          </div>
          <p className="text-sm font-medium text-muted-foreground animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex-col hidden lg:flex fixed h-full">
        <div className="p-6">
          <div className="flex items-center gap-3 text-white">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg shadow-primary/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Buyer Agent</h1>
              <p className="text-xs text-slate-400">Autonomous Shopping</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <button 
            onClick={() => router.push('/dashboard')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium bg-primary/10 text-primary transition-colors"
          >
            <Home className="h-4 w-4" />
            Dashboard
          </button>
          <button 
            onClick={() => router.push('/dashboard/orders')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Package className="h-4 w-4" />
            Orders
            {orders.length > 0 && (
              <span className="ml-auto text-xs bg-slate-800 px-2 py-0.5 rounded-full">{orders.length}</span>
            )}
          </button>
          <button 
            onClick={() => router.push('/dashboard/settings')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition-colors"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 mb-3">
            <Avatar className="h-8 w-8 border border-slate-700">
              <AvatarFallback className="bg-slate-800 text-xs text-slate-300">
                {user?.email?.charAt(0).toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.email}</p>
              <p className="text-xs text-slate-500">Pro Plan</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold">Buyer Agent</span>
        </div>
        <Button variant="ghost" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
        </Button>
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0">
        {/* Top Bar */}
        <header className="bg-white border-b px-8 py-5 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Manage your autonomous shopping orders</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full border text-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-slate-600 font-medium">System Online</span>
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-slate-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                    <p className="text-3xl font-bold mt-1">{orders.length}</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Package className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-slate-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active</p>
                    <p className="text-3xl font-bold mt-1">{activeOrders}</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-gradient-to-br from-white to-slate-50/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Completed</p>
                    <p className="text-3xl font-bold mt-1">{completedOrders}</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-emerald-50 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Main Column */}
            <div className="xl:col-span-2 space-y-6">
              {/* New Order Card */}
              <Card className="border shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">New Autonomous Order</CardTitle>
                      <CardDescription>Let AI find and purchase the best deals for you</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleCreateOrder} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2.5">
                        <Label className="text-sm font-semibold text-slate-700">Product Name</Label>
                        <div className="relative">
                          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="e.g., Sony WH-1000XM5"
                            value={newProduct}
                            onChange={(e) => setNewProduct(e.target.value)}
                            className="pl-9 h-11 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2.5">
                        <Label className="text-sm font-semibold text-slate-700">Max Price ($)</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-sm text-muted-foreground font-medium">$</span>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="299.99"
                            value={newMaxPrice}
                            onChange={(e) => setNewMaxPrice(e.target.value)}
                            className="pl-8 h-11 bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-2.5">
                        <Label className="text-sm font-semibold text-slate-700">Shipping Address</Label>
                        <Select value={selectedAddress} onValueChange={setSelectedAddress}>
                          <SelectTrigger className="h-11 bg-slate-50 border-slate-200">
                            <SelectValue placeholder="Select saved address" />
                          </SelectTrigger>
                          <SelectContent>
                            {addresses.length === 0 ? (
                              <SelectItem value="none" disabled>No addresses saved</SelectItem>
                            ) : (
                              addresses.map((addr) => (
                                <SelectItem key={addr.id} value={addr.id}>
                                  <span className="flex items-center gap-2">
                                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                    {addr.name} — {addr.city}
                                  </span>
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2.5">
                        <Label className="text-sm font-semibold text-slate-700">Payment Method</Label>
                        <Select value={selectedPayment} onValueChange={setSelectedPayment}>
                          <SelectTrigger className="h-11 bg-slate-50 border-slate-200">
                            <SelectValue placeholder="Select payment method" />
                          </SelectTrigger>
                          <SelectContent>
                            {payments.length === 0 ? (
                              <SelectItem value="none" disabled>No payment methods saved</SelectItem>
                            ) : (
                              payments.map((pm) => (
                                <SelectItem key={pm.id} value={pm.id}>
                                  <span className="flex items-center gap-2">
                                    <CreditCard className="h-3.5 w-3.5 text-muted-foreground" />
                                    {pm.label} •••• {pm.last4}
                                  </span>
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full h-11 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
                      disabled={creating || !newProduct || !newMaxPrice}
                    >
                      {creating ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Searching products...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4" />
                          Start Autonomous Purchase
                        </span>
                      )}
                    </Button>
                  </form>

                  {/* Product Results */}
                  {showProducts && (
                    <div className="mt-6 space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                          <Search className="h-4 w-4 text-primary" />
                          Found {productResults.length} Products
                        </h3>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 text-muted-foreground"
                          onClick={() => { setShowProducts(false); setProductResults([]); }}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Clear
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {productResults.map((product, idx) => (
                          <div 
                            key={idx} 
                            className="group flex items-center gap-4 p-3 rounded-xl border border-slate-200 bg-white hover:border-primary/30 hover:shadow-md transition-all cursor-pointer"
                            onClick={() => handleSelectProduct(product)}
                          >
                            <div className="relative h-16 w-16 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                              <img 
                                src={product.image} 
                                alt={product.name} 
                                className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-slate-900 truncate">{product.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <Badge variant="secondary" className="text-xs font-normal">
                                  {product.source}
                                </Badge>
                                <span className="text-sm font-bold text-primary">${product.price}</span>
                              </div>
                            </div>
                            <Button size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                              <ExternalLink className="h-3.5 w-3.5 mr-1" />
                              View
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Orders */}
              <Card className="border shadow-sm">
                <CardHeader className="px-6 py-5 border-b bg-slate-50/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center">
                        <Package className="h-4 w-4 text-slate-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Recent Orders</CardTitle>
                        <CardDescription>Track your autonomous purchases</CardDescription>
                      </div>
                    </div>
                    {orders.length > 0 && (
                      <Button variant="outline" size="sm" onClick={() => router.push('/dashboard/orders')}>
                        View All
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {orders.length === 0 ? (
                    <div className="text-center py-12 px-6">
                      <div className="h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4">
                        <Package className="h-8 w-8 text-slate-300" />
                      </div>
                      <h3 className="font-semibold text-slate-900 mb-1">No orders yet</h3>
                      <p className="text-sm text-muted-foreground mb-4">Create your first autonomous order above</p>
                      <Button variant="outline" size="sm" onClick={() => document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' })}>
                        <Plus className="h-4 w-4 mr-1" />
                        Create Order
                      </Button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {orders.slice(0, 5).map((order) => {
                        const status = statusConfig[order.status] || statusConfig.pending;
                        return (
                          <div
                            key={order.id}
                            className="group flex items-center gap-4 p-4 hover:bg-slate-50/80 cursor-pointer transition-colors"
                            onClick={() => router.push(`/dashboard/orders/${order.id}`)}
                          >
                            <div className={`h-10 w-10 rounded-lg ${status.bg} ${status.border} border flex items-center justify-center flex-shrink-0`}>
                              <ShoppingBag className={`h-5 w-5 ${status.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-slate-900 truncate">{order.product_name}</p>
                              </div>
                              <div className="flex items-center gap-3 mt-0.5 text-sm text-muted-foreground">
                                <span>Max ${order.max_price}</span>
                                <span className="h-1 w-1 rounded-full bg-slate-300" />
                                <span>{order.created_at ? new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color} ${status.border} border`}>
                                {status.icon}
                                {status.label}
                              </div>
                              <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar Column */}
            <div className="space-y-6">
              {/* Shipping Addresses */}
              <Card className="border shadow-sm">
                <CardHeader className="px-5 py-4 border-b bg-slate-50/30">
                  <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-md bg-blue-50 flex items-center justify-center">
                      <Truck className="h-3.5 w-3.5 text-blue-600" />
                    </div>
                    <CardTitle className="text-base">Shipping Addresses</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-4 space-y-2">
                  {addresses.length === 0 ? (
                    <div className="text-center py-6">
                      <MapPin className="h-8 w-8 text-slate-200 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground mb-3">No addresses added yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {addresses.slice(0, 3).map((addr) => (
                        <div key={addr.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 hover:border-slate-200 transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-full bg-white border flex items-center justify-center flex-shrink-0">
                                <span className="text-xs font-bold text-slate-600">{addr.name.charAt(0)}</span>
                              </div>
                              <p className="font-semibold text-sm text-slate-900">{addr.name}</p>
                            </div>
                            {addr.is_default && (
                              <Badge variant="secondary" className="text-[10px]">Default</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1.5 ml-8">{addr.line1}</p>
                          <p className="text-xs text-muted-foreground ml-8">{addr.city}, {addr.region} {addr.postal}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full mt-2 h-9 text-xs font-medium"
                    onClick={() => router.push("/dashboard/settings?tab=address")}
                  >
                    <Plus className="h-3.5 w-3.5 mr-1.5" />
                    Add Address
                  </Button>
                </CardContent>
              </Card>

              {/* Payment Methods */}
              <Card className="border shadow-sm">
                <CardHeader className="px-5 py-4 border-b bg-slate-50/30">
                  <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-md bg-emerald-50 flex items-center justify-center">
                      <CreditCard className="h-3.5 w-3.5 text-emerald-600" />
                    </div>
                    <CardTitle className="text-base">Payment Methods</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-4 space-y-2">
                  {payments.length === 0 ? (
                    <div className="text-center py-6">
                      <CreditCard className="h-8 w-8 text-slate-200 mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground mb-3">No payment methods added</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {payments.slice(0, 3).map((pm) => (
                        <div key={pm.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 bg-slate-50/50">
                          <div className="h-8 w-12 rounded bg-white border flex items-center justify-center">
                            <CreditCard className="h-4 w-4 text-slate-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-slate-900">{pm.label}</p>
                            <p className="text-xs text-muted-foreground">•••• {pm.last4}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full mt-2 h-9 text-xs font-medium"
                    onClick={() => router.push("/dashboard/settings?tab=payment")}
                  >
                    <Plus className="h-3.5 w-3.5 mr-1.5" />
                    Add Payment Method
                  </Button>
                </CardContent>
              </Card>

              {/* Quick Tips */}
              <Card className="border-0 shadow-sm bg-gradient-to-br from-slate-900 to-slate-800 text-white">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-yellow-400" />
                    <h3 className="font-semibold text-sm">Pro Tip</h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Set up your shipping address and payment method to enable fully autonomous purchasing. The AI will handle everything from search to checkout.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}