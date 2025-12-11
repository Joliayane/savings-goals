'use client';

import { useEffect, useState } from 'react';
import { Edit2, Trash2, X, Filter, Plus } from 'lucide-react';

interface Contribution {
  id: number;
  goal_id: number;
  goal_name: string;
  amount: number | string;
  contribution_date: string;
  notes?: string;
}

interface Goal {
  id: number;
  goal_name: string;
}

const ContributionsPage = () => {
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [filteredContributions, setFilteredContributions] = useState<Contribution[]>([]);
  const [selectedGoalFilter, setSelectedGoalFilter] = useState<string>('all');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingContribution, setEditingContribution] = useState<Contribution | null>(null);
  const [formData, setFormData] = useState({
    goal_id: '',
    amount: '',
    contribution_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    fetchContributions();
    fetchGoals();
  }, []);

  useEffect(() => {
    if (selectedGoalFilter === 'all') {
      setFilteredContributions(contributions);
    } else {
      setFilteredContributions(
        contributions.filter((c) => c.goal_id === Number(selectedGoalFilter))
      );
    }
  }, [selectedGoalFilter, contributions]);

  const fetchContributions = async () => {
    try {
      const response = await fetch('/api/contributions');
      const data = await response.json();
      if (response.ok) {
        setContributions(data.contributions);
        setFilteredContributions(data.contributions);
      }
    } catch (error) {
      console.error('Error fetching contributions:', error);
    }
  };

  const fetchGoals = async () => {
    try {
      const response = await fetch('/api/goals');
      const data = await response.json();
      if (response.ok) {
        setGoals(data.goals);
      }
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  const handleAddContribution = () => {
    setFormData({
      goal_id: goals.length > 0 ? goals[0].id.toString() : '',
      amount: '',
      contribution_date: new Date().toISOString().split('T')[0],
      notes: '',
    });
    setShowAddModal(true);
  };

  const handleEdit = (contribution: Contribution) => {
    setEditingContribution(contribution);
    setFormData({
      goal_id: contribution.goal_id.toString(),
      amount: String(contribution.amount),
      contribution_date: contribution.contribution_date,
      notes: contribution.notes || '',
    });
    setShowEditModal(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/contributions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal_id: parseInt(formData.goal_id),
          amount: parseFloat(formData.amount),
          contribution_date: formData.contribution_date,
          notes: formData.notes,
        }),
      });

      if (response.ok) {
        fetchContributions();
        handleCloseModal();
      }
    } catch (error) {
      console.error('Error adding contribution:', error);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContribution) return;

    try {
      const response = await fetch(`/api/contributions/${editingContribution.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(formData.amount),
          contribution_date: formData.contribution_date,
          notes: formData.notes,
        }),
      });

      if (response.ok) {
        fetchContributions();
        handleCloseModal();
      }
    } catch (error) {
      console.error('Error updating contribution:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this contribution?')) return;

    try {
      const response = await fetch(`/api/contributions/${id}`, { method: 'DELETE' });
      if (response.ok) fetchContributions();
    } catch (error) {
      console.error('Error deleting contribution:', error);
    }
  };

  const handleCloseModal = () => {
    setShowEditModal(false);
    setShowAddModal(false);
    setEditingContribution(null);
    setFormData({
      goal_id: '',
      amount: '',
      contribution_date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  const getTotalAmount = () => {
    return filteredContributions.reduce(
      (sum, c) => sum + Number(c.amount || 0),
      0
    );
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Contributions Log</h1>
          <p className="text-gray-600 mt-1">
            View and manage all your savings contributions
          </p>
        </div>
        <button
          onClick={handleAddContribution}
          disabled={goals.length === 0}
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <Plus className="w-5 h-5" />
          Add Contribution
        </button>
      </div>

      {/* Stats + Filter */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="md:col-span-1 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-600 mb-1">Total Contributions</p>
          <p className="text-2xl font-bold text-indigo-600">
            {filteredContributions.length}
          </p>
        </div>

        <div className="md:col-span-1 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm text-gray-600 mb-1">Total Amount</p>
          <p className="text-2xl font-bold text-green-600">
            ${getTotalAmount().toFixed(2)}
          </p>
        </div>

        <div className="md:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-600" />
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Goal
              </label>
              <select
                value={selectedGoalFilter}
                onChange={(e) => setSelectedGoalFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent  text-black"
              >
                <option value="all">All Goals</option>
                {goals.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.goal_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Contributions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Goal Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Notes
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {filteredContributions.length > 0 ? (
                filteredContributions.map((contribution) => (
                  <tr
                    key={contribution.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        {new Date(contribution.contribution_date).toLocaleDateString(
                          'en-US',
                          { month: 'short', day: 'numeric', year: 'numeric' }
                        )}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-900">
                        {contribution.goal_name}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-green-600">
                        ${Number(contribution.amount).toFixed(2)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {contribution.notes || '-'}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(contribution)}
                          className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(contribution.id)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <p className="text-lg font-medium mb-1">
                        No contributions found
                      </p>
                      <p className="text-sm">
                        {selectedGoalFilter === 'all'
                          ? 'Start adding contributions to your goals!'
                          : 'No contributions for this goal yet.'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Add Contribution</h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Goal *
                </label>
                <select
                  required
                  value={formData.goal_id}
                  onChange={(e) => setFormData({ ...formData, goal_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500  text-black"
                >
                  {goals.map((goal) => (
                    <option key={goal.id} value={goal.id}>{goal.goal_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount *
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg  text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.contribution_date}
                  onChange={(e) =>
                    setFormData({ ...formData, contribution_date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg  text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg  text-black"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddSubmit}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg"
                >
                  Add Contribution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editingContribution && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Edit Contribution</h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Goal
                </label>
                <input
                  type="text"
                  value={editingContribution.goal_name}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount *
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.contribution_date}
                  onChange={(e) =>
                    setFormData({ ...formData, contribution_date: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg  text-black"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleEditSubmit}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContributionsPage;