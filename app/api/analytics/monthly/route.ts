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

   
    const [monthlyData] = await pool.execute<RowDataPacket[]>(
      `SELECT 
         DATE_FORMAT(contribution_date, '%Y-%m') as month,
         COALESCE(SUM(amount), 0) as total_amount
       FROM contributions
       WHERE user_id = ?
         AND contribution_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
       GROUP BY DATE_FORMAT(contribution_date, '%Y-%m')
       ORDER BY month ASC`,
      [user.userId]
    );

  
    const formattedData = monthlyData.map((row) => ({
      month: row.month,
      amount: parseFloat(row.total_amount),
    }));

    return NextResponse.json({ monthly_savings: formattedData });
  } catch (error) {
    console.error('Get monthly analytics error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}