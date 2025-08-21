import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/database';
import { UserResponse, DataUsage } from '../models/User';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user by email
    const [users]: any = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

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

    let usageData: DataUsage;

    if (dataUsage.length > 0) {
      const usage = dataUsage[0];
      
      // Get daily usage
      const [dailyUsage]: any = await pool.execute(
        `SELECT * FROM daily_usages 
         WHERE data_usage_id = ? 
         ORDER BY date DESC`,
        [usage.id]
      );

      usageData = {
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
    } else {
      // Create default data usage if none exists
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 30);

      usageData = {
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        used: 0,
        limit: parseFloat(plan.data_limit),
        daily_usage: [],
      };

      // Insert into database
      const [result]: any = await pool.execute(
        `INSERT INTO data_usages (user_id, start_date, end_date, used, limit) 
         VALUES (?, ?, ?, ?, ?)`,
        [user.id, startDate, endDate, 0, plan.data_limit]
      );

      // Generate some sample daily usage data
      for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (29 - i));
        const download = Math.random() * (plan.data_limit / 30) * 0.8;
        const upload = download * 0.2;

        await pool.execute(
          `INSERT INTO daily_usages (data_usage_id, date, download, upload) 
           VALUES (?, ?, ?, ?)`,
          [result.insertId, date, download, upload]
        );

        usageData.daily_usage.push({
          date: date.toISOString(),
          download,
          upload,
        });
      }
    }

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
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};