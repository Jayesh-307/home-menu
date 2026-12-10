export const MEAL_GROUPS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch-dinner', label: 'Lunch & Dinner' },
  { id: 'evening-snacks', label: 'Evening Snacks' },
];

export const CATEGORIES = [
  { id: 'parathas', name: 'Parathas', mealGroup: 'breakfast' },
  { id: 'sandwiches', name: 'Sandwiches', mealGroup: 'breakfast' },
  { id: 'other-favourites', name: 'Other Favourites', mealGroup: 'breakfast' },
  { id: 'indian-starters', name: 'Indian Starters', mealGroup: 'lunch-dinner' },
  { id: 'chinese-starters', name: 'Chinese Starters', mealGroup: 'lunch-dinner' },
  { id: 'italian-garlic-bread', name: 'Italian Garlic Bread', mealGroup: 'lunch-dinner' },
  { id: 'pasta', name: 'Pasta', mealGroup: 'lunch-dinner' },
  { id: 'pizza', name: 'Pizza', mealGroup: 'lunch-dinner' },
  { id: 'chinese-mains', name: 'Chinese Mains', mealGroup: 'lunch-dinner' },
  { id: 'soups', name: 'Soups', mealGroup: 'lunch-dinner' },
  { id: 'breads', name: 'Breads', mealGroup: 'lunch-dinner' },
  { id: 'vegetables', name: 'Vegetables', mealGroup: 'lunch-dinner' },
  { id: 'dals', name: 'Dals', mealGroup: 'lunch-dinner' },
  { id: 'rice', name: 'Rice', mealGroup: 'lunch-dinner' },
  { id: 'pulao-biryani', name: 'Pulao and Biryani', mealGroup: 'lunch-dinner' },
  { id: 'one-pot', name: 'One-pot', mealGroup: 'lunch-dinner' },
  { id: 'chinese-rice', name: 'Chinese Rice', mealGroup: 'lunch-dinner' },
  { id: 'sides', name: 'Sides', mealGroup: 'lunch-dinner' },
  { id: 'desserts', name: 'Desserts', mealGroup: 'lunch-dinner' },
  { id: 'evening-snacks', name: 'Evening Snacks', mealGroup: 'evening-snacks' },
];

const RAW_MENU = {
  parathas: [
    'Aloo', 'Paneer', 'Gobi', 'Mooli', 'Methi', 'Pyaz',
    'Mixed Veg', 'Palak', 'Matar', 'Sattu', 'Cheese Corn', 'Lachha',
  ],
  sandwiches: [
    'Vegetable', 'Grilled Cheese', 'Bombay Masala', 'Paneer Tikka',
    'Corn Spinach Cheese', 'Curd', 'Aloo Toast', 'Mushroom Cheese',
    'Veg Club', 'Pesto Veg',
  ],
  'other-favourites': [
    'Poha', 'Methi Thepla', 'Besan Chilla', 'Moong Dal Chilla', 'Puri Bhaji',
    'Chole Bhature', 'Sabudana Khichdi', 'Sabudana Vada', 'Misal Pav',
    'Masala Oats', 'Dhokla', 'Bread Poha', 'Vermicelli (Sevai)', 'Dalia',
    'Paneer Bhurji with Toast', 'Eggless Pancakes', 'Fruit and Yogurt Bowl',
    'Muesli with Milk',
  ],
  'indian-starters': [
    'Paneer Tikka', 'Hara Bhara Kabab', 'Veg Seekh Kabab', 'Tandoori Mushroom',
    'Dahi Kabab', 'Aloo Tikki', 'Onion Pakora', 'Corn Cheese Balls',
  ],
  'chinese-starters': [
    'Veg Manchurian', 'Chilli Paneer', 'Veg Spring Rolls', 'Honey Chilli Potato',
    'Crispy Corn', 'Veg Momos', 'Chilli Mushroom',
  ],
  'italian-garlic-bread': ['Classic', 'Cheesy'],
  pasta: [
    'White Sauce', 'Arrabbiata', 'Pink Sauce', 'Pesto', 'Aglio e Olio', 'Mac and Cheese',
  ],
  pizza: [
    'Margherita', 'Veggie Supreme', 'Paneer Tikka', 'Corn Cheese', 'Mushroom', 'Farmhouse',
  ],
  'chinese-mains': ['Veg Hakka Noodles', 'Schezwan Noodles'],
  soups: [
    'Tomato', 'Sweet Corn', 'Hot and Sour', 'Manchow', 'Lemon Coriander',
    'Cream of Mushroom', 'Minestrone', 'Mixed Veg Clear', 'Palak', 'Dal Shorba',
  ],
  breads: [
    'Phulka', 'Chapati', 'Tandoori Roti', 'Butter Roti', 'Missi Roti',
    'Plain Naan', 'Butter Naan', 'Garlic Naan', 'Lachha Paratha', 'Plain Paratha',
    'Kulcha', 'Rumali Roti', 'Puri', 'Bhakri',
  ],
  vegetables: [
    'Paneer Butter Masala', 'Palak Paneer', 'Kadai Paneer', 'Matar Paneer',
    'Shahi Paneer', 'Paneer Bhurji', 'Aloo Gobi', 'Jeera Aloo', 'Aloo Matar',
    'Bhindi Masala', 'Baingan Bharta', 'Mixed Veg', 'Veg Kolhapuri', 'Malai Kofta',
    'Mushroom Masala', 'Dum Aloo', 'Lauki Sabzi', 'Cabbage Matar', 'Sev Tamatar',
    'Gatte ki Sabzi', 'Chana Masala', 'Rajma', 'Soya Chunk Curry',
  ],
  dals: [
    'Dal Tadka', 'Dal Fry', 'Dal Makhani', 'Panchmel Dal', 'Chana Dal',
    'Moong Dal', 'Masoor Dal', 'Urad Dal', 'Palak Dal', 'Lauki Chana Dal',
    'Gujarati Dal', 'Kadhi',
  ],
  rice: ['Steamed', 'Jeera', 'Ghee', 'Lemon', 'Curd', 'Tamarind', 'Tomato', 'Coconut'],
  'pulao-biryani': [
    'Veg Pulao', 'Matar Pulao', 'Paneer Pulao', 'Kashmiri Pulao',
    'Tawa Pulao', 'Veg Biryani', 'Paneer Biryani', 'Mushroom Biryani',
  ],
  'one-pot': ['Moong Dal Khichdi', 'Masala Khichdi', 'Bisi Bele Bath', 'Sambar Rice'],
  'chinese-rice': [
    'Veg Fried Rice', 'Schezwan Fried Rice', 'Burnt Garlic Fried Rice', 'Paneer Fried Rice',
  ],
  sides: [
    'Boondi Raita', 'Cucumber Raita', 'Green Salad', 'Kachumber', 'Papad',
    'Mint Chutney', 'Tamarind Chutney', 'Coconut Chutney',
  ],
  desserts: ['Gajar Halwa', 'Rice Kheer', 'Gulab Jamun', 'Sooji Halwa', 'Fruit Custard'],
  'evening-snacks': ['Bhel', 'Mixed Veg Pakoras', 'Samosa', 'Masala Maggi'],
};

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export const INITIAL_DISHES = CATEGORIES.flatMap((category) =>
  (RAW_MENU[category.id] || []).map((name) => ({
    id: `${category.id}__${slugify(name)}`,
    name,
    categoryId: category.id,
    available: true,
    isCustom: false,
  }))
);
