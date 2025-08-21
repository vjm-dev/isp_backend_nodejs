import { Request, Response } from 'express';
import pool from '../config/database';
import { UserResponse, DataUsage } from '../models/User';

export const getUserData = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    // Get user details
    const [users]: any = await pool.execute(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[0];

    // Get user plan details
    const [plans]: any = await pool.execute(
      'SELECT * FROM plans WHERE id = ?',
      [user.plan_id]
    );

    if (plans.length === 0) {
      return res.status(500).json({ error: 'Plan not found' });
    }

    const plan = plans[0];

    // Get user data usage
    const [dataUsage]: any = await pool.execute(
      `SELECT * FROM data_usages 
       WHERE user_id = ? 
       ORDER BY start_date DESC 
       LIMIT 1`,
      [user.id]
    );

    if (dataUsage.length === 0) {
      return res.status(404).json({ error: 'Data usage not found' });
    }

    const usage = dataUsage[0];
    
    // Get daily usage
    const [dailyUsage]: any = await pool.execute(
      `SELECT * FROM daily_usages 
       WHERE data_usage_id = ? 
       ORDER BY date DESC`,
      [usage.id]
    );

    const usageData: DataUsage = {
      start_date: usage.start_date.toISOString(),
      end_date: usage.end_date.toISOString(),
      used: parseFloat(usage.used),
      limit: parseFloat(usage.limit),
      daily_usage: dailyUsage.map((du: any) => ({
        date: du.date.toISOString(),
        download: parseFloat(du.download),
        upload: parseFloat(du.upload),
      })),
    };

    // Prepare response
    const userResponse: UserResponse = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      planName: plan.name,
      monthlyPayment: parseFloat(plan.monthly_payment),
      data_usage: usageData,
      lastUpdated: new Date().toISOString(),
    };

    res.json(userResponse);
  } catch (error) {
    console.error('Get user data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};