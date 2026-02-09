
import React from 'react';
import { Home, ClipboardList, User, LogOut, Coffee } from 'lucide-react';

interface SidebarProps {
  activeTab: 'home' | 'orders' | 'profile';
  onTabChange: (tab: 'home' | 'orders' | 'profile') => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, onLogout }) => {
  const menuItems = [
    { id: 'home', icon: Home, label: 'Hub' },
    { id: 'orders', icon: ClipboardList, label: 'Slips' },
    { id: 'profile', icon: User, label: 'Account' },
  ];

  return (
    <aside className="hidden md:flex w-72 bg-white border-r h-screen sticky top-0 flex-col shrink-0 z-30">
      {/* Logo Section */}
      <div className="p-8 flex items-center space-x-3 shrink-0">
        <div className="bg-[#9333ea] p-2.5 rounded-2xl text-white shadow-lg shadow-purple-200">
          <Coffee className="w-6 h-6" />
        </div>
        <span className="text-2xl font-black italic tracking-tighter text-slate-900">
          CraveCanteen
        </span>
      </div>

      {/* Navigation Section */}
      <nav className="flex-1 px-4 py-8 space-y-2 flex flex-col">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id as any)}
              className={`flex items-center space-x-4 px-6 py-4 rounded-2xl transition-all duration-300 group ${
                isActive 
                  ? 'bg-[#f8f5ff] text-[#9333ea]' 
                  : 'text-[#94a3b8] hover:bg-gray-50'
              }`}
            >
              <item.icon className={`w-6 h-6 transition-transform group-hover:scale-110 ${isActive ? 'text-[#9333ea]' : 'text-[#cbd5e1]'}`} />
              <span className={`text-lg tracking-tight font-medium ${isActive ? 'font-black italic' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Logout Section - Fixed at bottom */}
      <div className="p-8 border-t border-gray-50 mt-auto">
        <button 
          onClick={onLogout}
          className="w-full flex items-center space-x-4 px-4 py-2 text-[#f43f5e] hover:bg-rose-50 rounded-2xl transition-all font-black text-sm uppercase tracking-[0.2em] group"
        >
          <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
