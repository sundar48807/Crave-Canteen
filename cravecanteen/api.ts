
import { User, FoodItem, Order, OrderStatus } from './types';
import { MENU_ITEMS as INITIAL_MENU_ITEMS } from './constants';

const KEYS = {
  USERS: 'qcanteen_users_v2', 
  MENU: 'qcanteen_menu',
  ORDERS: 'qcanteen_orders',
  FAVORITES: 'qcanteen_favorites',
  ORDER_COUNTER: 'qcanteen_order_id'
};

const delay = (ms: number = 500) => new Promise(res => setTimeout(res, ms));

export const api = {
  async getUsers(): Promise<(User & { password?: string })[]> {
    await delay(200);
    const data = localStorage.getItem(KEYS.USERS);
    return data ? JSON.parse(data) : [];
  },

  async registerUser(user: User & { password?: string }): Promise<User> {
    await delay(800);
    const users = await this.getUsers();
    const newUser = { ...user, rewardPoints: user.rewardPoints || 100 };
    users.push(newUser);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    return newUser;
  },

  async loginUser(identifier: string, password?: string): Promise<User | null> {
    await delay(600);
    const users = await this.getUsers();
    // Identifier can be email or phone number
    const user = users.find(u => 
      u.email.toLowerCase() === identifier.toLowerCase() || 
      u.phoneNumber === identifier
    );
    
    if (user && password && user.password === password) {
      const { password: _, ...rest } = user;
      return rest as User;
    }
    if (user && !password) return user;
    return null;
  },

  async getMenu(): Promise<FoodItem[]> {
    await delay(300);
    const data = localStorage.getItem(KEYS.MENU);
    if (!data) {
      localStorage.setItem(KEYS.MENU, JSON.stringify(INITIAL_MENU_ITEMS));
      return INITIAL_MENU_ITEMS;
    }
    return JSON.parse(data);
  },

  async updateMenu(menu: FoodItem[]): Promise<void> {
    await delay(300);
    localStorage.setItem(KEYS.MENU, JSON.stringify(menu));
  },

  async getOrders(): Promise<Order[]> {
    await delay(400);
    const data = localStorage.getItem(KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
  },

  async createOrder(order: Order): Promise<Order> {
    await delay(1000);
    const orders = await this.getOrders();
    const newOrders = [order, ...orders];
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(newOrders));
    const currentId = parseInt(order.id.split('-')[1]);
    localStorage.setItem(KEYS.ORDER_COUNTER, currentId.toString());
    return order;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus, extra?: Partial<Order>): Promise<void> {
    await delay(400);
    const orders = await this.getOrders();
    const updated = orders.map(o => o.id === orderId ? { ...o, status, ...extra } : o);
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(updated));
  },

  async getNextOrderId(): Promise<number> {
    const data = localStorage.getItem(KEYS.ORDER_COUNTER);
    return data ? parseInt(data) + 1 : 101;
  },

  async toggleFavorite(userId: string, foodId: string): Promise<string[]> {
    const data = localStorage.getItem(KEYS.FAVORITES);
    const favs = data ? JSON.parse(data) : [];
    const updated = favs.includes(foodId) ? favs.filter((id: string) => id !== foodId) : [...favs, foodId];
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(updated));
    return updated;
  }
};
