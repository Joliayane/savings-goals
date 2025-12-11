'use client';

import { useEffect, useState } from 'react';
import { Plus, X, TrendingUp, Edit2, Trash2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Goal {
  id: number;
  goal_name: string;
  target_amount: number;
  current_amount: number;
  progress_percentage: number;
}

interface Contribution {
  id: number;
  amount: number | string;
  contribution_date: string;
  notes?: string;
}

const ProgressPage = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingContribution, setEditingContribution] = useState<Contribution | null>(null);
  const [formData, setFormData] = useState({
    amount: '',
    contribution_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    fetchGoals();
  }, []);

  useEffect(() => {
    if (selectedGoal) {
      fetchContributions(selectedGoal.id);
    }
  }, [selectedGoal]);

  const fetchGoals = async () => {
    try {
      const response = await fetch('/api/goals');
      const data = await response.json();
      if (response.ok) {
        setGoals(data.goals);
        if (data.goals.length > 0 && !selectedGoal) {
          setSelectedGoal(data.goals[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  const fetchContributions = async (goalId: number) => {
    try {
      const response = await fetch(`/api/contributions?goal_id=${goalId}`);
      const data = await response.json();
      if (response.ok) {
        setContributions(data.contributions);
      }
    } catch (error) {
      console.error('Error fetching contributions:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoal) return;

    const payload = {
      amount: parseFloat(formData.amount),
      contribution_date: formData.contribution_date,
      notes: formData.notes,
    };

    try {
      if (editMode && editingContribution) {
        await fetch(`/api/contributions/${editingContribution.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch('/api/contributions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, goal_id: selectedGoal.id }),
        });
      }

      fetchGoals();
      fetchContributions(selectedGoal.id);
      handleCloseModal();
    } catch (error) {
      console.error('Error saving contribution:', error);
    }
  };

  const handleEditContribution = (contribution: Contribution) => {
    setEditMode(true);
    setEditingContribution(contribution);
    setFormData({
      amount: contribution.amount.toString(),
      contribution_date: contribution.contribution_date,
      notes: contribution.notes || '',
    });
    setShowModal(true);
  };

  const handleDeleteContribution = async (id: number) => {
    if (!confirm('Are you sure you want to delete this contribution?')) return;
    if (!selectedGoal) return;

    try {
      await fetch(`/api/contributions/${id}`, {
        method: 'DELETE',
      });

      fetchGoals();
      fetchContributions(selectedGoal.id);
    } catch (error) {
      console.error('Error deleting contribution:', error);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setEditingContribution(null);
    setFormData({
      amount: '',
      contribution_date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  const chartData = contributions
    .sort((a, b) => new Date(a.contribution_date).getTime() - new Date(b.contribution_date).getTime())
    .reduce((acc, contrib, index) => {
      const amountNum = Number(contrib.amount) || 0;

      const runningTotal =
        index === 0 ? amountNum : acc[index - 1].total + amountNum;

      acc.push({
        date: new Date(contrib.contribution_date).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        total: runningTotal,
      });
      return acc;
    }, [] as { date: string; total: number }[]);

  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Savings Progress</h1>
          <p className="text-gray-600 mt-1">Track your progress and add contributions</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          disabled={!selectedGoal}
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
        >
          <Plus className="w-5 h-5" />
          Add Contribution
        </button>
      </div>

      {/* SELECT GOAL */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Goal</label>
        <select
          value={selectedGoal?.id || ''}
          onChange={(e) => {
            const goal = goals.find((g) => g.id === Number(e.target.value));
            setSelectedGoal(goal || null);
          }}
          className="w-full max-w-md px-4 py-3 border rounded-lg  text-black"
        >
          {goals.map((goal) => (
            <option key={goal.id} value={goal.id}>
              {goal.goal_name}
            </option>
          ))}
        </select>
      </div>

      {selectedGoal ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* PROGRESS CARD */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {selectedGoal.goal_name}
                  </h3>
                  <p className="text-sm text-gray-600">Progress Overview</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Target</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${Number(selectedGoal.target_amount).toFixed(2)}
                  </p>
                </div>

                <div className="bg-indigo-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Current</p>
                  <p className="text-2xl font-bold text-indigo-600">
                    ${Number(selectedGoal.current_amount).toFixed(2)}
                  </p>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Remaining</p>
                  <p className="text-2xl font-bold text-green-600">
                    ${Number(selectedGoal.target_amount - selectedGoal.current_amount).toFixed(2)}
                  </p>
                </div>
              </div>

              {/* PROGRESS BAR */}
              <div className="mb-6">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-medium text-gray-700">Progress</span>
                  <span className="font-bold text-indigo-600">
                    {selectedGoal.progress_percentage}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className="bg-indigo-600 h-4 rounded-full transition-all"
                    style={{ width: `${selectedGoal.progress_percentage}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* CHART */}
            <div className="bg-white rounded-xl p-6 shadow-sm border">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Progress Over Time</h3>

              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="total" stroke="#4f46e5" strokeWidth={3} dot />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-gray-500">
                  No contributions yet
                </div>
              )}
            </div>
          </div>

          {/* RECENT CONTRIBUTIONS */}
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Contributions</h3>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {contributions.length > 0 ? (
                contributions.slice(0, 10).map((contrib) => (
                  <div key={contrib.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        ${Number(contrib.amount).toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(contrib.contribution_date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>

                      {contrib.notes && (
                        <p className="text-xs text-gray-600 italic mt-1">"{contrib.notes}"</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={() => handleEditContribution(contrib)}>
                        <Edit2 className="w-4 h-4 text-gray-500" />
                      </button>

                      <button onClick={() => handleDeleteContribution(contrib.id)}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center py-6 text-gray-500">No contributions yet</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl p-12 text-center border shadow-sm">
          <p className="text-gray-500 text-lg">No goals found. Create one first.</p>
        </div>
      )}

      {/* MODAL */}
      {showModal && selectedGoal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {editMode ? 'Edit Contribution' : 'Add Contribution'}
              </h2>
              <button onClick={handleCloseModal}>
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-black" >Goal</label>
                <input
                  type="text"
                  disabled
                  value={selectedGoal.goal_name}
                  className="w-full px-4 py-2 border bg-gray-100 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-black">Amount *</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-black">Date *</label>
                <input
                  type="date"
                  required
                  value={formData.contribution_date}
                  onChange={(e) =>
                    setFormData({ ...formData, contribution_date: e.target.value })
                  }
                  className="w-full px-4 py-2 border rounded-lg text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-black">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border rounded-lg text-black"
                ></textarea>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 py-2 border rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex-1 py-2 bg-indigo-600 text-white rounded-lg"
                >
                  {editMode ? 'Update Contribution' : 'Add Contribution'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressPage;