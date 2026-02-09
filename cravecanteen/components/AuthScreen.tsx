
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { api } from '../api';
import { Mail, Lock, User as UserIcon, ArrowRight, AlertCircle, CheckCircle2, Loader2, ShieldCheck, Sparkles, Phone } from 'lucide-react';

interface AuthScreenProps {
  onLogin: (user: User) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isStaff, setIsStaff] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const validatePhone = (p: string) => /^\d{10}$/.test(p);
  const validateEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!isStaff && !validatePhone(phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (isStaff && !validateEmail(email)) {
      setError("Please use a valid staff email.");
      return;
    }

    if (!password || password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    setIsProcessing(true);

    try {
      if (isLogin) {
        if (isStaff && email.toLowerCase() === 'abc@gmail.com' && password === '12345') {
          const staffUser: User = {
            id: 'STAFF-001',
            name: 'Kitchen Admin',
            email: 'abc@gmail.com',
            role: UserRole.STAFF,
          };
          setSuccess("Access Granted. Syncing Kitchen Vault...");
          setTimeout(() => onLogin(staffUser), 1000);
          return;
        }

        const identifier = isStaff ? email : phone;
        const user = await api.loginUser(identifier, password);
        
        if (!user) {
          setError("User not found or invalid credentials.");
        } else {
          setSuccess(`Welcome back, ${user.name}!`);
          setTimeout(() => onLogin(user), 1000);
        }
      } else {
        const users = await api.getUsers();
        const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase() || u.phoneNumber === phone);
        
        if (existing) {
          setError("Account already exists with this phone/email.");
        } else {
          const newUser: User & { password?: string } = {
            id: `U-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            name: name || (isStaff ? email.split('@')[0] : `User ${phone.slice(-4)}`),
            email: isStaff ? email : `${phone}@cravecanteen.com`,
            phoneNumber: phone,
            role: isStaff ? UserRole.STAFF : UserRole.STUDENT,
            password: password,
            rewardPoints: 100
          };
          await api.registerUser(newUser);
          setSuccess("Account Activated! Entering Hub...");
          setTimeout(() => {
            const { password: _, ...cleanUser } = newUser;
            onLogin(cleanUser as User);
          }, 1500);
        }
      }
    } catch (err) {
      setError("Authentication failed. Please retry.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[3.5rem] shadow-3xl overflow-hidden animate-in fade-in zoom-in duration-700 my-8 text-left">
        
        <div className="hidden lg:flex flex-col justify-center p-20 bg-slate-900 text-white relative overflow-hidden">
          <div className="relative z-10 text-left">
            <div className="bg-purple-600 w-20 h-20 rounded-[2rem] flex items-center justify-center mb-12 shadow-2xl">
              <ShieldCheck className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-7xl font-black mb-6 leading-tight italic tracking-tighter text-left">Crave<br/><span className="text-purple-500">Canteen.</span></h1>
            <p className="text-xl text-slate-400 mb-12 max-w-sm font-bold italic text-left">
              {isStaff ? 'Kitchen Management Portal. Authorized access only.' : 'The smart campus dining experience. Access via your phone number.'}
            </p>
          </div>
          <Sparkles className="absolute -bottom-10 -right-10 w-80 h-80 text-purple-500/5 rotate-12" />
        </div>

        <div className="p-8 md:p-20 flex flex-col justify-center bg-white relative overflow-y-auto">
          <div className="mb-14 flex justify-center lg:justify-start">
            <div className="flex p-2 bg-slate-50 rounded-[2rem] shadow-inner border border-slate-100">
              <button onClick={() => { setIsStaff(false); setError(null); }} className={`px-8 py-3 rounded-[1.5rem] text-[10px] font-black tracking-widest transition-all ${!isStaff ? 'bg-slate-900 shadow-xl text-white' : 'text-slate-400'}`}>STUDENT / GUEST</button>
              <button onClick={() => { setIsStaff(true); setIsLogin(true); setError(null); }} className={`px-8 py-3 rounded-[1.5rem] text-[10px] font-black tracking-widest transition-all ${isStaff ? 'bg-slate-900 shadow-xl text-white' : 'text-slate-400'}`}>STAFF PORTAL</button>
            </div>
          </div>

          <div className="max-w-md mx-auto w-full">
            <h2 className="text-4xl md:text-5xl font-black mb-4 italic tracking-tighter text-slate-900 text-center lg:text-left">
              {isLogin ? 'Welcome Back.' : 'Sign Up.'}
            </h2>
            
            {error && <div className="mb-8 p-5 bg-rose-50 border border-rose-100 rounded-3xl flex items-center text-rose-600 text-[10px] font-black uppercase tracking-wider animate-in shake"><AlertCircle className="w-5 h-5 mr-4 shrink-0" />{error}</div>}
            {success && <div className="mb-8 p-5 bg-emerald-50 border border-emerald-100 rounded-3xl flex items-center text-emerald-600 text-[10px] font-black uppercase tracking-wider animate-in slide-in-from-top-4"><CheckCircle2 className="w-5 h-5 mr-4 shrink-0" />{success}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && !isStaff && (
                <div className="relative group text-left">
                  <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <input type="text" placeholder="Full Display Name" required className="w-full pl-14 pr-8 py-5 border-2 border-slate-50 rounded-3xl focus:ring-4 focus:ring-purple-500/10 focus:border-purple-600 focus:outline-none bg-slate-50/50 text-xs font-black italic" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
              )}
              
              {!isStaff ? (
                <div className="relative group text-left">
                  <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <input type="tel" placeholder="10-Digit Phone Number" required className="w-full pl-14 pr-8 py-5 border-2 border-slate-50 rounded-3xl focus:ring-4 focus:ring-purple-500/10 focus:border-purple-600 focus:outline-none bg-slate-50/50 text-xs font-black italic" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              ) : (
                <div className="relative group text-left">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                  <input type="email" placeholder="Staff Email ID" required className="w-full pl-14 pr-8 py-5 border-2 border-slate-50 rounded-3xl focus:ring-4 focus:ring-purple-500/10 focus:border-purple-600 focus:outline-none bg-slate-50/50 text-xs font-black italic" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              )}

              <div className="relative group text-left">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input type="password" placeholder="Password" required className="w-full pl-14 pr-8 py-5 border-2 border-slate-50 rounded-3xl focus:ring-4 focus:ring-purple-500/10 focus:border-purple-600 focus:outline-none bg-slate-50/50 text-xs font-black italic" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              
              <button type="submit" disabled={isProcessing} className="w-full bg-slate-900 text-white font-black py-6 rounded-[2.5rem] hover:bg-black transition-all flex items-center justify-center group text-xs uppercase tracking-[0.3em] disabled:opacity-50 mt-10 shadow-2xl">
                {isProcessing ? <Loader2 className="w-6 h-6 animate-spin mr-4" /> : (isLogin ? 'Login Now' : 'Join Canteen')}
                {!isProcessing && <ArrowRight className="w-5 h-5 ml-4 transition-transform group-hover:translate-x-2" />}
              </button>
            </form>

            {!isStaff && (
              <p className="text-center mt-12 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {isLogin ? "New account?" : "Already existing?"} 
                <button onClick={() => setIsLogin(!isLogin)} className="ml-2 font-black text-purple-600 underline underline-offset-8 decoration-purple-100">
                  {isLogin ? 'Sign Up' : 'Log In'}
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
