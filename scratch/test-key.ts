import dotenv from 'dotenv';
dotenv.config();
const key = process.env.AUTH_FIREBASE_PRIVATE_KEY;
console.log('Original length:', key?.length);
console.log('Processed length:', key?.replace(/\\n/g, "\n").length);
console.log('Starts with:', key?.substring(0, 30));
console.log('Ends with:', key?.substring(key.length - 30));
