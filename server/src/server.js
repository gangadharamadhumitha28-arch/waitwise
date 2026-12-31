import 'dotenv/config';
import { app } from './app.js';
import { connectDb } from './config/db.js';

const { MONGODB_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET) throw new Error('Set MONGODB_URI and JWT_SECRET in server/.env');
await connectDb(MONGODB_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
