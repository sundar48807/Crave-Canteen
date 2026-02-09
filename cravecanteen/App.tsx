
import React, { useState, useEffect, useMemo } from 'react';
import { User, UserRole, FoodItem, Order, OrderStatus } from './types';
import { api } from './api';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import FoodCard from './components/FoodCard';
import StaffPortal from './components/StaffPortal';
import ChatWidget from './components/ChatWidget';
import { generateSpendingStatementEmail } from './services/gemini';
import { 
  ShoppingCart, Search, ChevronRight, Zap, QrCode, ShieldCheck, 
  X, Activity, Sparkles, Loader2, Banknote, Mail, MessageSquare,
  Timer, Smartphone, Ticket as TicketIcon, ShieldAlert, LogOut, Trash2, Minus, Plus, CreditCard as CardIcon, AlertTriangle, Gift, Info, Check, Wallet, Building2, Lock, RefreshCcw, Barcode, Clock, RotateCcw, CheckCircle2, TrendingUp, Calendar, ArrowUpRight, MailCheck, History, Landmark, Coins
} from 'lucide-react';

const CATEGORIES = [
  "ALL", "MORNING TIFFIN", "MAIN COURSE", "SNACKS", "BEVERAGES", 
  "DESSERTS", "HEALTHY", "CONTINENTAL", "GLOBAL FUSION", "ARTISAN BREADS"
];

