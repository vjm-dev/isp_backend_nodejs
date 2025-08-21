import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  //connectionLimit: 10,
  //acquireTimeout: 60000,
  //timeout: 60000,
};

const pool = mysql.createPool(dbConfig);

export default pool;