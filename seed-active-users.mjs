import mysql from 'mysql2/promise';

const config = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'musicstream',
};

async function seed() {
  const connection = await mysql.createConnection(config);
  
  try {
    // Get current user IDs
    const [users] = await connection.query('SELECT id FROM users LIMIT 5');
    
    if (users.length === 0) {
      console.log('No users found. Please create users first.');
      return;
    }
    
    // Clear existing active users
    await connection.query('DELETE FROM active_users');
    
    // Add test active users
    for (const user of users) {
      await connection.query(
        'INSERT INTO active_users (userId, status, lastActivityAt) VALUES (?, ?, NOW())',
        [user.id, 'online']
      );
    }
    
    console.log(`Added ${users.length} active users`);
    
    // Add video invite pricing
    await connection.query('DELETE FROM video_invite_pricing');
    
    const pricingData = [
      [15, 100, 299],  // 15 min: 100 points or $2.99
      [30, 200, 499],  // 30 min: 200 points or $4.99
      [60, 350, 899],  // 60 min: 350 points or $8.99
    ];
    
    for (const [duration, points, price] of pricingData) {
      await connection.query(
        'INSERT INTO video_invite_pricing (durationMinutes, pointsCost, priceUSD) VALUES (?, ?, ?)',
        [duration, points, price]
      );
    }
    
    console.log('Added video invite pricing tiers');
    
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await connection.end();
  }
}

seed();
