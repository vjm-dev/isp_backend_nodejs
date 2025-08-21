import { Request, Response } from 'express';
import pool from '../config/database';

export const updateUsage = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { amount } = req.body;

    if (!amount || isNaN(amount)) {
      return res.status(400).json({ error: 'Valid amount is required' });
    }

    // Verify user exists
    const [users]: any = await pool.execute(
      'SELECT id FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get current data usage
    const [dataUsage]: any = await pool.execute(
      `SELECT * FROM data_usages 
       WHERE user_id = ? 
       ORDER BY start_date DESC 
       LIMIT 1`,
      [userId]
    );

    if (dataUsage.length === 0) {
      return res.status(404).json({ error: 'Data usage not found' });
    }

    const usage = dataUsage[0];
    const newUsed = parseFloat(usage.used) + parseFloat(amount);

    // Update data usage
    await pool.execute(
      'UPDATE data_usages SET used = ? WHERE id = ?',
      [newUsed, usage.id]
    );

    // Update today's daily usage
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [dailyUsage]: any = await pool.execute(
      `SELECT * FROM daily_usages 
       WHERE data_usage_id = ? AND date = ?`,
      [usage.id, today]
    );

    if (dailyUsage.length > 0) {
      // Update existing entry
      const daily = dailyUsage[0];
      const newDownload = parseFloat(daily.download) + parseFloat(amount);
      const newUpload = parseFloat(daily.upload) + (parseFloat(amount) * 0.2);

      await pool.execute(
        'UPDATE daily_usages SET download = ?, upload = ? WHERE id = ?',
        [newDownload, newUpload, daily.id]
      );
    } else {
      // Create new entry
      await pool.execute(
        `INSERT INTO daily_usages (data_usage_id, date, download, upload) 
         VALUES (?, ?, ?, ?)`,
        [usage.id, today, amount, amount * 0.2]
      );
    }

    res.json({ status: 'success' });
  } catch (error) {
    console.error('Update usage error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};