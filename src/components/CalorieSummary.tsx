import { useState, useEffect } from 'react';
import { supabase, DailyLog, UserSettings } from '../lib/supabase';
import { Target, TrendingUp, TrendingDown, Edit2, Save, X } from 'lucide-react';

export default function CalorieSummary() {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [newTarget, setNewTarget] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data: logsData } = await supabase
      .from('daily_logs')
      .select('*')
      .gte('consumed_at', today.toISOString());

    const { data: settingsData } = await supabase
      .from('user_settings')
      .select('*')
      .maybeSingle();

    if (logsData) setLogs(logsData);
    if (settingsData) {
      setSettings(settingsData);
      setNewTarget(settingsData.target_calories.toString());
    }
  };

  const handleUpdateTarget = async () => {
    const targetValue = parseInt(newTarget);
    if (!targetValue || targetValue <= 0) return;

    if (settings) {
      const { error } = await supabase
        .from('user_settings')
        .update({ target_calories: targetValue, updated_at: new Date().toISOString() })
        .eq('id', settings.id);

      if (error) {
        console.error('Error updating target:', error);
      } else {
        setIsEditingTarget(false);
        loadData();
      }
    } else {
      const { error } = await supabase
        .from('user_settings')
        .insert({ target_calories: targetValue });

      if (error) {
        console.error('Error creating settings:', error);
      } else {
        setIsEditingTarget(false);
        loadData();
      }
    }
  };

  const totalCalories = logs.reduce((sum, log) => sum + log.calories, 0);
  const targetCalories = settings?.target_calories || 2000;
  const difference = totalCalories - targetCalories;
  const percentage = Math.round((totalCalories / targetCalories) * 100);

  const getStatusColor = () => {
    if (percentage < 80) return 'text-orange-600';
    if (percentage > 110) return 'text-red-600';
    return 'text-green-600';
  };

  const getStatusMessage = () => {
    if (percentage < 80) return 'Below target - consider eating more';
    if (percentage > 110) return 'Over target - consider reducing intake';
    return 'On track - great job!';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Daily Summary</h2>

      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="text-blue-600" size={24} />
              <span className="text-lg font-semibold text-gray-700">Daily Target</span>
            </div>
            {!isEditingTarget ? (
              <button
                onClick={() => setIsEditingTarget(true)}
                className="text-blue-600 hover:text-blue-800 transition-colors"
              >
                <Edit2 size={18} />
              </button>
            ) : null}
          </div>

          {isEditingTarget ? (
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={newTarget}
                onChange={(e) => setNewTarget(e.target.value)}
                min="1"
                className="px-3 py-2 border border-gray-300 rounded-lg w-32"
              />
              <span className="text-gray-600">calories</span>
              <button
                onClick={handleUpdateTarget}
                className="flex items-center gap-1 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700"
              >
                <Save size={16} />
                Save
              </button>
              <button
                onClick={() => {
                  setIsEditingTarget(false);
                  setNewTarget(settings?.target_calories.toString() || '2000');
                }}
                className="flex items-center gap-1 bg-gray-300 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-400"
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          ) : (
            <div className="text-4xl font-bold text-blue-900">
              {targetCalories.toLocaleString()} <span className="text-xl font-normal">cal</span>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="text-green-600" size={24} />
            <span className="text-lg font-semibold text-gray-700">Consumed Today</span>
          </div>
          <div className="text-4xl font-bold text-green-900 mb-2">
            {totalCalories.toLocaleString()} <span className="text-xl font-normal">cal</span>
          </div>
          <div className="text-sm text-gray-600">
            {logs.length} {logs.length === 1 ? 'entry' : 'entries'}
          </div>
        </div>

        <div className="bg-gradient-to-r from-gray-50 to-slate-50 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            {difference >= 0 ? (
              <TrendingUp className="text-gray-600" size={24} />
            ) : (
              <TrendingDown className="text-gray-600" size={24} />
            )}
            <span className="text-lg font-semibold text-gray-700">Difference</span>
          </div>
          <div className={`text-4xl font-bold mb-2 ${getStatusColor()}`}>
            {difference >= 0 ? '+' : ''}{difference.toLocaleString()} <span className="text-xl font-normal">cal</span>
          </div>
          <div className="mb-3">
            <div className="text-sm text-gray-600 mb-1">{percentage}% of target</div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  percentage < 80 ? 'bg-orange-500' :
                  percentage > 110 ? 'bg-red-500' :
                  'bg-green-500'
                }`}
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>
          </div>
          <div className={`text-sm font-medium ${getStatusColor()}`}>
            {getStatusMessage()}
          </div>
        </div>

        <div className="text-xs text-gray-500 text-center pt-4 border-t border-gray-200">
          Summary resets daily at midnight
        </div>
      </div>
    </div>
  );
}
