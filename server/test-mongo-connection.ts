/**
 * Test MongoDB connection script
 * Run with: tsx server/test-mongo-connection.ts
 */
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import dns from 'dns';

// Force IPv4 DNS resolution
dns.setDefaultResultOrder("ipv4first");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(root, '.env') });
dotenv.config({ path: path.join(root, '.env.local') });
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

async function testConnection() {
  const mongoURI = process.env.MONGO_DB_URI;
  
  if (!mongoURI) {
    console.error('❌ MONGO_DB_URI is not set in environment variables');
    process.exit(1);
  }

  console.log('🔍 Testing MongoDB connection...');
  console.log(`📍 Connection string: ${mongoURI.replace(/:[^:@]+@/, ':****@')}`); // Hide password
  
  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 30000,
      socketTimeoutMS: 45000,
      family: 4, // Force IPv4
    });

    console.log('✅ MongoDB connected successfully!');
    console.log(`📊 Database: ${mongoose.connection.db?.databaseName || 'default'}`);
    console.log(`🌐 Host: ${mongoose.connection.host || 'unknown'}`);
    
    await mongoose.disconnect();
    console.log('👋 Disconnected');
    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Connection failed:', error.message);
    console.error(`   Code: ${error.code || 'N/A'}`);
    console.error(`   Syscall: ${error.syscall || 'N/A'}`);
    
    if (error.code === 'ECONNREFUSED' || error.syscall === 'querySrv') {
      console.error('\n💡 Troubleshooting steps:');
      console.error('   1. Check MongoDB Atlas Network Access → Add your IP');
      console.error('   2. Run: ipconfig /flushdns');
      console.error('   3. Verify cluster is not paused in MongoDB Atlas');
      console.error('   4. Check firewall/antivirus settings');
    }
    
    process.exit(1);
  }
}

testConnection();
