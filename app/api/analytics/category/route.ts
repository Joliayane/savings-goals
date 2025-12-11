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

   
    const [categoryData] = await pool.execute<RowDataPacket[]>(
      `SELECT 
         COALESCE(category, 'Uncategorized') as category,
         COALESCE(SUM(current_amount), 0) as amount
       FROM goals 
       WHERE user_id = ?
       GROUP BY category
       HAVING amount > 0
       ORDER BY amount DESC`,
      [user.userId]
    );


    const total = categoryData.reduce((sum, cat) => sum + parseFloat(cat.amount), 0);
    
    const formattedData = categoryData.map((cat) => ({
      category: cat.category,
      amount: parseFloat(cat.amount),
      percentage: total > 0 ? (parseFloat(cat.amount) / total) * 100 : 0,
    }));

    return NextResponse.json({ 
      category_distribution: formattedData,
      total_amount: total
    });
  } catch (error) {
    console.error('Get category analytics error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}