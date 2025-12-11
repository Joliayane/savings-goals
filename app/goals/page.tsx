'use client';

import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

interface Goal {
  id: number;
  goal_name: string;
  description?: string;
  target_amount: number;
  current_amount: number;
  deadline?: string;
  priority: 'High' | 'Medium' | 'Low';
  category?: string;
  progress_percentage: number;
}

const CATEGORIES = [
  { value: '', label: 'Select a category' },
  { value: 'Shopping', label: '🛍️ Shopping' },
  { value: 'Home', label: '🏠 Home' },
  { value: 'Garden', label: '🌿 Garden' },
  { value: 'Car', label: '🚗 Car' },
  { value: 'Youtube', label: '📹 Youtube' },
  { value: 'Travel', label: '✈️ Travel' },
  { value: 'Emergency', label: '🚨 Emergency' },
  { value: 'Investment', label: '💰 Investment' },
];

const GoalsPage = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [selectedGoalId, setSelectedGoalId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    goal_name: '',
    description: '',
    target_amount: '',
    current_amount: '0',
    deadline: '',
    priority: 'Medium' as 'High' | 'Medium' | 'Low',
    category: '',
  });

  const formatNumber = (value: number | undefined | null): string => {
    if (value === null || value === undefined || isNaN(value)) {
      return '0';
    }
    return Number(value).toFixed(0);
  };

  // Format date for input field (YYYY-MM-DD)
  const formatDateForInput = (dateString?: string): string => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return '';
    }
  };

  useEffect(() => {
    fetchGoals();

    const urlParams = new URLSearchParams(window.location.search);
    const goalId = urlParams.get('id');
    if (goalId) {
      setSelectedGoalId(Number(goalId));
      setTimeout(() => {
        const element = document.getElementById(`goal-${goalId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.classList.add('ring-4', 'ring-indigo-400');
          setTimeout(() => {
            element.classList.remove('ring-4', 'ring-indigo-400');
          }, 2000);
        }
      }, 100);
    }
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await fetch('/api/goals', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      const data = await response.json();
      if (response.ok) {
        setGoals(data.goals);
      } else {
        console.error('Failed to fetch goals:', data.error);
      }
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  const handleSubmit = async () => {
    if (!formData.goal_name || !formData.target_amount) {
      alert('Please fill in all required fields');
      return;
    }

    const url = editingGoal ? `/api/goals/${editingGoal.id}` : '/api/goals';
    const method = editingGoal ? 'PUT' : 'POST';

    // Prepare payload - only send non-empty values
    const payload: any = {
      goal_name: formData.goal_name,
      target_amount: parseFloat(formData.target_amount) || 0,
      current_amount: parseFloat(formData.current_amount) || 0,
      priority: formData.priority,
    };

    // Only add optional fields if they have values
    if (formData.description && formData.description.trim() !== '') {
      payload.description = formData.description;
    } else {
      payload.description = null;
    }

    if (formData.deadline && formData.deadline.trim() !== '') {
      payload.deadline = formData.deadline;
    } else {
      payload.deadline = null;
    }

    if (formData.category && formData.category.trim() !== '') {
      payload.category = formData.category;
    } else {
      payload.category = null;
    }

    console.log('Submitting payload:', payload);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log('Response status:', response.status);
      console.log('Response data:', data);

      if (response.ok) {
        fetchGoals();
        handleCloseModal();
      } else {
        if (response.status === 401) {
          alert('Unauthorized. Please log in again.');
        } else {
          console.error('Server error:', data);
          alert(data.error || data.message || 'Failed to save goal');
        }
      }
    } catch (error) {
      console.error('Error saving goal:', error);
      alert('An error occurred while saving the goal. Check console for details.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this goal?')) return;

    try {
      const response = await fetch(`/api/goals/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (response.ok) {
        fetchGoals();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete goal');
      }
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setFormData({
      goal_name: goal.goal_name,
      description: goal.description || '',
      target_amount: goal.target_amount.toString(),
      current_amount: goal.current_amount.toString(),
      deadline: formatDateForInput(goal.deadline),
      priority: goal.priority,
      category: goal.category || '',
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingGoal(null);
    setFormData({
      goal_name: '',
      description: '',
      target_amount: '',
      current_amount: '0',
      deadline: '',
      priority: 'Medium',
      category: '',
    });
  };

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      Shopping: '🛍️',
      Home: '🏠',
      Garden: '🌿',
      Car: '🚗',
      Youtube: '📹',
      Travel: '✈️',
      Emergency: '🚨',
      Investment: '💰',
    };
    return icons[category] || '📊';
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      Shopping: 'from-pink-400 to-pink-600',
      Home: 'from-blue-400 to-blue-600',
      Garden: 'from-green-400 to-green-600',
      Car: 'from-cyan-400 to-cyan-600',
      Youtube: 'from-gray-400 to-gray-600',
      Travel: 'from-purple-400 to-purple-600',
      Emergency: 'from-red-400 to-red-600',
      Investment: 'from-yellow-400 to-yellow-600',
    };
    return colors[category] || 'from-indigo-400 to-indigo-600';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-700';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'Low':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatDeadline = (deadline?: string) => {
    if (!deadline) return 'No deadline';
    const date = new Date(deadline);
    const now = new Date();
    const daysUntil = Math.ceil(
      (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntil < 0) return '⚠️ Overdue';
    if (daysUntil === 0) return '⚠️ Due today';
    if (daysUntil === 1) return '⏰ Due tomorrow';
    if (daysUntil <= 7) return `⏰ ${daysUntil} days left`;
    return date.toLocaleDateString();
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">My Goals</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* ADD NEW GOAL CARD */}
        <div
          onClick={() => setShowModal(true)}
          className="bg-gray-100 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors min-h-[280px] border-2 border-dashed border-gray-300"
        >
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4">
            <Plus className="w-8 h-8 text-gray-600" />
          </div>
          <p className="text-lg font-semibold text-gray-700">
            Create New Goal
          </p>
        </div>

        {/* GOAL CARDS */}
        {goals.map((goal) => (
          <div
            key={goal.id}
            id={`goal-${goal.id}`}
            className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all relative min-h-[280px] flex flex-col"
          >
            {/* HEADER */}
            <div className="flex items-start gap-4 mb-4">
              <div
                className={`w-14 h-14 bg-gradient-to-br ${getCategoryColor(
                  goal.category || ''
                )} rounded-xl flex items-center justify-center flex-shrink-0 text-2xl`}
              >
                {getCategoryIcon(goal.category || '')}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-bold text-gray-900 mb-1">
                  {goal.goal_name}
                </h3>
                <p className="text-sm text-gray-500">
                  {goal.category || 'Uncategorized'}
                </p>
                <span
                  className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                    goal.priority
                  )}`}
                >
                  {goal.priority} Priority
                </span>
              </div>

              {/* PRICE */}
              <div className="text-right">
                <p className="text-2xl font-bold text-indigo-600">
                  ${formatNumber(goal.target_amount)}
                </p>
                <p className="text-xs text-gray-500 mt-1">Target</p>
              </div>
            </div>

            {/* EDIT + DELETE BUTTONS */}
            <div className="flex justify-end gap-2 mb-4">
              <button
                onClick={() => handleEdit(goal)}
                className="p-2 bg-gray-100 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(goal.id)}
                className="p-2 bg-gray-100 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {goal.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {goal.description}
              </p>
            )}

            {goal.deadline && (
              <div className="mb-3">
                <p className="text-sm text-gray-700 font-medium">
                  {formatDeadline(goal.deadline)}
                </p>
              </div>
            )}

            <div className="flex-1"></div>

            {/* PROGRESS */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>${formatNumber(goal.current_amount)} Saved</span>
                <span>
                  $
                  {formatNumber(
                    (goal.target_amount || 0) - (goal.current_amount || 0)
                  )}{' '}
                  Remaining
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(goal.progress_percentage || 0, 100)}%`,
                  }}
                />
              </div>
              <p className="text-center text-sm font-semibold text-indigo-600">
                {goal.progress_percentage || 0}% Complete
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingGoal ? 'Edit Goal' : 'Add New Goal'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Goal Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.goal_name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      goal_name: e.target.value,
                    })
                  }
                  placeholder="Enter goal name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Optional description"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Amount *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0"
                    value={formData.target_amount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        target_amount: e.target.value,
                      })
                    }
                    placeholder="0.00"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-black"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Amount
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.current_amount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        current_amount: e.target.value,
                      })
                    }
                    placeholder="0.00"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deadline
                </label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      deadline: e.target.value,
                    })
                  }
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        priority: e.target.value as 'High' | 'Medium' | 'Low',
                      })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-700"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-700"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  {editingGoal ? 'Update Goal' : 'Create Goal'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalsPage;