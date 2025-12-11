import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { RowDataPacket } from 'mysql2/promise';


export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const [contributions] = await pool.execute<RowDataPacket[]>(
      `SELECT c.id, c.goal_id, c.amount, c.contribution_date, c.notes, 
              c.created_at, c.updated_at, g.goal_name
       FROM contributions c
       JOIN goals g ON c.goal_id = g.id
       WHERE c.id = ? AND c.user_id = ?`,
      [params.id, user.userId]
    );

    if (contributions.length === 0) {
      return NextResponse.json(
        { error: 'Contribution not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ contribution: contributions[0] });
  } catch (error) {
    console.error('Get contribution error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { amount, contribution_date, notes } = body;

    const [contributions] = await pool.execute<RowDataPacket[]>(
      'SELECT id, goal_id, amount as old_amount FROM contributions WHERE id = ? AND user_id = ?',
      [params.id, user.userId]
    );

    if (contributions.length === 0) {
      return NextResponse.json(
        { error: 'Contribution not found' },
        { status: 404 }
      );
    }

    const contribution = contributions[0];
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      const updates: string[] = [];
      const values: any[] = [];

      if (amount !== undefined) {
        updates.push('amount = ?');
        values.push(amount);
      }
      if (contribution_date !== undefined) {
        updates.push('contribution_date = ?');
        values.push(contribution_date);
      }
      if (notes !== undefined) {
        updates.push('notes = ?');
        values.push(notes);
      }

      if (updates.length > 0) {
        values.push(params.id);
        await connection.execute(
          `UPDATE contributions SET ${updates.join(', ')} WHERE id = ?`,
          values
        );
      }

      if (amount !== undefined && amount !== contribution.old_amount) {
        const difference = parseFloat(amount) - contribution.old_amount;
        await connection.execute(
          'UPDATE goals SET current_amount = current_amount + ? WHERE id = ?',
          [difference, contribution.goal_id]
        );
      }

      await connection.commit();

      return NextResponse.json({ message: 'Contribution updated successfully' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update contribution error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const [contributions] = await pool.execute<RowDataPacket[]>(
      'SELECT goal_id, amount FROM contributions WHERE id = ? AND user_id = ?',
      [params.id, user.userId]
    );

    if (contributions.length === 0) {
      return NextResponse.json(
        { error: 'Contribution not found' },
        { status: 404 }
      );
    }

    const contribution = contributions[0];
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      await connection.execute(
        'DELETE FROM contributions WHERE id = ?',
        [params.id]
      );

      await connection.execute(
        'UPDATE goals SET current_amount = current_amount - ? WHERE id = ?',
        [contribution.amount, contribution.goal_id]
      );

      await connection.commit();

      return NextResponse.json({ message: 'Contribution deleted successfully' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete contribution error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}