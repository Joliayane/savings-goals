import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket } from 'mysql2/promise';

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const [budgetResult] = await pool.execute<RowDataPacket[]>(
      'SELECT COALESCE(SUM(target_amount), 0) as total_budget FROM goals WHERE user_id = ?',
      [user.userId]
    );

    const [spendResult] = await pool.execute<RowDataPacket[]>(
      'SELECT COALESCE(SUM(current_amount), 0) as total_spend FROM goals WHERE user_id = ?',
      [user.userId]
    );

    const [countResult] = await pool.execute<RowDataPacket[]>(
      'SELECT COUNT(*) as budget_count FROM goals WHERE user_id = ? AND status = "Active"',
      [user.userId]
    );

    const [activityData] = await pool.execute<RowDataPacket[]>(
      `SELECT 
         COALESCE(category, 'Uncategorized') as category,
         COALESCE(SUM(current_amount), 0) as spent,
         COALESCE(SUM(target_amount), 0) as budget
       FROM goals 
       WHERE user_id = ?
       GROUP BY category
       ORDER BY spent DESC`,
      [user.userId]
    );

  
    const [latestBudgets] = await pool.execute<RowDataPacket[]>(
      `SELECT 
         id, goal_name, category, target_amount, current_amount, deadline, priority,
         CASE 
           WHEN target_amount > 0 THEN ROUND((current_amount / target_amount) * 100, 2)
           ELSE 0 
         END as progress_percentage,
         (target_amount - current_amount) as remaining
       FROM goals 
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 5`,
      [user.userId]
    );

    return NextResponse.json({
      stats: {
        total_budget: Number(budgetResult[0].total_budget),
        total_spend: Number(spendResult[0].total_spend),
        no_of_budgets: Number(countResult[0].budget_count),
      },
      activity: activityData.map(row => ({
        category: row.category,
        saved: Number(row.spent),     
        target: Number(row.budget)     
      })),

      latest_budgets: latestBudgets.map(row => ({
        id: row.id,
        goal_name: row.goal_name,
        category: row.category,
        target_amount: Number(row.target_amount),
        current_amount: Number(row.current_amount),
        remaining: Number(row.remaining),
        progress_percentage: Number(row.progress_percentage),
        deadline: row.deadline,
        priority: row.priority
      })),
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}