const CATEGORY_SLOTS: Record<string, { start: number, end: number }> = {
  "MORNING TIFFIN": { start: 6, end: 11 },
  "MAIN COURSE": { start: 12, end: 23 },
  "SNACKS": { start: 16, end: 19 },
  "ARTISAN BREADS": { start: 6, end: 19 },
  "ALL": { start: 0, end: 24 },
  "BEVERAGES": { start: 0, end: 24 },
  "DESSERTS": { start: 0, end: 24 },
  "HEALTHY": { start: 0, end: 24 },
  "CONTINENTAL": { start: 11, end: 22 },
  "GLOBAL FUSION": { start: 12, end: 23 },
};

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [menuItems, setMenuItems] = useState<FoodItem[]>([]);
  const [cart, setCart] = useState<{ food: FoodItem; quantity: number }[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'home' | 'orders' | 'profile'>('home');
  const [hubStep, setHubStep] = useState<'time-entry' | 'menu'>('time-entry');
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [orderFilter, setOrderFilter] = useState<'active' | 'past'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod'] | null>(null);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isCheckoutProcessing, setIsCheckoutProcessing] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState<Order | null>(null);
  const [viewingToken, setViewingToken] = useState<Order | null>(null);
  const [smsToast, setSmsToast] = useState<{message: string, target: string} | null>(null);
  const [emailProcessing, setEmailProcessing] = useState(false);
  const [timeError, setTimeError] = useState<string | null>(null);

  const [voidingOrder, setVoidingOrder] = useState<Order | null>(null);
  const [voidReason, setVoidReason] = useState<string>('');
  const [isVoidProcessing, setIsVoidProcessing] = useState(false);

  const [redeemPoints, setRedeemPoints] = useState(false);
  const pointsDiscountValue = 9; 

  useEffect(() => {
    const initApp = async () => {
      setIsLoading(true);
      const savedUser = localStorage.getItem('qc_current_user');
      if (savedUser) {
        try { setCurrentUser(JSON.parse(savedUser)); } catch (e) {}
      }
      const [menu, history] = await Promise.all([
        api.getMenu(),
        api.getOrders()
      ]);
      setMenuItems(menu);
      setOrders(history);
      
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      setSelectedTime(`${hours}:${minutes}`);
      
      setIsLoading(false);
    };
    initApp();
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('qc_current_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCart([]);
    setHubStep('time-entry');
    setActiveTab('home');
    localStorage.removeItem('qc_current_user');
  };

  const userStats = useMemo(() => {
    if (!currentUser) return { monthly: 0, yearly: 0, topItems: [] as string[] };
    const userOrders = orders.filter(o => o.userId === currentUser.id && o.status !== OrderStatus.CANCELLED);
    const now = Date.now();
    const thirtyDaysAgo = now - (30 * 24 * 60 * 60 * 1000);
    const oneYearAgo = now - (365 * 24 * 60 * 60 * 1000);
    const monthly = userOrders.filter(o => o.createdAt > thirtyDaysAgo).reduce((acc, curr) => acc + curr.totalAmount, 0);
    const yearly = userOrders.filter(o => o.createdAt > oneYearAgo).reduce((acc, curr) => acc + curr.totalAmount, 0);
    const itemCounts: Record<string, number> = {};
    userOrders.forEach(o => o.items.forEach(i => { itemCounts[i.name] = (itemCounts[i.name] || 0) + i.quantity; }));
    const topItems = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name]) => name);
    return { monthly, yearly, topItems };
  }, [orders, currentUser]);

  const handleSendStatement = async () => {
    if (!currentUser) return;
    setEmailProcessing(true);
    try {
      await generateSpendingStatementEmail(currentUser.name, {
        daily: orders.filter(o => o.userId === currentUser.id && o.createdAt > (Date.now() - 86400000)).reduce((a,c) => a+c.totalAmount, 0),
        weekly: orders.filter(o => o.userId === currentUser.id && o.createdAt > (Date.now() - 604800000)).reduce((a,c) => a+c.totalAmount, 0),
        monthly: userStats.monthly,
        topItems: userStats.topItems
      });
      setSmsToast({ message: "Statement generated and sent to your registered email address.", target: currentUser.email });
      setTimeout(() => setSmsToast(null), 5000);
    } catch (err) {
      console.error("Email Error:", err);
    } finally {
      setEmailProcessing(false);
    }
  };

  const checkCategoryTime = (category: string) => {
    const enteredHour = parseInt(selectedTime.split(':')[0]);
    const slot = CATEGORY_SLOTS[category];
    if (!slot) return true; 
    
    if (enteredHour >= slot.end) {
      setTimeError(`The time for ${category} is already passed in today's slot.`);
      setTimeout(() => setTimeError(null), 3000);
      return false;
    }
    return true;
  };

  const handleCategoryClick = (category: string) => {
    if (checkCategoryTime(category)) {
      setSelectedCategory(category);
      setHubStep('menu');
    }
  };

  const isItemTimeValid = (item: FoodItem) => {
    const enteredHour = parseInt(selectedTime.split(':')[0]);
    if (item.startHour === 0 && item.endHour === 24) return true;
    return enteredHour < item.endHour;
  };

  const addToCart = (food: FoodItem) => {
    if (!food.isAvailable) return;
    if (!isItemTimeValid(food)) {
      setTimeError(`The time for ${food.name} is already passed in today's slot.`);
      setTimeout(() => setTimeError(null), 3000);
      return;
    }
    setCart(prev => {
      const existing = prev.find(item => item.food.id === food.id);
      if (existing) { return prev.map(item => item.food.id === food.id ? { ...item, quantity: item.quantity + 1 } : item); }
      return [...prev, { food, quantity: 1 }];
    });
  };

  const updateCartQuantity = (foodId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.food.id === foodId) {
          const newQty = Math.max(0, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    await api.updateOrderStatus(orderId, status);
    const updatedOrders = await api.getOrders();
    setOrders(updatedOrders);
  };

  const updateMenu = async (newMenu: FoodItem[]) => {
    await api.updateMenu(newMenu);
    setMenuItems(newMenu);
  };

  const cartTotal = useMemo(() => cart.reduce((total, item) => total + (item.food.price * item.quantity), 0), [cart]);
  const finalTotal = useMemo(() => redeemPoints ? Math.max(0, cartTotal - pointsDiscountValue) : cartTotal, [cartTotal, redeemPoints]);
  
  const triggerSMS = (orderId: string, type: 'CONFIRM' | 'VOID' = 'CONFIRM') => {
    const targetPhone = currentUser?.phoneNumber || 'Registered Mobile';
    const message = type === 'CONFIRM' 
      ? `Order #${orderId} confirmed! Show your token at the desk.` 
      : `Order #${orderId} voided. Refund of the full amount has been initiated to your source account.`;
    setSmsToast({ message, target: targetPhone });
    setTimeout(() => setSmsToast(null), 6000);
  };

  const handlePaymentSubmit = async () => {
    if (!currentUser || !paymentMethod || !acceptTerms) return;
    setIsCheckoutProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    const nextOrderNum = await api.getNextOrderId();
    const newOrder: Order = {
      id: `ORD-${nextOrderNum}`,
      userId: currentUser.id,
      userName: currentUser.name,
      items: cart.map(item => ({ foodId: item.food.id, quantity: item.quantity, name: item.food.name, price: item.food.price })),
      totalAmount: finalTotal,
      discountApplied: redeemPoints ? pointsDiscountValue : 0,
      status: OrderStatus.PEND_BOOKED,
      createdAt: Date.now(),
      estimatedFinishTime: Date.now() + (Math.max(...cart.map(i => i.food.estimatedTime || 15)) * 60000),
      paymentMethod: paymentMethod,
      refundStatus: 'NONE'
    };
    const createdOrder = await api.createOrder(newOrder);
    setOrders(prev => [createdOrder, ...prev]);
    setCart([]);
    setIsCartOpen(false);
    setShowPaymentGateway(false);
    setIsCheckoutProcessing(false);
    setShowSuccessPopup(createdOrder);
    setAcceptTerms(false);
    setPaymentMethod(null);
    setRedeemPoints(false);
    setActiveTab('orders');
    setOrderFilter('active');
    triggerSMS(createdOrder.id.split('-')[1]);
  };

  const handleVoidOrder = async () => {
    if (!voidingOrder || !voidReason) return;
    setIsVoidProcessing(true);
    try {
      await api.updateOrderStatus(voidingOrder.id, OrderStatus.CANCELLED, {
        cancellationReason: voidReason,
        refundStatus: 'PROCESSED'
      });
      setOrders(prev => prev.map(o => o.id === voidingOrder.id ? { ...o, status: OrderStatus.CANCELLED, cancellationReason: voidReason, refundStatus: 'PROCESSED' } : o));
      triggerSMS(voidingOrder.id.split('-')[1], 'VOID');
      setVoidingOrder(null);
      setVoidReason('');
      setOrderFilter('past'); 
    } catch (err) { console.error("Void Error:", err); } finally { setIsVoidProcessing(false); }
  };

  const renderBarcodeLines = (seed: string, count: number = 40, color: string = 'bg-white') => {
    const bars = [];
    const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    for (let i = 0; i < count; i++) {
      const width = ((hash + i) % 3) + 1;
      bars.push(<div key={i} className={color} style={{ width: `${width}px`, height: '100%' }}></div>);
    }
    return <div className="flex items-center space-x-0.5 h-full justify-center">{bars}</div>;
  };

  const activeSlips = useMemo(() => orders.filter(o => o.userId === currentUser?.id && o.status !== OrderStatus.COMPLETED && o.status !== OrderStatus.CANCELLED), [orders, currentUser]);
  const pastSlips = useMemo(() => orders.filter(o => o.userId === currentUser?.id && (o.status === OrderStatus.COMPLETED || o.status === OrderStatus.CANCELLED)), [orders, currentUser]);

  const filteredMenuItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "ALL" || item.category.toUpperCase() === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [menuItems, searchQuery, selectedCategory]);

  if (isLoading) return <div className="min-h-screen w-full bg-slate-900 flex flex-col items-center justify-center"><Loader2 className="w-12 h-12 text-purple-500 animate-spin" /></div>;
  if (!currentUser) return <AuthScreen onLogin={handleLogin} />;

  if (currentUser.role === UserRole.STAFF) {
    return (
      <StaffPortal orders={orders} onUpdateStatus={updateOrderStatus} menuItems={menuItems} onUpdateMenu={updateMenu} onLogout={handleLogout} />
    );
  }

  return (
    <div className="min-h-screen w-full bg-gray-50 flex flex-col md:flex-row font-sans relative overflow-x-hidden">
      <Sidebar activeTab={activeTab} onTabChange={(t) => { setActiveTab(t); if(t === 'home') setHubStep('time-entry'); }} onLogout={handleLogout} />
      
      {timeError && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[1000] bg-rose-600 text-white px-8 py-4 rounded-3xl shadow-2xl flex items-center space-x-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <AlertTriangle className="w-5 h-5" />
          <span className="text-xs font-black uppercase tracking-widest">{timeError}</span>
        </div>
      )}

      {smsToast && (
        <div className="fixed top-6 right-6 z-[999] bg-white border-2 border-slate-900 p-6 rounded-[2rem] shadow-[0_30px_60px_rgba(0,0,0,0.15)] animate-in slide-in-from-top-10 flex items-start space-x-4 max-w-sm text-left">
           <div className="bg-blue-500 p-3 rounded-2xl shrink-0 shadow-lg shadow-blue-100">
             {smsToast.target.includes('@') ? <MailCheck className="w-6 h-6 text-white" /> : <MessageSquare className="w-6 h-6 text-white" />}
           </div>
           <div className="text-left">
              <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1 flex items-center">
                {smsToast.target.includes('@') ? <Mail className="w-3 h-3 mr-1" /> : <Smartphone className="w-3 h-3 mr-1" />} 
                SENT TO: {smsToast.target}
              </p>
              <p className="text-sm font-bold text-slate-900 leading-snug italic">"{smsToast.message}"</p>
           </div>
        </div>
      )}

      <main className="flex-1 h-screen flex flex-col overflow-hidden bg-[#f4f7fe]">
        <header className="bg-white/80 backdrop-blur-md border-b px-6 py-4 flex items-center justify-between z-20 shrink-0">
          <div className="relative flex-1 max-md:hidden max-w-md text-left">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Explore canteen items..." 
              className="w-full pl-10 pr-4 py-3 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50 text-xs font-bold" 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
            />
          </div>
          <div className="flex items-center space-x-4 ml-auto">
            <button 
              onClick={() => setIsCartOpen(true)} 
              className="relative p-3 rounded-2xl hover:bg-purple-50 transition-all bg-white border border-gray-100 shadow-sm group"
            >
              <ShoppingCart className="w-6 h-6 text-purple-600 group-hover:scale-110 transition-transform" />
              {cart.length > 0 && <span className="absolute -top-1 -right-1 bg-[#f43f5e] text-white text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full border-2 border-white">{cart.length}</span>}
            </button>
            <div className="w-10 h-10 rounded-2xl bg-[#9333ea] flex items-center justify-center text-white font-black text-xs">
              {currentUser.name.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-container">
          <div className="max-w-5xl mx-auto pb-32">
            {activeTab === 'home' && (
              <div className="space-y-12 animate-in fade-in duration-500 text-left">
                {/* Hub Banner */}
                <div className="relative w-full bg-[#0f172a] rounded-[3.5rem] p-12 md:p-20 overflow-hidden shadow-2xl group text-left">
                   <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                   <div className="relative z-10 space-y-6 max-w-xl">
                      <h2 className="text-5xl md:text-7xl font-black italic tracking-tighter text-white">CraveCanteen<br/><span className="text-purple-500">Hub.</span></h2>
                      <p className="text-sm md:text-lg font-bold text-slate-400 italic">Smart campus dining. Digital vouchers and real-time tracking.</p>
                      
                      <div className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] mt-10 backdrop-blur-md">
                         <div className="flex items-center space-x-4 mb-4">
                            <Clock className="w-5 h-5 text-purple-500" />
                            <h4 className="text-[10px] font-black uppercase text-slate-300 tracking-[0.3em]">Verify Order Time Slot</h4>
                         </div>
                         <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                            <div className="relative flex-1 w-full">
                               <input 
                                 type="time" 
                                 value={selectedTime}
                                 onChange={(e) => setSelectedTime(e.target.value)}
                                 className="w-full bg-slate-900 border border-slate-800 text-white font-black italic p-5 rounded-2xl focus:outline-none focus:border-purple-500 text-xl appearance-none"
                               />
                            </div>
                            <button 
                              onClick={() => setHubStep('time-entry')}
                              className="w-full sm:w-auto px-10 py-5 bg-purple-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-purple-700 transition-all active:scale-95"
                            >
                              Sync Hub
                            </button>
                         </div>
                         <p className="text-[9px] font-bold text-slate-500 mt-4 italic uppercase">Items from past slots will be restricted automatically.</p>
                      </div>
                   </div>
                   <div className="absolute bottom-10 right-10 opacity-10">
                      <Sparkles className="w-32 h-32 text-purple-500" />
                   </div>
                </div>

                <div className="bg-white p-6 md:p-8 rounded-[3rem] shadow-sm border border-gray-100 overflow-x-auto no-scrollbar">
                   <div className="flex flex-wrap md:flex-nowrap gap-3">
                      {CATEGORIES.map(cat => (
                        <button 
                          key={cat}
                          onClick={() => handleCategoryClick(cat)}
                          className={`px-8 py-4 rounded-2xl text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all shadow-sm ${selectedCategory === cat && hubStep === 'menu' ? 'bg-[#101828] text-white shadow-lg' : 'bg-gray-50 text-slate-400 hover:bg-gray-100'}`}
                        >
                          {cat}
                        </button>
                      ))}
                   </div>
                </div>

                {hubStep === 'menu' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredMenuItems.map(item => (
                      <FoodCard key={item.id} item={item} onAdd={() => addToCart(item)} isTimeAvailable={isItemTimeValid(item)} />
                    ))}
                  </div>
                ) : (
                  <div className="py-24 text-center bg-white rounded-[4rem] border-2 border-dashed border-gray-100 flex flex-col items-center">
                    <div className="bg-slate-50 p-6 rounded-full mb-6"><Clock className="w-12 h-12 text-slate-200" /></div>
                    <p className="text-slate-400 font-black italic uppercase tracking-widest max-w-sm">Enter your current time and select a category above to browse available food.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500 text-left">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-4xl font-black italic tracking-tighter text-slate-900">{orderFilter === 'active' ? 'Active Slips.' : 'Past Slips.'}</h2>
                  <div className="flex p-1 bg-white border border-gray-100 rounded-full shadow-sm">
                    <button onClick={() => setOrderFilter('active')} className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${orderFilter === 'active' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}>Active</button>
                    <button onClick={() => setOrderFilter('past')} className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${orderFilter === 'past' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}>History</button>
                  </div>
                </div>

                {(orderFilter === 'active' ? activeSlips : pastSlips).length === 0 ? (
                  <div className="py-24 text-center bg-white rounded-[3rem] border-2 border-dashed border-gray-100 flex flex-col items-center">
                    {orderFilter === 'active' ? <TicketIcon className="w-16 h-16 text-gray-200 mx-auto mb-6" /> : <History className="w-16 h-16 text-gray-200 mx-auto mb-6" />}
                    <p className="text-slate-400 font-black italic uppercase tracking-widest">No {orderFilter} slips found</p>
                  </div>
                ) : (
                  (orderFilter === 'active' ? activeSlips : pastSlips).map(order => (
                    <div key={order.id} className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.05)] rounded-[3rem] overflow-hidden border border-gray-100 flex flex-col mb-10 group transition-all hover:shadow-xl">
                      {/* Dark Header - Screenshot 2 */}
                      <div className="bg-[#0f172a] p-8 text-white flex justify-between items-start relative overflow-hidden text-left">
                        <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gradient-to-r from-orange-400 via-purple-500 to-blue-500 opacity-80"></div>
                        <div className="relative z-10">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">IDENTIFIER</p>
                          <h4 className="text-3xl font-black italic tracking-tighter">SLIP #{order.id.split('-')[1]}</h4>
                        </div>
                        <div className="relative z-10 bg-white/5 border border-white/10 px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest text-slate-300">
                          {order.status.toUpperCase()}
                        </div>
                      </div>

                      <div className="p-8 space-y-8">
                        {/* Tray Items - Screenshot 2 */}
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center">
                            <Zap className="w-3 h-3 mr-2 text-orange-400" /> TRAY ITEMS
                          </p>
                          <div className="space-y-3">
                            {order.items.map((it, idx) => (
                              <div key={idx} className="flex justify-between items-center text-sm font-bold text-slate-700 italic">
                                <span>{it.quantity}x {it.name}</span>
                                <span className="text-slate-300">₹{it.price.toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Scan To Estimate - Screenshot 2 */}
                        <div className="bg-[#f9faff] rounded-[2.5rem] p-12 flex flex-col items-center justify-center border border-slate-100 relative overflow-hidden group/scan">
                          <div className="bg-white w-14 h-14 rounded-full border border-slate-100 flex items-center justify-center mb-4 shadow-sm">
                            <Clock className="w-6 h-6 text-slate-400" />
                          </div>
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em] mb-2">SCAN TO ESTIMATE</p>
                          <div className="text-slate-200 text-6xl font-black tracking-tighter flex items-center italic transition-colors group-hover/scan:text-slate-300">
                            00:00<span className="ml-2">−</span>
                          </div>
                          <div className="mt-6 flex items-center space-x-2">
                             <div className="w-2.5 h-2.5 rounded-full border border-orange-400 flex items-center justify-center"><div className="w-1 h-1 bg-orange-400 rounded-full"></div></div>
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Bill barcode scan required</p>
                          </div>
                        </div>

                        {/* Barcode Voucher - Screenshot 2 */}
                        <div className="bg-[#0f172a] p-10 rounded-[2.5rem] flex flex-col items-center transition-all hover:bg-black group/barcode">
                           <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.5em] mb-6">OPEN BILL BARCODE VOUCHER</p>
                           <div className="w-full h-16 bg-white/5 rounded-xl flex items-center justify-center mb-6 overflow-hidden">
                              {renderBarcodeLines(order.id, 50, 'bg-white/80')}
                           </div>
                           <div className="bg-white/5 border border-white/10 px-6 py-2.5 rounded-2xl flex items-center space-x-3">
                              <QrCode className="w-4 h-4 text-purple-400" />
                              <span className="text-white text-xl font-black tracking-[0.25em] italic">TOKEN #{order.id.split('-')[1]}</span>
                           </div>
                        </div>

                        {/* Void Button - Screenshot 2 Style */}
                        {order.status !== OrderStatus.CANCELLED && order.status !== OrderStatus.COMPLETED && (
                          <div className="space-y-3">
                            <button 
                              onClick={() => setVoidingOrder(order)}
                              className="w-full py-5 bg-rose-50 text-rose-500 rounded-3xl text-[9px] font-black uppercase tracking-[0.3em] flex items-center justify-center hover:bg-rose-100 transition-all border border-rose-100 shadow-sm"
                            >
                              <ShieldAlert className="w-4 h-4 mr-3" /> VOID SLIP & REFUND
                            </button>
                            <p className="text-center text-[8px] font-bold text-slate-300 uppercase tracking-widest">↺ Refund credited in 3 working days</p>
                          </div>
                        )}

                        {/* Bottom Total - Screenshot 2 Style */}
                        <div className="pt-8 border-t border-gray-100 flex justify-between items-end">
                          <div>
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">TOTAL SLIP VALUE</p>
                            <p className="text-4xl font-black text-slate-900 italic tracking-tighter">₹{order.totalAmount.toFixed(2)}</p>
                          </div>
                          <div className="text-right">
                             <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest mb-1">SECURE PAY</p>
                             <div className="flex items-center space-x-2 justify-end">
                                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">{order.paymentMethod || 'PAYTM'}</span>
                             </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="max-w-2xl mx-auto space-y-12 py-12 animate-in fade-in duration-500">
                <div className="bg-white rounded-[4rem] p-12 border border-gray-100 shadow-2xl flex flex-col items-center text-center">
                  <img src={`https://ui-avatars.com/api/?name=${currentUser.name}&size=256&background=9333ea&color=fff`} className="w-40 h-40 rounded-[3rem] border-8 border-purple-50 shadow-xl mb-8" alt="profile" />
                  <h2 className="text-4xl font-black text-slate-900 italic tracking-tighter mb-2">{currentUser.name}</h2>
                  <p className="text-slate-400 font-bold mb-10 italic text-lg">{currentUser.phoneNumber || currentUser.email}</p>
                  <button onClick={handleLogout} className="flex items-center justify-center space-x-3 bg-rose-50 text-rose-600 px-10 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest border border-rose-100 hover:bg-rose-100 transition-all shadow-sm"><LogOut className="w-5 h-5" /><span>Logout Account</span></button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                  <div className="bg-white p-10 rounded-[3.5rem] border border-gray-100 shadow-xl"><h4 className="text-5xl font-black text-slate-900 italic tracking-tighter mb-2">₹{userStats.monthly.toFixed(0)}</h4><span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Monthly Burn</span></div>
                  <div className="bg-[#0f172a] p-10 rounded-[3.5rem] shadow-xl"><h4 className="text-5xl font-black text-white italic tracking-tighter mb-2">₹{userStats.yearly.toFixed(0)}</h4><span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Yearly History</span></div>
                </div>
                <button onClick={handleSendStatement} disabled={emailProcessing} className="w-full bg-white p-10 rounded-[4rem] border border-gray-100 shadow-2xl flex items-center justify-between text-left group">
                  <div><h5 className="text-xl font-black italic tracking-tighter text-slate-900">AI Statement.</h5><p className="text-[10px] font-bold text-slate-400 italic max-w-sm">Intelligent spending breakdown sent to your email.</p></div>
                  <div className="bg-slate-900 text-white p-6 rounded-[2rem] group-hover:bg-black transition-all">{emailProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : <Mail className="w-6 h-6" />}</div>
                </button>
              </div>
            )}
          </div>
        </div>
        {currentUser && currentUser.role === UserRole.STUDENT && <ChatWidget menu={menuItems} userName={currentUser.name} orders={orders} />}
      </main>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[500] flex items-center justify-end">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
          <div className="relative w-full max-w-lg h-full bg-white shadow-3xl flex flex-col animate-in slide-in-from-right duration-500">
            <div className="p-8 border-b flex items-center justify-between shrink-0 text-left">
              <div className="flex items-center space-x-3"><div className="bg-purple-600 p-2.5 rounded-2xl text-white"><ShoppingCart className="w-6 h-6" /></div><h3 className="text-2xl font-black text-slate-900 italic tracking-tighter">My Tray.</h3></div>
              <button onClick={() => setIsCartOpen(false)} className="bg-slate-100 p-3 rounded-full text-slate-400 hover:text-slate-900 transition-all"><X className="w-6 h-6" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-8 space-y-6 scroll-container bg-white">
              {cart.length === 0 ? (<div className="h-full flex flex-col items-center justify-center text-center"><ShoppingCart className="w-16 h-16 text-slate-100 mb-6" /><p className="text-slate-300 font-black italic uppercase tracking-widest">Tray is empty</p></div>) : 
                cart.map(item => (<div key={item.food.id} className="flex items-center space-x-5 bg-slate-50 p-5 rounded-3xl border border-slate-100 text-left"><img src={item.food.image} className="w-16 h-16 rounded-2xl object-cover shadow-md" alt={item.food.name} /><div className="flex-1 min-w-0"><h4 className="font-black text-slate-900 truncate italic text-md">{item.food.name}</h4><p className="text-sm font-black text-purple-600">₹{item.food.price}</p></div><div className="flex items-center bg-white rounded-full p-1 border border-slate-200"><button onClick={() => updateCartQuantity(item.food.id, -1)} className="p-1.5 hover:bg-rose-50 rounded-full transition-all text-slate-300 hover:text-rose-500"><Minus className="w-4 h-4" /></button><span className="font-black text-slate-900 px-3 min-w-[2rem] text-center italic">{item.quantity}</span><button onClick={() => updateCartQuantity(item.food.id, 1)} className="p-1.5 hover:bg-emerald-50 rounded-full transition-all text-slate-300 hover:text-emerald-500"><Plus className="w-4 h-4" /></button></div></div>))
              }
            </div>
            {cart.length > 0 && (<div className="p-8 border-t bg-slate-50 space-y-6 shrink-0 text-left"><div className="flex justify-between items-center"><span className="text-slate-400 font-black uppercase text-[10px] tracking-widest">Total Bill</span><span className="text-3xl font-black text-slate-900 italic tracking-tighter">₹{cartTotal}.00</span></div><button onClick={() => { setIsCartOpen(false); setShowPaymentGateway(true); }} className="w-full py-6 rounded-[2rem] bg-slate-900 text-white font-black text-lg shadow-xl flex items-center justify-center hover:bg-black transition-all active:scale-95">SECURE CHECKOUT <ChevronRight className="w-6 h-6 ml-2" /></button></div>)}
          </div>
        </div>
      )}

      {/* Payment Gateway Modal - Screenshot 1 Redesign */}
      {showPaymentGateway && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl" onClick={() => !isCheckoutProcessing && setShowPaymentGateway(false)}></div>
          <div className="relative w-full max-w-xl bg-white rounded-[3rem] shadow-3xl overflow-hidden animate-in zoom-in-95 duration-400 text-left flex flex-col max-h-[95vh]">
            <div className="p-8 border-b flex items-center space-x-3 shrink-0">
               <div className="bg-slate-100 p-2.5 rounded-xl"><ShoppingCart className="w-5 h-5 text-slate-900" /></div>
               <h3 className="text-xl font-black italic tracking-tight text-slate-900">Order Summary.</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-8 scroll-container">
              {/* Items List - Screenshot 1 */}
              <div className="space-y-4">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs font-bold text-slate-700 italic">
                    <span>{item.quantity}x {item.food.name}</span>
                    <span className="text-slate-900 font-black">₹{item.food.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Coupon Section - Screenshot 1 */}
              <div className="bg-[#fefaf6] rounded-[1.5rem] p-4 border border-orange-50 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                   <div className="text-orange-400"><History className="w-4 h-4" /></div>
                   <input 
                    type="text" 
                    placeholder="COUPON (E.G. CRAVE50)" 
                    className="bg-transparent text-[9px] font-black uppercase tracking-widest placeholder:text-slate-300 focus:outline-none w-32"
                   />
                </div>
                <button className="bg-slate-900 text-white px-5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest">Apply</button>
              </div>

              {/* Reward Points - Screenshot 1 */}
              <div className="bg-[#fffcf4] rounded-[1.5rem] p-4 border border-yellow-50 flex items-center justify-between">
                 <div className="flex items-center space-x-3">
                    <div className="text-yellow-500"><Sparkles className="w-4 h-4" /></div>
                    <div>
                       <h4 className="text-[9px] font-black text-yellow-800 uppercase tracking-widest">LOYALTY POINTS</h4>
                       <p className="text-[10px] font-bold text-slate-400 italic">Use 18 points (save ₹{pointsDiscountValue})</p>
                    </div>
                 </div>
                 <button 
                  onClick={() => setRedeemPoints(!redeemPoints)}
                  className={`w-6 h-6 rounded-full border-2 transition-all flex items-center justify-center ${redeemPoints ? 'bg-emerald-500 border-emerald-500' : 'border-slate-200'}`}
                 >
                    {redeemPoints && <Check className="w-3.5 h-3.5 text-white" />}
                 </button>
              </div>

              {/* Totals - Screenshot 1 */}
              <div className="pt-2 space-y-3">
                 <div className="flex justify-between text-[9px] font-black text-slate-300 uppercase tracking-widest">
                    <span>SUBTOTAL</span>
                    <span>₹{cartTotal}</span>
                 </div>
                 <div className="flex justify-between items-end">
                    <span className="text-xl font-black text-slate-900 italic tracking-tighter">Grand Total</span>
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">₹{finalTotal}</span>
                 </div>
              </div>

              {/* Payment Method Groups - Screenshot 1 */}
              <div className="space-y-8 pt-4">
                 <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                       <ShieldCheck className="w-4 h-4 text-emerald-500" />
                       <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Secure Checkout.</h4>
                    </div>
                    <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[7px] font-black uppercase tracking-widest border border-emerald-100 flex items-center">
                       <Lock className="w-2.5 h-2.5 mr-1" /> SSL ENCRYPTED
                    </span>
                 </div>

                 {/* UPI & Apps */}
                 <div className="space-y-4">
                    <p className="text-[7px] font-black text-slate-300 uppercase tracking-[0.3em]">UPI & APPS</p>
                    <div className="grid grid-cols-2 gap-4">
                       {[
                         { id: 'GPAY' as const, label: 'G-PAY', icon: Smartphone },
                         { id: 'PAYTM' as const, label: 'PAYTM', icon: Smartphone }
                       ].map(opt => (
                         <button key={opt.id} onClick={() => setPaymentMethod(opt.id)} className={`p-4 rounded-xl border transition-all flex items-center space-x-3 text-left ${paymentMethod === opt.id ? 'bg-slate-50 border-slate-900 shadow-md' : 'bg-white border-slate-100'}`}>
                            <opt.icon className={`w-4 h-4 ${paymentMethod === opt.id ? 'text-slate-900' : 'text-slate-300'}`} />
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">{opt.label}</span>
                         </button>
                       ))}
                    </div>
                 </div>

                 {/* Cards & Net Banking */}
                 <div className="space-y-4">
                    <p className="text-[7px] font-black text-slate-300 uppercase tracking-[0.3em]">CARDS & NET BANKING</p>
                    <div className="space-y-3">
                       <button onClick={() => setPaymentMethod('CARD')} className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between ${paymentMethod === 'CARD' ? 'bg-slate-50 border-slate-900' : 'bg-white border-slate-100'}`}>
                          <div className="flex items-center space-x-4">
                             <div className="bg-slate-50 p-2 rounded-lg border border-slate-100"><CardIcon className="w-4 h-4 text-slate-900" /></div>
                             <div className="text-left">
                                <p className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Credit / Debit Card</p>
                                <p className="text-[7px] font-bold text-slate-300 uppercase">VISA, MASTERCARD, RUPAY</p>
                             </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-200" />
                       </button>
                       <button onClick={() => setPaymentMethod('NB')} className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between ${paymentMethod === 'NB' ? 'bg-slate-50 border-slate-900' : 'bg-white border-slate-100'}`}>
                          <div className="flex items-center space-x-4">
                             <div className="bg-[#fff9f0] p-2 rounded-lg border border-orange-50"><Landmark className="w-4 h-4 text-orange-400" /></div>
                             <div className="text-left">
                                <p className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Net Banking</p>
                                <p className="text-[7px] font-bold text-slate-300 uppercase">CHOOSE FROM 50+ BANKS</p>
                             </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-200" />
                       </button>
                    </div>
                 </div>

                 {/* Other Methods */}
                 <div className="space-y-4">
                    <p className="text-[7px] font-black text-slate-300 uppercase tracking-[0.3em]">OTHER METHODS</p>
                    <div className="grid grid-cols-2 gap-4">
                       {[
                         { id: 'PHONEPE' as const, label: 'Wallets', icon: Wallet, color: 'text-rose-400', bg: 'bg-rose-50' },
                         { id: 'CASH' as const, label: 'CASH', icon: Coins, color: 'text-emerald-500', bg: 'bg-emerald-50' }
                       ].map(opt => (
                         <button key={opt.id} onClick={() => setPaymentMethod(opt.id)} className={`p-4 rounded-xl border transition-all flex items-center space-x-3 text-left ${paymentMethod === opt.id ? 'bg-slate-50 border-slate-900 shadow-md' : 'bg-white border-slate-100'}`}>
                            <div className={`${opt.bg} p-1.5 rounded-lg border border-slate-100`}><opt.icon className={`w-3.5 h-3.5 ${opt.color}`} /></div>
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-600">{opt.label}</span>
                         </button>
                       ))}
                    </div>
                 </div>
              </div>
            </div>

            <div className="p-8 border-t border-slate-50 shrink-0 space-y-6 bg-slate-50/30">
               {/* Footer Branding - Screenshot 1 */}
               <div className="flex justify-center items-center space-x-6 grayscale opacity-30 mb-2">
                  <p className="text-[7px] font-black uppercase tracking-widest">VISA</p>
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full"></div>
                  <p className="text-[7px] font-black uppercase tracking-widest">RUPAY</p>
               </div>

               <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setAcceptTerms(!acceptTerms)}>
                  <div className={`shrink-0 w-4 h-4 rounded-md border transition-all flex items-center justify-center ${acceptTerms ? 'bg-slate-900 border-slate-900' : 'border-slate-300'}`}>
                    {acceptTerms && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <p className="text-[8px] font-bold text-slate-400 italic">I acknowledge preparation begins only after desk scan</p>
               </div>

               <button 
                disabled={!paymentMethod || !acceptTerms || isCheckoutProcessing} 
                onClick={handlePaymentSubmit} 
                className={`w-full py-5 rounded-[1.5rem] font-black text-lg transition-all shadow-xl active:scale-95 flex items-center justify-center space-x-4 ${!paymentMethod || !acceptTerms || isCheckoutProcessing ? 'bg-slate-100 text-slate-300 cursor-not-allowed' : 'bg-[#0f172a] text-white hover:bg-black'}`}
               >
                 {isCheckoutProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : <span>Pay ₹{finalTotal}</span>}
               </button>
            </div>
          </div>
        </div>
      )}

      {/* Void Reason Modal - New flow as requested */}
      {voidingOrder && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl" onClick={() => !isVoidProcessing && setVoidingOrder(null)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500 flex flex-col text-left">
            <div className="p-10 bg-rose-50 text-rose-600 text-center border-b border-rose-100">
               <div className="bg-white w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-sm border border-rose-100">
                  <Trash2 className="w-8 h-8 text-rose-500" />
               </div>
               <h3 className="text-3xl font-black italic tracking-tighter">Void this slip?</h3>
               <p className="text-[9px] font-black uppercase tracking-widest text-rose-400 mt-2">Refund initiated to source payment</p>
            </div>
            <div className="p-10 space-y-6">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Select Cancellation Reason</p>
              <div className="space-y-3">
                {["Ordered by mistake", "Wait time too long", "Changed my mind", "Canteen item unavailable"].map(reason => (
                  <button 
                    key={reason} 
                    onClick={() => setVoidReason(reason)}
                    className={`w-full p-5 rounded-2xl border transition-all flex items-center justify-between text-left ${voidReason === reason ? 'bg-rose-50 border-rose-500 text-rose-600' : 'bg-white border-slate-100 hover:border-slate-200'}`}
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">{reason}</span>
                    {voidReason === reason && <CheckCircle2 className="w-5 h-5" />}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-10 border-t border-gray-50 flex space-x-4">
              <button 
                onClick={() => setVoidingOrder(null)} 
                className="flex-1 py-5 rounded-[2rem] font-black uppercase text-[10px] tracking-widest border border-slate-100 text-slate-400 hover:bg-slate-50 transition-all"
              >
                Close
              </button>
              <button 
                disabled={!voidReason || isVoidProcessing}
                onClick={handleVoidOrder}
                className={`flex-[2] py-5 rounded-[2rem] font-black uppercase text-[10px] tracking-widest transition-all shadow-xl ${!voidReason ? 'bg-slate-200 text-white' : 'bg-rose-600 text-white hover:bg-rose-700 active:scale-95'}`}
              >
                {isVoidProcessing ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Confirm Void Slip'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessPopup && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-2xl"></div>
           <div className="relative w-full max-w-lg bg-white rounded-[4rem] p-12 text-center shadow-3xl animate-in zoom-in-90 duration-500">
              <div className="bg-emerald-100 w-24 h-24 rounded-[3.5rem] flex items-center justify-center mx-auto mb-10"><TicketIcon className="w-12 h-12 text-emerald-600" /></div>
              <h3 className="text-4xl font-black mb-6 italic text-slate-900 tracking-tighter">Order Success!</h3>
              <p className="text-sm text-slate-400 mb-10 italic font-bold">Your digital slip #{showSuccessPopup.id.split('-')[1]} is ready. Scan at the desk to start prep.</p>
              <button onClick={() => setShowSuccessPopup(null)} className="w-full py-7 rounded-[2.5rem] bg-[#101828] text-white font-black shadow-2xl uppercase tracking-[0.3em] text-[10px]">View My Slips</button>
           </div>
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes shrink { from { width: 100%; } to { width: 0%; } }
      `}</style>
    </div>
  );
};

export default App;
