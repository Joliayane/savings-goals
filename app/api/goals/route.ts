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

    const [goals] = await pool.execute<RowDataPacket[]>(
      `SELECT id, goal_name, description, target_amount, current_amount, 
              deadline, priority, category, status, created_at, updated_at
       FROM goals 
       WHERE user_id = ? 
       ORDER BY created_at DESC`,
      [user.userId]
    );

    const goalsWithProgress = goals.map((goal) => ({
      ...goal,
      progress_percentage: goal.target_amount > 0 
        ? Math.round((goal.current_amount / goal.target_amount) * 100) 
        : 0,
    }));

    return NextResponse.json({ goals: goalsWithProgress });
  } catch (error) {
    console.error('Get goals error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      goal_name,
      description,
      target_amount,
      current_amount = 0,
      deadline,
      priority = 'Medium',
      category,
    } = body;

    if (!goal_name || !target_amount) {
      return NextResponse.json(
        { error: 'Goal name and target amount are required' },
        { status: 400 }
      );
    }

    const [result] = await pool.execute(
      `INSERT INTO goals 
       (user_id, goal_name, description, target_amount, current_amount, deadline, priority, category) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.userId,
        goal_name,
        description || null,
        target_amount,
        current_amount,
        deadline || null,
        priority,
        category || null,
      ]
    );

    const goalId = (result as any).insertId;

    return NextResponse.json(
      {
        message: 'Goal created successfully',
        goalId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create goal error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}