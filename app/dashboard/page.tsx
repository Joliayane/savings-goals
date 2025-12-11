'use client';

import { useEffect, useState } from 'react';
import { Wallet, Receipt, FolderOpen, Eye } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useRouter } from 'next/navigation';

interface DashboardStats {
  total_budget: number;
  total_spend: number;
  no_of_budgets: number;
}

interface ActivityData {
  category: string;
  saved: number;
  target: number;
}

interface LatestBudget {
  id: number;
  goal_name: string;
  category: string;
  target_amount: number;
  current_amount: number;
  progress_percentage: number;
  remaining: number;
  deadline?: string | null;
  priority?: string;
}

const Dashboard = () => {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<ActivityData[]>([]);
  const [latestBudgets, setLatestBudgets] = useState<LatestBudget[]>([]);
  const [userName, setUserName] = useState<string>('User');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/profile');
      const data = await response.json();
      if (response.ok) {
        setUserName(data.user.name);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/analytics/dashboard');
      const data = await response.json();
      
      if (response.ok) {
        setStats(data.stats);
        setActivity(data.activity);
        setLatestBudgets(data.latest_budgets);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (goalId: number) => {
    router.push(`/goals?id=${goalId}`);
  };

  const getPriorityBadge = (goal: LatestBudget) => {
    if (!goal.deadline) return null;
    
    const deadline = new Date(goal.deadline);
    const now = new Date();
    const daysUntilDeadline = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDeadline < 30 && goal.progress_percentage < 50) {
      return <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full font-medium">High Priority</span>;
    } else if (daysUntilDeadline < 60 && goal.progress_percentage < 75) {
      return <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium">Medium Priority</span>;
    } else if (goal.progress_percentage > 75) {
      return <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">On Track</span>;
    }
    return null;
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">
          Hi, {userName} 👋
        </h1>
        <p className="text-gray-500 mt-2">
          Here's what happening with your money, Lets Manage your expense
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Total Budget */}
        <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-2">Total Target</p>
              <h3 className="text-4xl font-bold text-gray-900">
                ${stats?.total_budget?.toFixed(0) || '0'}
              </h3>
            </div>
            <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center">
              <Wallet className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        {/* Total Spend */}
        <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-2">Total Saved</p>
              <h3 className="text-4xl font-bold text-gray-900">
                ${stats?.total_spend?.toFixed(0) || '0'}
              </h3>
            </div>
            <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center">
              <Receipt className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        {/* No. Of Budget */}
        <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-2">No. Of Goals</p>
              <h3 className="text-4xl font-bold text-gray-900">
                {stats?.no_of_budgets || 0}
              </h3>
            </div>
            <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center">
              <FolderOpen className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Activity Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-8 shadow-sm">
          <h3 className="text-2xl font-bold text-gray-900 mb-8">Activity</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={activity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis 
                dataKey="category" 
                tick={{ fontSize: 13, fill: '#9CA3AF' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 13, fill: '#9CA3AF' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip />
              <Bar dataKey="saved" fill="#6366F1" radius={[8,8,0,0]} />
              <Bar dataKey="target" fill="#C7D2FE" radius={[8,8,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Latest Budgets */}
        <div className="bg-white rounded-2xl p-8 shadow-sm">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Latest Goals</h3>
          <div className="space-y-6">
            {latestBudgets.map((budget) => (
              <div key={budget.id} className="pb-6 border-b border-gray-100 last:border-0">
                <div className="flex items-start gap-4 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-pink-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">{getCategoryIcon(budget.category || '')}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <h4 className="font-bold text-gray-900 text-lg">{budget.goal_name}</h4>
                        <p className="text-sm text-gray-500">{budget.category || 'Uncategorized'}</p>
                        {budget.deadline && (
                          <p className="text-xs text-gray-400 mt-1">
                            Deadline: {new Date(budget.deadline).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-indigo-600 text-xl">
                          ${budget.target_amount.toFixed(0)}
                        </p>
                      </div>
                    </div>
                    {getPriorityBadge(budget) && (
                      <div className="mt-2">{getPriorityBadge(budget)}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2 px-1">
                  <span>${budget.current_amount.toFixed(0)} Saved</span>
                  <span>${budget.remaining.toFixed(0)} Remaining</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mb-3">
                  <div
                    className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${budget.progress_percentage}%` }}
                  />
                </div>
                <button
                  onClick={() => handleViewDetails(budget.id)}
                  className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;