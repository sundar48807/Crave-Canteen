
import React from 'react';
import { FoodItem } from '../types';
import { Plus, Clock, Star, Ban, Heart, Barcode as BarcodeIcon, Flame, Activity } from 'lucide-react';

interface FoodCardProps {
  item: FoodItem;
  onAdd: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  isTimeAvailable?: boolean;
}

const FoodCard: React.FC<FoodCardProps> = ({ item, onAdd, isFavorite, onToggleFavorite, isTimeAvailable = true }) => {
  const isDisabled = !item.isAvailable || !isTimeAvailable;

  const renderBarcode = (seed: string) => {
    const bars = [];
    const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    for (let i = 0; i < 20; i++) {
      const width = ((hash + i) % 3) + 1;
      bars.push(<div key={i} className="bg-slate-900/30 rounded-full" style={{ width: `${width}px`, height: '100%' }}></div>);
    }
    return <div className="flex items-center space-x-0.5 h-3 opacity-40">{bars}</div>;
  };

  return (
    <div className={`bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm transition-all duration-300 group flex flex-col ${isDisabled ? 'opacity-70 bg-gray-50 cursor-not-allowed grayscale-[0.5]' : 'hover:shadow-xl'}`}>
      <div className="relative h-48 overflow-hidden">
        <img 
          src={item.image} 
          alt={item.name} 
          className={`w-full h-full object-cover transition-transform duration-500 ${!isDisabled && 'group-hover:scale-110'}`}
        />
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <span className="bg-white/90 backdrop-blur-md text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest text-orange-600 border border-orange-100">
            {item.category}
          </span>
          {!item.isAvailable ? (
            <span className="bg-rose-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
              Sold Out
            </span>
          ) : !isTimeAvailable ? (
            <span className="bg-amber-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
              Not in Slot
            </span>
          ) : null}
        </div>
        
        {/* Top Right Controls */}
        <div className="absolute top-4 right-4 flex flex-col space-y-2">
          <div className="bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg flex items-center text-xs font-bold text-gray-700 shadow-sm">
            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500 mr-1" />
            4.5
          </div>
          {onToggleFavorite && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              className={`p-2 rounded-xl backdrop-blur-md transition-all shadow-sm ${
                isFavorite 
                  ? 'bg-rose-500 text-white scale-110' 
                  : 'bg-white/90 text-gray-300 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-lg font-black text-gray-900 italic">{item.name}</h3>
          <BarcodeIcon className="w-4 h-4 text-slate-200 mt-1" />
        </div>
        <p className="text-xs text-gray-400 font-bold line-clamp-2 mb-3">{item.description}</p>
        
        {/* Nutrition Bar */}
        <div className="flex items-center space-x-3 mb-4 bg-gray-50 p-2 rounded-xl border border-gray-100">
           <div className="flex items-center text-rose-600">
              <Flame className="w-3 h-3 mr-1" />
              <span className="text-[10px] font-black uppercase">{item.nutrition.calories} kcal</span>
           </div>
           <div className="h-3 w-[1px] bg-gray-200"></div>
           <div className="flex space-x-2 overflow-x-auto no-scrollbar">
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">P: {item.nutrition.protein}g</span>
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">C: {item.nutrition.carbs}g</span>
              <span className="text-[8px] font-black text-slate-400 uppercase tracking-tighter">F: {item.nutrition.fat}g</span>
           </div>
        </div>

        <div className="flex flex-col gap-1 mb-4">
          <div className="flex items-center text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <Clock className="w-3.5 h-3.5 mr-1.5 text-orange-500" />
            {item.isAvailable ? `Ready in ${item.estimatedTime} mins` : 'Currently Unavailable'}
          </div>
          <div className="mt-2">
            {renderBarcode(item.id)}
            <p className="text-[7px] font-black text-slate-300 tracking-[0.3em] uppercase mt-1">SKU: {item.id.split('-')[0]}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-auto">
          <div className="text-2xl font-black text-gray-900">₹{item.price}</div>
          <button 
            onClick={onAdd}
            disabled={isDisabled}
            className={`p-3 rounded-2xl transition-all shadow-md active:scale-95 ${
              !isDisabled
                ? 'bg-orange-600 text-white hover:bg-orange-700 shadow-orange-100' 
                : 'bg-gray-200 text-gray-400 shadow-none cursor-not-allowed'
            }`}
          >
            {!isDisabled ? <Plus className="w-6 h-6" /> : <Ban className="w-6 h-6" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodCard;
