import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { adminDb } from '../src/lib/firebase-admin';

async function testFirebase() {
  try {
    console.log('Testing Firestore connection...');
    const collections = await adminDb.listCollections();
    console.log('Successfully connected! Collections found:', collections.length);
  } catch (error) {
    console.error('Firestore connection failed:', error);
  }
}

testFirebase();
