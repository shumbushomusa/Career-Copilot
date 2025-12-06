import React, { useState } from 'react';
import { generateCareerStrategy } from '../services/geminiService';
import { LightBulbIcon, ArrowPathIcon } from '@heroicons/react/24/outline';

const StrategyCenter: React.FC = () => {
  const [goal, setGoal] = useState("");
  const [background, setBackground] = useState("");
  const [strategy, setStrategy] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!goal || !background) return;
    setLoading(true);
    setStrategy(null);
    try {
      const result = await generateCareerStrategy(goal, background);
      setStrategy(result);
    } catch (e) {
      setStrategy("Error generating strategy. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-3">
          <LightBulbIcon className="w-8 h-8 text-yellow-500" /> 
          Career Strategy Center
        </h2>
        <p className="text-slate-600">
          Powered by Gemini 3.0 Pro Thinking Mode. Get a deep, reasoned career path analysis.
        </p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100 grid gap-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Current Background</label>
          <textarea 
            className="w-full border rounded-lg p-3 h-32"
            placeholder="e.g. 3 years as a Junior Developer, proficient in Python..."
            value={background}
            onChange={(e) => setBackground(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Career Goal</label>
          <input 
            type="text"
            className="w-full border rounded-lg p-3"
            placeholder="e.g. Become a CTO of a Fintech startup in 5 years"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
        </div>
        <button 
          onClick={handleGenerate}
          disabled={loading || !goal || !background}
          className="bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 flex justify-center items-center gap-2"
        >
          {loading ? (
            <>
              <ArrowPathIcon className="w-5 h-5 animate-spin" /> Thinking... (This takes a moment)
            </>
          ) : "Generate Strategy"}
        </button>
      </div>

      {strategy && (
        <div className="bg-white p-8 rounded-xl shadow-lg border-t-4 border-indigo-500 animate-fade-in">
          <h3 className="text-xl font-bold mb-4 text-slate-800">Your Tailored Strategy</h3>
          <div className="prose prose-slate max-w-none whitespace-pre-wrap">
            {strategy}
          </div>
        </div>
      )}
    </div>
  );
};

export default StrategyCenter;
