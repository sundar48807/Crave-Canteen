
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Order, OrderStatus, FoodItem, UserRole } from '../types';
import { STATUS_COLORS } from '../constants';
import { GoogleGenAI } from "@google/genai";
import { 
  Check, Play, Search, ShieldCheck, Plus, Trash2, 
  Monitor, LayoutGrid, ToggleLeft, ToggleRight, X, 
  UserCheck, QrCode, TrendingUp, Zap, Users, Activity,
  Clock, Flame, BarChart3, Scan, AlertCircle, Camera, Loader2, Edit3, Save, Calendar, LogOut, CheckCircle2, Timer, ChevronRight, Eye, Globe, PowerOff, Filter, Utensils
} from 'lucide-react';

interface StaffPortalProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  menuItems: FoodItem[];
  onUpdateMenu: (menu: FoodItem[]) => void;
  onLogout: () => void;
}

const StaffPortal: React.FC<StaffPortalProps> = ({ orders, onUpdateStatus, menuItems, onUpdateMenu, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'orders' | 'menu'>('orders');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [menuSearch, setMenuSearch] = useState('');
  const [scannerMode, setScannerMode] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scannerSuccess, setScannerSuccess] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (scannerMode) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [scannerMode]);

  const startCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera Access Error:", err);
      setCameraError("Unable to access camera. Check browser permissions.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const performAIVisionScan = async () => {
    if (!videoRef.current || !canvasRef.current || isScanning) return;
    setIsScanning(true);
    const context = canvasRef.current.getContext('2d');
    if (!context) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0);
    const base64Image = canvasRef.current.toDataURL('image/jpeg', 0.8).split(',')[1];

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
            { text: `Locate the Order ID in this image (e.g., ORD-101). Return ONLY the ID or 'NONE'.` }
          ]
        }
      });

      const detectedId = response.text.trim().toUpperCase();
      const matchedOrder = orders.find(o => o.id === detectedId);

      if (matchedOrder) {
        handleProcessStatusChange(matchedOrder);
      }
    } catch (err) {
      console.error("Scanning Error:", err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleProcessStatusChange = (order: Order) => {
    let nextStatus = order.status;
    if (order.status === OrderStatus.PEND_BOOKED) {
      nextStatus = OrderStatus.PREPARING;
    } else if (order.status === OrderStatus.READY) {
      nextStatus = OrderStatus.COMPLETED;
    } else {
      return; 
    }

    onUpdateStatus(order.id, nextStatus);
    setScannerSuccess(order.id);
    setTimeout(() => {
      setScannerSuccess(null);
      setScannerMode(false);
    }, 1500);
  };

  const toggleItemAvailability = (itemId: string) => {
    const updatedMenu = menuItems.map(item => 
      item.id === itemId ? { ...item, isAvailable: !item.isAvailable } : item
    );
    onUpdateMenu(updatedMenu);
  };

  const filteredMenu = useMemo(() => {
    return menuItems.filter(item => 
      item.name.toLowerCase().includes(menuSearch.toLowerCase()) || 
      item.category.toLowerCase().includes(menuSearch.toLowerCase())
    );
  }, [menuItems, menuSearch]);

  const monitorOrders = orders.filter(o => o.status !== OrderStatus.COMPLETED && o.status !== OrderStatus.CANCELLED);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 md:p-6 border-b border-gray-100 shadow-sm shrink-0 gap-4 sticky top-0 z-50">
        <div className="flex items-center space-x-3 text-left">
          <div className="bg-slate-900 p-2.5 rounded-2xl">
            <ShieldCheck className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <h1 className="text-xl font-black italic tracking-tighter text-slate-900">Kitchen Console.</h1>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Admin Authorization: Active</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="flex p-1.5 bg-gray-100 rounded-2xl shadow-inner flex-1 md:flex-initial">
            <button onClick={() => setActiveTab('orders')} className={`flex-1 md:px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'orders' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400'}`}>Monitor</button>
            <button onClick={() => setActiveTab('menu')} className={`flex-1 md:px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'menu' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400'}`}>Vault</button>
          </div>
          <button onClick={() => setScannerMode(true)} className="p-3 bg-emerald-600 text-white rounded-2xl shadow-lg hover:bg-emerald-700 transition-all"><Scan className="w-5 h-5" /></button>
          <button onClick={onLogout} className="p-3 bg-rose-50 text-rose-600 rounded-2xl hover:bg-rose-100 border border-rose-100 transition-all"><LogOut className="w-5 h-5" /></button>
        </div>
      </div>

      <main className="flex-1 p-4 md:p-8 bg-gray-50/50">
        <div className="max-w-7xl mx-auto space-y-8 pb-20">
          
          {activeTab === 'orders' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">Live Queue.</h2>
                <div className="bg-white px-4 py-2 rounded-full border border-gray-100 text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center shadow-sm">
                   <Users className="w-3 h-3 mr-2" /> {monitorOrders.length} Active Tickets
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {monitorOrders.length === 0 ? (
                  <div className="py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-gray-100">
                    <Zap className="w-16 h-16 text-gray-200 mx-auto mb-6" />
                    <p className="text-slate-400 font-black italic uppercase tracking-widest">No active tickets</p>
                  </div>
                ) : (
                  monitorOrders.map(order => (
                    <div 
                      key={order.id} 
                      onClick={() => setSelectedOrder(order)}
                      className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group cursor-pointer flex flex-col"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b border-gray-50 pb-6">
                        <div className="flex items-center space-x-6 text-left">
                           <div className="bg-slate-900 w-16 h-16 rounded-3xl flex items-center justify-center text-white font-black italic shrink-0">
                             #{order.id.split('-')[1]}
                           </div>
                           <div>
                              <h4 className="text-xl font-black text-slate-900 italic tracking-tight">{order.userName}</h4>
                              <div className="flex items-center space-x-3 mt-1">
                                 <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${STATUS_COLORS[order.status]}`}>
                                   {order.status === OrderStatus.PEND_BOOKED ? 'Waiting' : order.status}
                                 </span>
                                 <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest flex items-center"><Clock className="w-3 h-3 mr-1" /> {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                              </div>
                           </div>
                        </div>
                        <div className="flex items-center space-x-3">
                           {order.status === OrderStatus.PEND_BOOKED && (
                             <button onClick={(e) => { e.stopPropagation(); handleProcessStatusChange(order); }} className="px-8 py-4 bg-amber-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center">
                               <Play className="w-3.5 h-3.5 mr-2" /> Start Preparing
                             </button>
                           )}
                           {order.status === OrderStatus.PREPARING && (
                             <button onClick={(e) => { e.stopPropagation(); onUpdateStatus(order.id, OrderStatus.READY); }} className="px-8 py-4 bg-orange-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center">
                               <Check className="w-4 h-4 mr-2" /> Mark as Ready
                             </button>
                           )}
                           {order.status === OrderStatus.READY && (
                             <button onClick={(e) => { e.stopPropagation(); handleProcessStatusChange(order); }} className="px-8 py-4 bg-emerald-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center">
                               <UserCheck className="w-4 h-4 mr-2" /> Complete Handover
                             </button>
                           )}
                           <div className="p-3 bg-slate-50 rounded-2xl text-slate-300 group-hover:text-slate-900">
                             <ChevronRight className="w-5 h-5" />
                           </div>
                        </div>
                      </div>

                      {/* Display Ordered Items clearly on the card as requested */}
                      <div className="flex flex-col text-left">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center">
                          <Utensils className="w-3 h-3 mr-2 text-slate-300" /> Items to Prepare
                        </p>
                        <div className="flex flex-wrap gap-2">
                           {order.items.map((item, idx) => (
                             <div key={idx} className="bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl flex items-center space-x-2">
                               <span className="text-[11px] font-black text-slate-900 italic">{item.quantity}x</span>
                               <span className="text-[11px] font-bold text-slate-600 italic">{item.name}</span>
                             </div>
                           ))}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'menu' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
                <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">Menu Vault.</h2>
                <div className="relative w-full md:w-96">
                   <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                   <input 
                     type="text" 
                     placeholder="Search vault..." 
                     className="w-full pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-3xl text-xs font-bold shadow-sm"
                     value={menuSearch}
                     onChange={(e) => setMenuSearch(e.target.value)}
                   />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredMenu.map(item => (
                  <div key={item.id} className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all flex flex-col">
                    <div className="relative h-40 shrink-0">
                       <img src={item.image} className={`w-full h-full object-cover transition-all duration-500 ${!item.isAvailable && 'grayscale opacity-60'}`} alt={item.name} />
                       <button 
                         onClick={() => toggleItemAvailability(item.id)}
                         className={`absolute top-4 right-4 p-3 rounded-2xl shadow-xl transition-all active:scale-95 ${item.isAvailable ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}
                       >
                         {item.isAvailable ? <Globe className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                       </button>
                    </div>
                    <div className="p-6 space-y-4 flex-1 flex flex-col text-left">
                       <div className="flex justify-between items-start">
                          <h4 className="font-black text-slate-900 italic text-lg leading-tight">{item.name}</h4>
                          <span className="text-sm font-black text-slate-900">₹{item.price}</span>
                       </div>
                       <p className="text-[10px] text-slate-400 font-bold italic line-clamp-2">{item.description}</p>
                       <div className="flex items-center justify-between pt-4 mt-auto border-t border-gray-50">
                          <div className="flex items-center text-[9px] font-black text-slate-300 uppercase tracking-widest">
                             <Clock className="w-3 h-3 mr-1.5" /> {item.estimatedTime}m Prep
                          </div>
                          <div className={`flex items-center text-[10px] font-black uppercase tracking-[0.2em] ${item.isAvailable ? 'text-emerald-500' : 'text-rose-500'}`}>
                             {item.isAvailable ? 'Online' : 'Offline'}
                          </div>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Order Details Modal (Enhanced) */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-2xl" onClick={() => setSelectedOrder(null)}></div>
           <div className="relative w-full max-w-lg bg-white rounded-[4rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500 border border-white/10 flex flex-col h-full max-h-[85vh]">
              <div className="bg-slate-900 p-10 text-white shrink-0 relative text-left">
                 <button onClick={() => setSelectedOrder(null)} className="absolute top-8 right-8 text-slate-400 hover:text-white transition-all bg-white/5 p-2 rounded-full">
                   <X className="w-6 h-6" />
                 </button>
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] mb-2">Ticket Summary</p>
                 <h3 className="text-4xl font-black italic tracking-tighter">ORD-#{selectedOrder.id.split('-')[1]}</h3>
              </div>
              <div className="p-10 flex-1 overflow-y-auto no-scrollbar space-y-10 text-left">
                 <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Customer & Items</p>
                    <div className="space-y-6">
                       {selectedOrder.items.map((item, idx) => (
                         <div key={idx} className="flex justify-between items-center group">
                            <div className="flex items-center space-x-4">
                               <div className="bg-slate-50 w-10 h-10 rounded-2xl flex items-center justify-center text-slate-900 font-black text-xs italic border border-slate-100 group-hover:bg-slate-900 group-hover:text-white transition-all">
                                 {item.quantity}x
                               </div>
                               <span className="font-black text-slate-900 italic text-lg">{item.name}</span>
                            </div>
                            <span className="text-sm font-black text-slate-300">₹{item.price * item.quantity}</span>
                         </div>
                       ))}
                    </div>
                 </div>
                 <div className="bg-slate-50 p-8 rounded-[3rem] border border-slate-100 flex items-center justify-between">
                    <div className="text-left">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Status History</p>
                       <p className="text-xl font-black text-slate-900 italic tracking-tighter capitalize">{selectedOrder.status}</p>
                    </div>
                    <div className="text-right">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Bill</p>
                       <p className="text-xl font-black text-slate-900">₹{selectedOrder.totalAmount}.00</p>
                    </div>
                 </div>
              </div>
              <div className="p-8 bg-white border-t border-gray-50 shrink-0">
                 <button onClick={() => setSelectedOrder(null)} className="w-full py-7 bg-slate-900 text-white font-black rounded-[2.5rem] uppercase tracking-[0.4em] text-xs">Close Details</button>
              </div>
           </div>
        </div>
      )}

      {scannerMode && (
        <div className="fixed inset-0 z-[800] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-950/98 backdrop-blur-3xl" onClick={() => !isScanning && setScannerMode(false)}></div>
           <div className="relative w-full max-w-2xl bg-black rounded-[4rem] overflow-hidden shadow-2xl border border-white/10 flex flex-col aspect-video">
              <div className="flex-1 relative flex items-center justify-center overflow-hidden">
                <canvas ref={canvasRef} className="hidden" />
                <video ref={videoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover opacity-80" />
                <div className="relative z-10 w-64 h-64 border-2 border-emerald-500/50 rounded-[3rem] flex items-center justify-center">
                  <div className="w-full h-1 bg-emerald-500/80 absolute animate-[bounce_2s_infinite]"></div>
                  {isScanning && <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />}
                </div>
                <div className="absolute bottom-10 z-20">
                   <button disabled={isScanning} onClick={performAIVisionScan} className="bg-emerald-600 text-white px-12 py-5 rounded-[2.5rem] font-black uppercase tracking-widest flex items-center shadow-2xl">
                     {isScanning ? <Loader2 className="w-5 h-5 animate-spin mr-3" /> : <Camera className="w-5 h-5 mr-3" />}
                     Capture Slip
                   </button>
                </div>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default StaffPortal;
