import { useState, useEffect } from 'react';
import { supabase, FoodItem, DailyLog } from '../lib/supabase';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';

export default function DailyLogger() {
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newLog, setNewLog] = useState({
    food_name: '',
    calories: '',
    amount_g: '',
    is_custom: false,
    selected_food_id: '',
  });
  const [editLog, setEditLog] = useState({
    food_name: '',
    calories: '',
    amount_g: '',
  });

  useEffect(() => {
    loadFoods();
    loadLogs();
  }, []);

  const loadFoods = async () => {
    const { data, error } = await supabase
      .from('food_items')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      console.error('Error loading foods:', error);
    } else {
      setFoods(data || []);
    }
  };

  const loadLogs = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
      .from('daily_logs')
      .select('*')
      .gte('consumed_at', today.toISOString())
      .order('consumed_at', { ascending: false });

    if (error) {
      console.error('Error loading logs:', error);
    } else {
      setLogs(data || []);
    }
  };

  const handleFoodSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const foodId = e.target.value;
    setNewLog({ ...newLog, selected_food_id: foodId });

    if (foodId === 'custom') {
      setNewLog({
        ...newLog,
        selected_food_id: 'custom',
        is_custom: true,
        food_name: '',
        calories: '',
      });
    } else if (foodId) {
      const food = foods.find(f => f.id === foodId);
      if (food) {
        setNewLog({
          ...newLog,
          selected_food_id: foodId,
          food_name: food.name,
          is_custom: false,
        });
      }
    }
  };

  const calculateCalories = () => {
    if (newLog.is_custom || !newLog.selected_food_id || newLog.selected_food_id === 'custom') {
      return parseInt(newLog.calories) || 0;
    }

    const food = foods.find(f => f.id === newLog.selected_food_id);
    const amount = parseInt(newLog.amount_g) || 100;

    if (food) {
      return Math.round((food.calories_per_100g * amount) / 100);
    }
    return 0;
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();

    const calories = calculateCalories();

    const { error } = await supabase.from('daily_logs').insert({
      food_name: newLog.food_name,
      calories: calories,
      amount_g: newLog.amount_g ? parseInt(newLog.amount_g) : null,
      is_custom: newLog.is_custom,
    });

    if (error) {
      console.error('Error adding log:', error);
    } else {
      setNewLog({
        food_name: '',
        calories: '',
        amount_g: '',
        is_custom: false,
        selected_food_id: '',
      });
      setIsAdding(false);
      loadLogs();
    }
  };

  const handleEditLog = async (id: string) => {
    const { error } = await supabase
      .from('daily_logs')
      .update({
        food_name: editLog.food_name,
        calories: parseInt(editLog.calories),
        amount_g: editLog.amount_g ? parseInt(editLog.amount_g) : null,
      })
      .eq('id', id);

    if (error) {
      console.error('Error updating log:', error);
    } else {
      setEditingId(null);
      loadLogs();
    }
  };

  const handleDeleteLog = async (id: string) => {
    if (!confirm('Delete this entry?')) return;

    const { error } = await supabase.from('daily_logs').delete().eq('id', id);

    if (error) {
      console.error('Error deleting log:', error);
    } else {
      loadLogs();
    }
  };

  const startEdit = (log: DailyLog) => {
    setEditingId(log.id);
    setEditLog({
      food_name: log.food_name,
      calories: log.calories.toString(),
      amount_g: log.amount_g ? log.amount_g.toString() : '',
    });
  };

  const totalCalories = logs.reduce((sum, log) => sum + log.calories, 0);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Today's Log</h2>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={20} />
          Add Entry
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddLog} className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="grid grid-cols-1 gap-4 mb-4">
            <select
              value={newLog.selected_food_id}
              onChange={handleFoodSelect}
              required
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="">Select a food or custom...</option>
              <option value="custom">Custom Entry</option>
              <optgroup label="Food Database">
                {foods.map((food) => (
                  <option key={food.id} value={food.id}>
                    {food.name} ({food.calories_per_100g} cal/100g)
                  </option>
                ))}
              </optgroup>
            </select>

            {newLog.is_custom && (
              <>
                <input
                  type="text"
                  placeholder="Food name"
                  value={newLog.food_name}
                  onChange={(e) => setNewLog({ ...newLog, food_name: e.target.value })}
                  required
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
                <input
                  type="number"
                  placeholder="Total calories"
                  value={newLog.calories}
                  onChange={(e) => setNewLog({ ...newLog, calories: e.target.value })}
                  required
                  min="0"
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </>
            )}

            {!newLog.is_custom && newLog.selected_food_id && (
              <input
                type="number"
                placeholder="Amount (grams)"
                value={newLog.amount_g}
                onChange={(e) => setNewLog({ ...newLog, amount_g: e.target.value })}
                required
                min="1"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            )}

            {!newLog.is_custom && newLog.selected_food_id && newLog.amount_g && (
              <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
                Calculated calories: <span className="font-bold">{calculateCalories()}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Add to Log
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

      <div className="mb-4 p-4 bg-blue-50 rounded-lg">
        <div className="text-3xl font-bold text-blue-900">
          {totalCalories} <span className="text-lg font-normal">calories today</span>
        </div>
      </div>

      <div className="space-y-3">
        {logs.map((log) => (
          <div key={log.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            {editingId === log.id ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={editLog.food_name}
                  onChange={(e) => setEditLog({ ...editLog, food_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
                <input
                  type="number"
                  value={editLog.calories}
                  onChange={(e) => setEditLog({ ...editLog, calories: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Calories"
                />
                <input
                  type="number"
                  value={editLog.amount_g}
                  onChange={(e) => setEditLog({ ...editLog, amount_g: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  placeholder="Amount (g)"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditLog(log.id)}
                    className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                  >
                    <Save size={16} />
                    Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="flex items-center gap-1 bg-gray-300 text-gray-700 px-3 py-1 rounded hover:bg-gray-400"
                  >
                    <X size={16} />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold text-gray-800">{log.food_name}</div>
                  <div className="text-sm text-gray-600">
                    {log.calories} calories
                    {log.amount_g && ` • ${log.amount_g}g`}
                    {log.is_custom && ' • Custom'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(log.consumed_at).toLocaleTimeString()}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(log)}
                    className="text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDeleteLog(log.id)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {logs.length === 0 && (
          <p className="text-center text-gray-500 py-8">No entries yet today. Start logging!</p>
        )}
      </div>
    </div>
  );
}
