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

    const { searchParams } = new URL(request.url);
    const goalId = searchParams.get('goal_id');

    let query = `
      SELECT c.id, c.goal_id, c.amount, c.contribution_date, c.notes, 
             c.created_at, c.updated_at, g.goal_name
      FROM contributions c
      JOIN goals g ON c.goal_id = g.id
      WHERE c.user_id = ?
    `;
    
    const params: any[] = [user.userId];

    if (goalId) {
      query += ' AND c.goal_id = ?';
      params.push(goalId);
    }

    query += ' ORDER BY c.contribution_date DESC, c.created_at DESC';

    const [contributions] = await pool.execute<RowDataPacket[]>(query, params);

    return NextResponse.json({ contributions });
  } catch (error) {
    console.error('Get contributions error:', error);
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
    const { goal_id, amount, contribution_date, notes } = body;

    if (!goal_id || !amount || !contribution_date) {
      return NextResponse.json(
        { error: 'Goal ID, amount, and date are required' },
        { status: 400 }
      );
    }

    const [goals] = await pool.execute<RowDataPacket[]>(
      'SELECT id, current_amount FROM goals WHERE id = ? AND user_id = ?',
      [goal_id, user.userId]
    );

    if (goals.length === 0) {
      return NextResponse.json(
        { error: 'Goal not found' },
        { status: 404 }
      );
    }

    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      const [result] = await connection.execute(
        `INSERT INTO contributions 
         (goal_id, user_id, amount, contribution_date, notes) 
         VALUES (?, ?, ?, ?, ?)`,
        [goal_id, user.userId, amount, contribution_date, notes || null]
      );

      const contributionId = (result as any).insertId;

      const newAmount = goals[0].current_amount + parseFloat(amount);
      await connection.execute(
        'UPDATE goals SET current_amount = ? WHERE id = ?',
        [newAmount, goal_id]
      );

      await connection.commit();

      return NextResponse.json(
        {
          message: 'Contribution added successfully',
          contributionId,
        },
        { status: 201 }
      );
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create contribution error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}