import express from 'express';
import pool from '../config/database';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [plans]: any = await pool.execute('SELECT * FROM plans');
    
    // Convert the rest of strings to numbers
    const plansWithNumbers = plans.map((plan: any) => ({
      ...plan,
      monthly_payment: parseFloat(plan.monthly_payment),
      data_limit: parseFloat(plan.data_limit)
    }));
    
    res.json(plansWithNumbers);
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;