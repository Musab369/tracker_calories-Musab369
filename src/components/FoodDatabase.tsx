import { useState, useEffect } from 'react';
import { supabase, FoodItem } from '../lib/supabase';
import { Plus, Trash2 } from 'lucide-react';

export default function FoodDatabase() {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newFood, setNewFood] = useState({
    name: '',
    calories_per_100g: '',
    price_category: 'cheap' as 'cheap' | 'mid' | 'premium',
  });

  useEffect(() => {
    loadFoods();
  }, []);

  const loadFoods = async () => {
    const { data, error } = await supabase
      .from('food_items')
      .select('*')
      .order('price_category', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      console.error('Error loading foods:', error);
    } else {
      setFoods(data || []);
    }
  };

  const handleAddFood = async (e: React.FormEvent) => {
    e.preventDefault();

    const { error } = await supabase.from('food_items').insert({
      name: newFood.name,
      calories_per_100g: parseInt(newFood.calories_per_100g),
      price_category: newFood.price_category,
    });

    if (error) {
      console.error('Error adding food:', error);
      alert('Error adding food. Name might already exist.');
    } else {
      setNewFood({ name: '', calories_per_100g: '', price_category: 'cheap' });
      setIsAdding(false);
      loadFoods();
    }
  };

  const handleDeleteFood = async (id: string) => {
    if (!confirm('Delete this food item?')) return;

    const { error } = await supabase.from('food_items').delete().eq('id', id);

    if (error) {
      console.error('Error deleting food:', error);
    } else {
      loadFoods();
    }
  };

  const priceOrder = { cheap: 1, mid: 2, premium: 3 };
  const sortedFoods = [...foods].sort((a, b) =>
    priceOrder[a.price_category] - priceOrder[b.price_category]
  );

  const getPriceBadgeColor = (category: string) => {
    switch (category) {
      case 'cheap': return 'bg-green-100 text-green-800';
      case 'mid': return 'bg-blue-100 text-blue-800';
      case 'premium': return 'bg-amber-100 text-amber-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Food Database</h2>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          Add Food
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddFood} className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <input
              type="text"
              placeholder="Food name"
              value={newFood.name}
              onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
              required
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <input
              type="number"
              placeholder="Calories per 100g"
              value={newFood.calories_per_100g}
              onChange={(e) => setNewFood({ ...newFood, calories_per_100g: e.target.value })}
              required
              min="0"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <select
              value={newFood.price_category}
              onChange={(e) => setNewFood({ ...newFood, price_category: e.target.value as any })}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="cheap">Cheap</option>
              <option value="mid">Mid</option>
              <option value="premium">Premium</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Save Food
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Food Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Calories/100g</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Price Category</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedFoods.map((food) => (
              <tr key={food.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4">{food.name}</td>
                <td className="py-3 px-4">{food.calories_per_100g}</td>
                <td className="py-3 px-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriceBadgeColor(food.price_category)}`}>
                    {food.price_category}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => handleDeleteFood(food.id)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sortedFoods.length === 0 && (
          <p className="text-center text-gray-500 py-8">No food items yet. Add some!</p>
        )}
      </div>
    </div>
  );
}
