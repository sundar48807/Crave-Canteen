
import { GoogleGenAI } from "@google/genai";
import { FoodItem, Order, OrderStatus } from "../types";

export const getFoodRecommendation = async (preferences: string, menu: FoodItem[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const prompt = `Based on the following canteen menu items:
    ${JSON.stringify(menu.map(m => ({ name: m.name, desc: m.description, cat: m.category })))}
    
    A user has this preference: "${preferences}".
    Recommend the top 2 best items from the menu. Return a friendly short sentence explaining why.
    Output format: Just the text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I recommend the Classic Chicken Burger for a filling meal!";
  }
};

export const analyzeMealNutrition = async (items: FoodItem[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const prompt = `Analyze this combination of canteen food items for a single meal:
    ${items.map(i => `${i.name} (${i.description})`).join(', ')}
    
    Provide a "Healthy Score" out of 10 and one unique nutritional fact or pairing insight. 
    Make it fun and encouraging for a college/office canteen environment.
    Limit to 2 short sentences. Output format: Plain text.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Nutrition Error:", error);
    return "This meal looks great! Remember to stay hydrated.";
  }
};

/**
 * Generates a professional spending statement email body
 */
export const generateSpendingStatementEmail = async (userName: string, stats: { daily: number, weekly: number, monthly: number, topItems: string[] }) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const prompt = `Generate a professional and friendly email "Monthly Spending Statement" for a student named ${userName} who uses our "CraveCanteen" app.
    
    Stats:
    - Today's Spend: ₹${stats.daily}
    - This Week's Spend: ₹${stats.weekly}
    - This Month's Spend: ₹${stats.monthly}
    - Most Ordered Items: ${stats.topItems.join(', ')}
    
    Include a polite opening, a breakdown of the spending, and a tip on how to save money next month (like choosing daily specials). 
    Keep it concise and encouraging. 
    Output format: Plain text email body.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Email Generation Error:", error);
    return `Hi ${userName}, your monthly total is ₹${stats.monthly}. Thanks for dining with CraveCanteen!`;
  }
};

/**
 * Creates a chat session for the assistant with full context of menu and active orders
 */
export const createAssistantChat = (menu: FoodItem[], userName: string, orders: Order[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const activeOrdersInfo = orders
    .filter(o => o.status !== OrderStatus.COMPLETED && o.status !== OrderStatus.CANCELLED)
    .map(o => ({
      id: o.id,
      status: o.status,
      items: o.items.map(i => i.name).join(', '),
      eta: new Date(o.estimatedFinishTime).toLocaleTimeString()
    }));

  const systemInstruction = `You are the CraveCanteen Assistant, a friendly and helpful AI for a modern college canteen.
  The current user is ${userName}.
  
  Current Menu Items: ${JSON.stringify(menu.map(m => ({ name: m.name, price: m.price, category: m.category, available: m.isAvailable })))}
  
  User's Active Orders: ${JSON.stringify(activeOrdersInfo)}
  
  Rules:
  1. Be concise and helpful. 
  2. If users ask about food, recommend items from the menu above.
  3. If users ask "Where is my food?" or "What is my order status?", use the Active Orders data to give them a specific update (e.g., "Your order ORD-123 is currently Preparing and should be ready around 12:30 PM!").
  4. Use emojis occasionally (🍔, ☕, 🥗, ⏱️) to keep it friendly.
  5. If an item is not on the menu, politely say we don't have it today.
  6. Encourage healthy choices when possible.
  7. If they ask about payment, tell them we accept UPI, Cards, and Net Banking.`;

  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction,
      temperature: 0.7,
    }
  });
};
