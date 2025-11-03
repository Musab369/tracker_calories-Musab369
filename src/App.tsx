import { useState } from 'react';
import { Utensils } from 'lucide-react';
import FoodDatabase from './components/FoodDatabase';
import DailyLogger from './components/DailyLogger';
import CalorieSummary from './components/CalorieSummary';

function App() {
  const [activeTab, setActiveTab] = useState<'logger' | 'database'>('logger');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Utensils className="text-green-600" size={40} />
            <h1 className="text-4xl font-bold text-gray-800">Daily Calorie Tracker</h1>
          </div>
          <p className="text-gray-600">Track your daily food intake and reach your calorie goals</p>
        </header>

        <div className="mb-6 flex justify-center gap-4">
          <button
            onClick={() => setActiveTab('logger')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'logger'
                ? 'bg-green-600 text-white shadow-lg scale-105'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Daily Log
          </button>
          <button
            onClick={() => setActiveTab('database')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'database'
                ? 'bg-blue-600 text-white shadow-lg scale-105'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Food Database
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {activeTab === 'logger' ? <DailyLogger /> : <FoodDatabase />}
          </div>
          <div className="lg:col-span-1">
            <CalorieSummary />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
