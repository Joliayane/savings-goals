import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket } from 'mysql2/promise';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const [goals] = await pool.execute<RowDataPacket[]>(
      `SELECT id, goal_name, description, target_amount, current_amount, 
              deadline, priority, category, status, created_at, updated_at
       FROM goals 
       WHERE id = ? AND user_id = ?`,
      [id, user.userId]
    );

    if (goals.length === 0) {
      return NextResponse.json(
        { error: 'Goal not found' },
        { status: 404 }
      );
    }

    const goal = goals[0];
    const progress_percentage = goal.target_amount > 0 
      ? Math.round((goal.current_amount / goal.target_amount) * 100) 
      : 0;

    return NextResponse.json({ 
      goal: { ...goal, progress_percentage } 
    });
  } catch (error) {
    console.error('Get goal error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    
    console.log('PUT request for goal ID:', id);
    console.log('Request body:', body);

    const {
      goal_name,
      description,
      target_amount,
      current_amount,
      deadline,
      priority,
      category,
      status,
    } = body;

    // Verify the goal exists and belongs to the user
    const [goals] = await pool.execute<RowDataPacket[]>(
      'SELECT id FROM goals WHERE id = ? AND user_id = ?',
      [id, user.userId]
    );

    if (goals.length === 0) {
      return NextResponse.json(
        { error: 'Goal not found' },
        { status: 404 }
      );
    }

    const updates: string[] = [];
    const values: any[] = [];

    // Only update fields that are present in the request (including null values)
    if (goal_name !== undefined) {
      updates.push('goal_name = ?');
      values.push(goal_name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (target_amount !== undefined) {
      updates.push('target_amount = ?');
      values.push(target_amount);
    }
    if (current_amount !== undefined) {
      updates.push('current_amount = ?');
      values.push(current_amount);
    }
    if (deadline !== undefined) {
      updates.push('deadline = ?');
      values.push(deadline);
    }
    if (priority !== undefined) {
      updates.push('priority = ?');
      values.push(priority);
    }
    if (category !== undefined) {
      updates.push('category = ?');
      values.push(category);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    // Add updated_at timestamp
    updates.push('updated_at = NOW()');
    values.push(id);

    console.log('SQL updates:', updates);
    console.log('SQL values:', values);

    await pool.execute(
      `UPDATE goals SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    // Fetch and return the updated goal
    const [updatedGoals] = await pool.execute<RowDataPacket[]>(
      `SELECT id, goal_name, description, target_amount, current_amount, 
              deadline, priority, category, status, created_at, updated_at
       FROM goals 
       WHERE id = ?`,
      [id]
    );

    const updatedGoal = updatedGoals[0];
    const progress_percentage = updatedGoal.target_amount > 0 
      ? Math.round((updatedGoal.current_amount / updatedGoal.target_amount) * 100) 
      : 0;

    return NextResponse.json({ 
      message: 'Goal updated successfully',
      goal: { ...updatedGoal, progress_percentage }
    });
  } catch (error) {
    console.error('Update goal error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const [result] = await pool.execute(
      'DELETE FROM goals WHERE id = ? AND user_id = ?',
      [id, user.userId]
    );

    if ((result as any).affectedRows === 0) {
      return NextResponse.json(
        { error: 'Goal not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    console.error('Delete goal error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}