
export enum OrderStatus {
  PEND_BOOKED = 'Booked',
  PREPARING = 'Preparing',
  READY = 'Ready',
  COMPLETED = 'Collected',
  CANCELLED = 'Cancelled'
}

export enum UserRole {
  STUDENT = 'STUDENT',
  STAFF = 'STAFF'
}

export type TimeSlot = 'Morning' | 'Evening' | 'Night' | 'All Day';

export interface User {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  role: UserRole;
  avatar?: string;
  rewardPoints?: number;
}

export interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  timeSlot: TimeSlot;
  image: string;
  estimatedTime: number; 
  isAvailable: boolean;
  startHour: number;
  endHour: number;
  availableDays: number[];
  nutrition: NutritionInfo;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  items: { foodId: string; quantity: number; name: string; price: number }[];
  totalAmount: number;
  discountApplied?: number;
  status: OrderStatus;
  createdAt: number;
  checkInTime?: number; 
  estimatedFinishTime: number;
  paymentMethod?: 'GPAY' | 'PAYTM' | 'PHONEPE' | 'AMAZONPAY' | 'CARD' | 'NB' | 'CASH';
  cancellationReason?: string;
  refundStatus?: 'NONE' | 'PENDING' | 'PROCESSED';
}
