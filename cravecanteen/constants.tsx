
import { FoodItem, TimeSlot } from './types';

const generateItems = (): FoodItem[] => {
  const items: FoodItem[] = [];
  const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

  // Helper to add items consistently
  const pushBatch = (data: any[], category: string, slot: TimeSlot, start: number, end: number, prefix: string) => {
    data.forEach((d, i) => items.push({
      id: `${prefix}${i}-${Math.random().toString(36).substr(2, 5)}`,
      name: d.name,
      description: d.desc,
      price: d.price,
      category,
      timeSlot: slot,
      image: d.img,
      estimatedTime: 10 + (i % 15),
      isAvailable: true,
      startHour: start,
      endHour: end,
      availableDays: ALL_DAYS,
      nutrition: d.nutrition || {
        calories: 150 + Math.floor(Math.random() * 300),
        protein: 5 + Math.floor(Math.random() * 15),
        carbs: 20 + Math.floor(Math.random() * 40),
        fat: 5 + Math.floor(Math.random() * 15)
      }
    }));
  };

  // --- 1. MORNING TIFFIN & BREAKFAST (6 AM - 11 AM) ---
  const breakfastData = [
    { name: 'Classic Idli Sambar', price: 60, desc: 'Fluffy steamed rice cakes with lentil soup.', img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600', nutrition: { calories: 210, protein: 8, carbs: 42, fat: 2 } },
    { name: 'Medhu Vada (2pcs)', price: 70, desc: 'Crispy lentil donuts with coconut chutney.', img: 'https://images.unsplash.com/photo-1630406184470-7fd4440ef826?w=600', nutrition: { calories: 320, protein: 10, carbs: 35, fat: 18 } },
    { name: 'Masala Poha', price: 45, desc: 'Flattened rice with turmeric and peanuts.', img: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600', nutrition: { calories: 250, protein: 6, carbs: 45, fat: 5 } },
    { name: 'Aloo Paratha', price: 80, desc: 'Potato stuffed flatbread served with curd.', img: 'https://images.unsplash.com/photo-1606491956689-2ea8c5369511?w=600', nutrition: { calories: 310, protein: 7, carbs: 55, fat: 9 } },
    { name: 'Cheese Omelet', price: 90, desc: 'Two-egg fluffy omelet with cheddar.', img: 'https://images.unsplash.com/photo-1510629954389-c1e0da47d414?w=600', nutrition: { calories: 280, protein: 16, carbs: 2, fat: 22 } },
    { name: 'Paneer Paratha', price: 100, desc: 'Cottage cheese stuffed flatbread.', img: 'https://images.unsplash.com/photo-1626776876729-bab4e27a556a?w=600', nutrition: { calories: 350, protein: 12, carbs: 48, fat: 14 } },
    { name: 'Onion Uttapam', price: 85, desc: 'Savory South Indian pancake with onions.', img: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600', nutrition: { calories: 240, protein: 7, carbs: 38, fat: 6 } },
    { name: 'Rava Upma', price: 50, desc: 'Semolina porridge with tempered spices.', img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600', nutrition: { calories: 180, protein: 5, carbs: 32, fat: 4 } },
    { name: 'Puri Bhaji', price: 75, desc: 'Deep-fried bread with spicy potato curry.', img: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600', nutrition: { calories: 420, protein: 9, carbs: 65, fat: 16 } },
    { name: 'Bread Butter Toast', price: 30, desc: 'Classic toasted bread with salted butter.', img: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600', nutrition: { calories: 150, protein: 4, carbs: 24, fat: 6 } },
    { name: 'Mysore Masala Dosa', price: 95, desc: 'Crispy dosa with spicy red chutney.', img: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600', nutrition: { calories: 340, protein: 9, carbs: 58, fat: 8 } },
    { name: 'Chole Bhature', price: 120, desc: 'Spicy chickpeas with giant fried bread.', img: 'https://images.unsplash.com/photo-1590137876181-2a5a7e34030d?w=600', nutrition: { calories: 550, protein: 14, carbs: 82, fat: 22 } },
    { name: 'Cornflakes with Milk', price: 65, desc: 'Quick healthy breakfast with cold milk.', img: 'https://images.unsplash.com/photo-1521483451569-e33803c0330c?w=600', nutrition: { calories: 190, protein: 7, carbs: 35, fat: 4 } },
    { name: 'Vegetable Sandwich', price: 55, desc: 'Fresh cucumber and tomato sandwich.', img: 'https://images.unsplash.com/photo-1521390188846-e2a3a97453a0?w=600', nutrition: { calories: 210, protein: 6, carbs: 32, fat: 7 } },
    { name: 'Egg Bhurji', price: 70, desc: 'Spicy Indian style scrambled eggs.', img: 'https://images.unsplash.com/photo-1599331891515-32e675003058?w=600', nutrition: { calories: 260, protein: 15, carbs: 4, fat: 18 } },
  ];
  pushBatch(breakfastData, 'Morning Tiffin', 'Morning', 6, 11, 'm');

  // --- 2. MAIN COURSE - LUNCH & DINNER (12 PM - 3 PM, 7 PM - 11 PM) ---
  const mainCourseData = [
    { name: 'Veg Deluxe Thali', price: 180, desc: 'Rotis, Rice, Dal, 2 Sabzi, Curd, Sweet.', img: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=600', nutrition: { calories: 750, protein: 22, carbs: 110, fat: 28 } },
    { name: 'Chicken Biryani', price: 250, desc: 'Aromatic basmati rice with spice-marinated chicken.', img: 'https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?w=600', nutrition: { calories: 620, protein: 34, carbs: 75, fat: 18 } },
    { name: 'Paneer Butter Masala', price: 160, desc: 'Cottage cheese in rich tomato gravy.', img: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600', nutrition: { calories: 480, protein: 18, carbs: 12, fat: 38 } },
    { name: 'Dal Makhani', price: 140, desc: 'Slow-cooked black lentils with cream.', img: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=600', nutrition: { calories: 310, protein: 14, carbs: 42, fat: 12 } },
    { name: 'Butter Chicken', price: 220, desc: 'Tandoori chicken in creamy tomato sauce.', img: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600', nutrition: { calories: 510, protein: 32, carbs: 10, fat: 34 } },
    { name: 'Veg Fried Rice', price: 130, desc: 'Wok-tossed rice with seasonal vegetables.', img: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600', nutrition: { calories: 380, protein: 8, carbs: 68, fat: 10 } },
    { name: 'Hakca Noodles', price: 135, desc: 'Classic stir-fried noodles Chinese style.', img: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600', nutrition: { calories: 420, protein: 10, carbs: 72, fat: 12 } },
    { name: 'Tandoori Roti', price: 15, desc: 'Clay oven baked wheat bread.', img: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=600', nutrition: { calories: 110, protein: 4, carbs: 22, fat: 1 } },
    { name: 'Butter Naan', price: 40, desc: 'Soft leavened bread with butter.', img: 'https://images.unsplash.com/photo-1601050638917-3d8447bc9d9c?w=600', nutrition: { calories: 240, protein: 6, carbs: 45, fat: 6 } },
    { name: 'Jeera Rice', price: 90, desc: 'Basmati rice tempered with cumin.', img: 'https://images.unsplash.com/photo-1512058560550-427493597847?w=600', nutrition: { calories: 280, protein: 5, carbs: 60, fat: 3 } },
    { name: 'Mutton Rogan Josh', price: 350, desc: 'Traditional Kashmiri style mutton curry.', img: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=600', nutrition: { calories: 580, protein: 38, carbs: 12, fat: 42 } },
    { name: 'Veg Kadai', price: 145, desc: 'Mixed vegetables in a spicy onion gravy.', img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600', nutrition: { calories: 320, protein: 9, carbs: 18, fat: 22 } },
    { name: 'Palak Paneer', price: 155, desc: 'Spinach puree with cottage cheese cubes.', img: 'https://images.unsplash.com/photo-1601050638917-3d8447bc9d9c?w=600', nutrition: { calories: 340, protein: 16, carbs: 10, fat: 24 } },
    { name: 'Chicken Manchurian', price: 190, desc: 'Deep-fried chicken balls in soy gravy.', img: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600', nutrition: { calories: 440, protein: 28, carbs: 25, fat: 26 } },
    { name: 'Schezwan Fried Rice', price: 150, desc: 'Spicy fried rice with Schezwan sauce.', img: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600', nutrition: { calories: 410, protein: 9, carbs: 74, fat: 12 } },
    { name: 'Mix Veg Raita', price: 45, desc: 'Cool yogurt with chopped vegetables.', img: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600', nutrition: { calories: 95, protein: 5, carbs: 8, fat: 4 } },
    { name: 'Hyderabadi Biryani', price: 280, desc: 'Spicy dumpukht mutton biryani.', img: 'https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?w=600', nutrition: { calories: 680, protein: 42, carbs: 78, fat: 22 } },
    { name: 'Kadhai Paneer', price: 165, desc: 'Paneer with bell peppers in spicy gravy.', img: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600', nutrition: { calories: 380, protein: 17, carbs: 14, fat: 28 } },
    { name: 'Garlic Naan', price: 50, desc: 'Leavened bread topped with garlic.', img: 'https://images.unsplash.com/photo-1601050638917-3d8447bc9d9c?w=600', nutrition: { calories: 250, protein: 6, carbs: 48, fat: 6 } },
    { name: 'Fish Curry', price: 210, desc: 'Fresh fish in coconut based gravy.', img: 'https://images.unsplash.com/photo-1512058560550-427493597847?w=600', nutrition: { calories: 340, protein: 26, carbs: 8, fat: 24 } },
  ];
  pushBatch(mainCourseData, 'Main Course', 'Night', 12, 23, 'n');

  // --- 3. SNACKS & QUICK BITES (4 PM - 7 PM) ---
  const snacksData = [
    { name: 'Crispy Samosa (2pcs)', price: 40, desc: 'Golden crust filled with spiced potatoes.', img: 'https://images.unsplash.com/photo-1601050638917-3d8447bc9d9c?w=600', nutrition: { calories: 320, protein: 6, carbs: 38, fat: 18 } },
    { name: 'Chicken Momos (6pcs)', price: 120, desc: 'Steamed Himalayan dumplings.', img: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=600', nutrition: { calories: 280, protein: 18, carbs: 32, fat: 8 } },
    { name: 'Masala Maggi', price: 55, desc: 'Instant noodles with special spices.', img: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=600', nutrition: { calories: 310, protein: 7, carbs: 52, fat: 10 } },
    { name: 'Vada Pav', price: 35, desc: 'Mumbai style spicy potato slider.', img: 'https://images.unsplash.com/photo-1626132646529-500637532537?w=600', nutrition: { calories: 290, protein: 6, carbs: 44, fat: 12 } },
    { name: 'Pav Bhaji', price: 110, desc: 'Mashed spicy vegetables with butter buns.', img: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600', nutrition: { calories: 450, protein: 11, carbs: 62, fat: 18 } },
    { name: 'Spring Rolls', price: 90, desc: 'Crispy rolls with veggie filling.', img: 'https://images.unsplash.com/photo-1606330945204-3707fad93daf?w=600', nutrition: { calories: 240, protein: 5, carbs: 28, fat: 12 } },
    { name: 'French Fries', price: 80, desc: 'Classic salted potato fries.', img: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600', nutrition: { calories: 340, protein: 4, carbs: 48, fat: 16 } },
    { name: 'Aloo Tikki Chaat', price: 60, desc: 'Potato patties with yogurt and chutneys.', img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600', nutrition: { calories: 280, protein: 5, carbs: 42, fat: 10 } },
    { name: 'Chicken Wings (4pcs)', price: 150, desc: 'Spicy peri-peri chicken wings.', img: 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=600', nutrition: { calories: 420, protein: 32, carbs: 5, fat: 30 } },
    { name: 'Pani Puri (8pcs)', price: 50, desc: 'Crispy shells with spicy tamarind water.', img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600', nutrition: { calories: 180, protein: 3, carbs: 32, fat: 4 } },
    { name: 'Cheese Garlic Bread', price: 110, desc: 'Toasted bread with cheese and garlic.', img: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=600', nutrition: { calories: 380, protein: 12, carbs: 38, fat: 20 } },
    { name: 'Veg Burger', price: 120, desc: 'Potato patty with lettuce and mayo.', img: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600', nutrition: { calories: 410, protein: 10, carbs: 52, fat: 18 } },
    { name: 'Egg Roll', price: 65, desc: 'Thin paratha with egg and onions.', img: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600', nutrition: { calories: 340, protein: 14, carbs: 38, fat: 16 } },
    { name: 'Cheese Chilly Toast', price: 85, desc: 'Spicy cheese melt on bread.', img: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600', nutrition: { calories: 290, protein: 11, carbs: 30, fat: 14 } },
    { name: 'Kati Roll Chicken', price: 110, desc: 'Grilled chicken wrapped in paratha.', img: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600', nutrition: { calories: 420, protein: 28, carbs: 40, fat: 18 } },
  ];
  pushBatch(snacksData, 'Snacks', 'Evening', 16, 19, 'e');

  // --- 4. BEVERAGES (ALL DAY) ---
  const beverageData = [
    { name: 'Masala Chai', price: 15, desc: 'Hot Indian milk tea with ginger.', img: 'https://images.unsplash.com/photo-1544787210-2213d2427a7c?w=600', nutrition: { calories: 85, protein: 3, carbs: 12, fat: 3 } },
    { name: 'Cold Coffee', price: 60, desc: 'Creamy chilled coffee with ice cream.', img: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=600', nutrition: { calories: 280, protein: 6, carbs: 38, fat: 12 } },
    { name: 'Fresh Lime Soda', price: 50, desc: 'Chilled tangy lime drink.', img: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600', nutrition: { calories: 110, protein: 0, carbs: 28, fat: 0 } },
    { name: 'Hot Chocolate', price: 80, desc: 'Rich molten chocolate with milk.', img: 'https://images.unsplash.com/photo-1544787210-2213d2427a7c?w=600', nutrition: { calories: 240, protein: 8, carbs: 32, fat: 10 } },
    { name: 'Mango Lassi', price: 70, desc: 'Sweet yogurt drink with mango pulp.', img: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600', nutrition: { calories: 220, protein: 7, carbs: 42, fat: 4 } },
    { name: 'Iced Tea Lemon', price: 55, desc: 'Refreshing cold tea with lemon.', img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600', nutrition: { calories: 95, protein: 0, carbs: 24, fat: 0 } },
    { name: 'Green Tea', price: 25, desc: 'Healthy antioxidant rich tea.', img: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600', nutrition: { calories: 2, protein: 0, carbs: 0, fat: 0 } },
    { name: 'Oreo Milkshake', price: 110, desc: 'Thick shake with crushed Oreo.', img: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600', nutrition: { calories: 450, protein: 9, carbs: 62, fat: 18 } },
    { name: 'Cappuccino', price: 75, desc: 'Espresso with foamed milk.', img: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=600', nutrition: { calories: 120, protein: 6, carbs: 12, fat: 6 } },
    { name: 'Orange Juice', price: 90, desc: 'Freshly squeezed orange juice.', img: 'https://images.unsplash.com/photo-1613478223719-2ab80260f423?w=600', nutrition: { calories: 140, protein: 2, carbs: 32, fat: 0 } },
    { name: 'Buttermilk', price: 30, desc: 'Traditional spiced yogurt drink.', img: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600', nutrition: { calories: 65, protein: 4, carbs: 6, fat: 2 } },
    { name: 'Red Bull', price: 120, desc: 'Energy drink to fuel your day.', img: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600', nutrition: { calories: 115, protein: 0, carbs: 28, fat: 0 } },
    { name: 'Watermelon Juice', price: 85, desc: 'Cool fresh watermelon juice.', img: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?w=600', nutrition: { calories: 90, protein: 1, carbs: 22, fat: 0 } },
    { name: 'Ginger Lemon Tea', price: 35, desc: 'Refreshing tea with ginger punch.', img: 'https://images.unsplash.com/photo-1544787210-2213d2427a7c?w=600', nutrition: { calories: 45, protein: 0, carbs: 12, fat: 0 } },
    { name: 'Blue Lagoon Mocktail', price: 130, desc: 'Fizzy blue citrus drink.', img: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600', nutrition: { calories: 180, protein: 0, carbs: 45, fat: 0 } },
  ];
  pushBatch(beverageData, 'Beverages', 'All Day', 0, 24, 'b');

  // --- 5. DESSERTS & BAKERY (ALL DAY) ---
  const dessertData = [
    { name: 'Chocolate Brownie', price: 95, desc: 'Rich fudgy dark chocolate cake.', img: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=600', nutrition: { calories: 380, protein: 5, carbs: 48, fat: 22 } },
    { name: 'Gulab Jamun (2pcs)', price: 45, desc: 'Sweet milk solids in sugar syrup.', img: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600', nutrition: { calories: 320, protein: 4, carbs: 54, fat: 10 } },
    { name: 'Vanilla Ice Cream', price: 40, desc: 'Classic creamy vanilla scoop.', img: 'https://images.unsplash.com/photo-1570197788417-0e93323c98bd?w=600', nutrition: { calories: 210, protein: 4, carbs: 24, fat: 12 } },
    { name: 'Pastry Choco Lava', price: 120, desc: 'Cake with warm liquid chocolate center.', img: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=600', nutrition: { calories: 420, protein: 6, carbs: 52, fat: 24 } },
    { name: 'Fruit Salad', price: 80, desc: 'Fresh seasonal fruits with cream.', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600', nutrition: { calories: 180, protein: 2, carbs: 32, fat: 6 } },
    { name: 'Butterscotch Pastry', price: 110, desc: 'Caramel flavored creamy cake slice.', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600', nutrition: { calories: 340, protein: 4, carbs: 45, fat: 16 } },
    { name: 'Rasmalai (2pcs)', price: 90, desc: 'Soft cheese patties in saffron milk.', img: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600', nutrition: { calories: 290, protein: 12, carbs: 34, fat: 14 } },
    { name: 'Blueberry Muffin', price: 75, desc: 'Soft muffin with fresh blueberries.', img: 'https://images.unsplash.com/photo-1587536849024-ca9ef7494723?w=600', nutrition: { calories: 260, protein: 5, carbs: 38, fat: 10 } },
    { name: 'Kulfi Falooda', price: 130, desc: 'Indian ice cream with vermicelli.', img: 'https://images.unsplash.com/photo-1570197788417-0e93323c98bd?w=600', nutrition: { calories: 410, protein: 8, carbs: 62, fat: 16 } },
    { name: 'Cheese Cake', price: 180, desc: 'New York style classic cheesecake.', img: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600', nutrition: { calories: 480, protein: 10, carbs: 40, fat: 34 } },
    { name: 'Donut Chocolate', price: 65, desc: 'Glazed donut with dark chocolate.', img: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600', nutrition: { calories: 310, protein: 4, carbs: 36, fat: 18 } },
    { name: 'Apple Pie', price: 140, desc: 'Warm cinnamon flavored apple filling.', img: 'https://images.unsplash.com/photo-1562007908-859b4ba9a1a2?w=600', nutrition: { calories: 380, protein: 4, carbs: 52, fat: 18 } },
    { name: 'Moose Chocolate', price: 110, desc: 'Light and airy chocolate mousse.', img: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=600', nutrition: { calories: 240, protein: 4, carbs: 22, fat: 16 } },
    { name: 'Carrot Halwa', price: 70, desc: 'Sweet pudding made of grated carrots.', img: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=600', nutrition: { calories: 280, protein: 6, carbs: 38, fat: 12 } },
    { name: 'Tiramisu', price: 210, desc: 'Coffee-flavored Italian dessert.', img: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600', nutrition: { calories: 450, protein: 7, carbs: 42, fat: 32 } },
  ];
  pushBatch(dessertData, 'Desserts', 'All Day', 0, 24, 'd');

  // --- 6. HEALTHY & SALADS (ALL DAY) ---
  const healthyData = [
    { name: 'Greek Salad', price: 150, desc: 'Feta cheese, olives, and fresh greens.', img: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600', nutrition: { calories: 180, protein: 8, carbs: 12, fat: 14 } },
    { name: 'Quinoa Bowl', price: 190, desc: 'Nutrient-rich quinoa with bell peppers.', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600', nutrition: { calories: 320, protein: 12, carbs: 54, fat: 8 } },
    { name: 'Boiled Egg (2pcs)', price: 30, desc: 'Perfectly soft-boiled eggs.', img: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=600', nutrition: { calories: 140, protein: 12, carbs: 1, fat: 10 } },
    { name: 'Roasted Almonds', price: 120, desc: 'Salted and crispy almonds.', img: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600', nutrition: { calories: 160, protein: 6, carbs: 6, fat: 14 } },
    { name: 'Green Garden Salad', price: 90, desc: 'Cucumber, tomato, onions and lime.', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600', nutrition: { calories: 70, protein: 2, carbs: 14, fat: 1 } },
    { name: 'Steamed Vegetables', price: 110, desc: 'Broccoli, corn, and beans.', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600', nutrition: { calories: 110, protein: 5, carbs: 22, fat: 1 } },
    { name: 'Yogurt with Berries', price: 130, desc: 'Greek yogurt with honey and blueberries.', img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600', nutrition: { calories: 160, protein: 10, carbs: 24, fat: 4 } },
    { name: 'Oatmeal Porridge', price: 85, desc: 'Warm oats with nuts and raisins.', img: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=600', nutrition: { calories: 280, protein: 11, carbs: 48, fat: 6 } },
    { name: 'Grilled Tofu', price: 160, desc: 'Lightly seasoned grilled soy cheese.', img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600', nutrition: { calories: 190, protein: 22, carbs: 4, fat: 10 } },
    { name: 'Avocado Toast', price: 210, desc: 'Smashed avocado on sourdough.', img: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600', nutrition: { calories: 340, protein: 9, carbs: 38, fat: 18 } },
    { name: 'Superfood Salad', price: 175, desc: 'Kale, walnuts, and pomegranate seeds.', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600', nutrition: { calories: 240, protein: 7, carbs: 28, fat: 14 } },
    { name: 'Protein Bowl', price: 230, desc: 'Grilled chicken, boiled eggs, and spinach.', img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600', nutrition: { calories: 420, protein: 48, carbs: 8, fat: 22 } },
  ];
  pushBatch(healthyData, 'Healthy', 'All Day', 0, 24, 'h');

  // --- 7. CONTINENTAL & PIZZA (11 AM - 10 PM) ---
  const continentalData = [
    { name: 'Margherita Pizza', price: 240, desc: 'Classic cheese and tomato pizza.', img: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600', nutrition: { calories: 650, protein: 28, carbs: 84, fat: 24 } },
    { name: 'Chicken Pasta Alfredo', price: 220, desc: 'Creamy white sauce pasta.', img: 'https://images.unsplash.com/photo-1645112481338-3560e7745281?w=600', nutrition: { calories: 720, protein: 34, carbs: 78, fat: 32 } },
    { name: 'Paneer Wrap', price: 130, desc: 'Grilled paneer with veggies in a wrap.', img: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=600', nutrition: { calories: 380, protein: 16, carbs: 42, fat: 18 } },
    { name: 'Club Sandwich', price: 150, desc: 'Three-layered egg and veggie sandwich.', img: 'https://images.unsplash.com/photo-1521390188846-e2a3a97453a0?w=600', nutrition: { calories: 440, protein: 18, carbs: 48, fat: 22 } },
    { name: 'Veggie Pizza', price: 280, desc: 'Topped with capsicum, corn, and mushrooms.', img: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600', nutrition: { calories: 680, protein: 24, carbs: 92, fat: 26 } },
    { name: 'Penne Arrabiata', price: 200, desc: 'Spicy red sauce pasta with olives.', img: 'https://images.unsplash.com/photo-1645112481338-3560e7745281?w=600', nutrition: { calories: 510, protein: 12, carbs: 82, fat: 14 } },
    { name: 'Chicken Burger', price: 160, desc: 'Grilled chicken patty with molten cheese.', img: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600', nutrition: { calories: 480, protein: 32, carbs: 44, fat: 22 } },
    { name: 'Cheese Calzone', price: 190, desc: 'Folded pizza with extra cheese.', img: 'https://images.unsplash.com/photo-1628815474619-389ca0ff3c89?w=600', nutrition: { calories: 550, protein: 22, carbs: 64, fat: 28 } },
    { name: 'Mushroom Risotto', price: 260, desc: 'Creamy Italian rice with mushrooms.', img: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600', nutrition: { calories: 460, protein: 10, carbs: 68, fat: 18 } },
    { name: 'BBQ Chicken Pizza', price: 320, desc: 'Smoky BBQ sauce and chicken chunks.', img: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600', nutrition: { calories: 780, protein: 42, carbs: 88, fat: 30 } },
  ];
  pushBatch(continentalData, 'Continental', 'All Day', 11, 22, 'c');

  // --- 8. GLOBAL FUSION (LUNCH & DINNER) ---
  const fusionData = [
    { name: 'Thai Green Curry', price: 210, desc: 'Spicy coconut curry with jasmine rice.', img: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=600', nutrition: { calories: 540, protein: 22, carbs: 68, fat: 24 } },
    { name: 'Japanese Ramen', price: 280, desc: 'Savory broth with noodles and soft egg.', img: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600', nutrition: { calories: 480, protein: 24, carbs: 62, fat: 16 } },
    { name: 'Mexican Tacos (3pcs)', price: 160, desc: 'Hard shells with beans and salsa.', img: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?w=600', nutrition: { calories: 420, protein: 18, carbs: 48, fat: 18 } },
    { name: 'Vietnamese Pho', price: 195, desc: 'Clear rice noodle soup with herbs.', img: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=600', nutrition: { calories: 380, protein: 26, carbs: 64, fat: 4 } },
    { name: 'Italian Gnocchi', price: 230, desc: 'Potato dumplings in sage butter.', img: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=600', nutrition: { calories: 410, protein: 8, carbs: 58, fat: 18 } },
    { name: 'Bibimbap Bowl', price: 240, desc: 'Korean mixed rice with gochujang.', img: 'https://images.unsplash.com/photo-1512058560550-427493597847?w=600', nutrition: { calories: 560, protein: 28, carbs: 82, fat: 14 } },
    { name: 'Spanish Paella', price: 350, desc: 'Saffron rice with seafood and peas.', img: 'https://images.unsplash.com/photo-1534080564607-c92754218596?w=600', nutrition: { calories: 620, protein: 38, carbs: 85, fat: 12 } },
    { name: 'Turkish Pide', price: 180, desc: 'Boat shaped flatbread with spinach.', img: 'https://images.unsplash.com/photo-1601050638917-3d8447bc9d9c?w=600', nutrition: { calories: 340, protein: 12, carbs: 48, fat: 14 } },
    { name: 'Moroccan Tagine', price: 270, desc: 'Slow cooked spicy veggie stew.', img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600', nutrition: { calories: 310, protein: 9, carbs: 42, fat: 14 } },
    { name: 'Lebanese Platter', price: 220, desc: 'Hummus, pita, falafel and olives.', img: 'https://images.unsplash.com/photo-1541518763669-279f00ed51ca?w=600', nutrition: { calories: 480, protein: 18, carbs: 62, fat: 22 } },
  ];
  pushBatch(fusionData, 'Global Fusion', 'Night', 12, 23, 'f');

  // --- 9. ARTISAN BREADS (MORNING & EVENING) ---
  const breadData = [
    { name: 'Butter Croissant', price: 75, desc: 'Flaky French pastry with pure butter.', img: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600', nutrition: { calories: 230, protein: 4, carbs: 22, fat: 14 } },
    { name: 'Pain au Chocolat', price: 90, desc: 'Croissant with dark chocolate filling.', img: 'https://images.unsplash.com/photo-1530610476181-d83430b64dcd?w=600', nutrition: { calories: 290, protein: 5, carbs: 32, fat: 18 } },
    { name: 'Garlic Focaccia', price: 60, desc: 'Italian bread with herbs and sea salt.', img: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=600', nutrition: { calories: 210, protein: 6, carbs: 34, fat: 6 } },
    { name: 'Cinnamon Roll', price: 85, desc: 'Sweet roll with spicy cinnamon glaze.', img: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=600', nutrition: { calories: 320, protein: 5, carbs: 48, fat: 12 } },
    { name: 'Sourdough Slice', price: 40, desc: 'Fermented crusty bread with olive oil.', img: 'https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=600', nutrition: { calories: 120, protein: 4, carbs: 24, fat: 1 } },
  ];
  pushBatch(breadData, 'Artisan Breads', 'Morning', 6, 19, 'ab');

  return items;
};

export const MENU_ITEMS: FoodItem[] = generateItems();

// Fix: STATUS_COLORS keys should match the OrderStatus enum values ('Booked' instead of 'Waiting', 'Collected' instead of 'Completed')
export const STATUS_COLORS = {
  'Booked': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'Preparing': 'bg-blue-100 text-blue-800 border-blue-200',
  'Ready': 'bg-green-100 text-green-800 border-green-200',
  'Collected': 'bg-gray-100 text-gray-800 border-gray-200',
  'Cancelled': 'bg-red-100 text-red-800 border-red-200',
};
