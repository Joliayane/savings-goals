const mysql = require('mysql2/promise');
require('dotenv').config({ path: '.env.local' });

async function testConnection() {
  console.log('🔍 Testing database connection...\n');
  
  console.log('Configuration:');
  console.log('- Host:', process.env.DB_HOST);
  console.log('- User:', process.env.DB_USER);
  console.log('- Database:', process.env.DB_NAME);
  console.log('- Port:', process.env.DB_PORT);
  console.log('- Password:', process.env.DB_PASSWORD ? '***SET***' : '❌ NOT SET');
  console.log('');

  // Test 1: Try to connect without database
  console.log('Test 1: Connecting to MySQL server...');
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT) || 3306,
    });
    
    console.log('✅ Connected to MySQL server!\n');
    
    // Check if database exists
    console.log('Test 2: Checking if database exists...');
    const [databases] = await connection.execute('SHOW DATABASES');
    const dbExists = databases.some(db => db.Database === process.env.DB_NAME);
    
    if (dbExists) {
      console.log('✅ Database "savings_tracker" exists\n');
    } else {
      console.log('❌ Database "savings_tracker" does NOT exist');
      console.log('Available databases:', databases.map(db => db.Database).join(', '));
      console.log('\nCreating database...');
      await connection.execute(`CREATE DATABASE ${process.env.DB_NAME}`);
      console.log('✅ Database created!\n');
    }
    
    await connection.end();
    
    // Test 3: Connect to specific database
    console.log('Test 3: Connecting to savings_tracker database...');
    const dbConnection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      port: Number(process.env.DB_PORT) || 3306,
    });
    
    console.log('✅ Connected to database!\n');
    
    // Test tables
    console.log('Test 4: Checking tables...');
    const [tables] = await dbConnection.execute('SHOW TABLES');
    
    if (tables.length === 0) {
      console.log('⚠️  No tables found. You need to run your schema.sql file.');
      console.log('\nTo create tables, run:');
      console.log('mysql -u root -p savings_tracker < database/schema.sql');
    } else {
      console.log('✅ Tables found:', tables.length);
      tables.forEach(table => {
        const tableName = table[`Tables_in_${process.env.DB_NAME}`];
        console.log('   -', tableName);
      });
    }
    
    // Test users table
    try {
      const [rows] = await dbConnection.execute('SELECT COUNT(*) as count FROM users');
      console.log('\n✅ Users table exists - Total users:', rows[0].count);
    } catch (error) {
      console.log('\n❌ Users table error:', error.message);
    }
    
    await dbConnection.end();
    console.log('\n✅ All tests completed!');
    console.log('\n🎉 Database is ready to use!');
    
  } catch (error) {
    console.error('\n❌ Connection failed!');
    console.error('Error Code:', error.code);
    console.error('Error Message:', error.message);
    console.error('\n🔧 Troubleshooting:');
    
    if (error.code === 'ECONNREFUSED') {
      console.error('   - MySQL is not running. Start it with: net start MySQL80');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('   - Wrong username or password');
      console.error('   - Try password: (blank), "root", or your MySQL password');
    } else if (error.code === 'ENOTFOUND') {
      console.error('   - Wrong hostname. Should be "localhost" or "127.0.0.1"');
    } else if (error.errno === -4078) {
      console.error('   - Port might be wrong. Try 3306 or 3307');
    } else {
      console.error('   - Unknown error. Check MySQL installation');
    }
  }
}

testConnection();