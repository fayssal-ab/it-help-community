import { createApp } from './app.js';
import { connectDb } from './db.js';
import { config } from './config.js';

await connectDb();
console.log(`MongoDB connecté : ${config.mongoUri.replace(/\/\/[^@]*@/, '//***@')}`);
createApp().listen(config.port, () => {
  console.log(`API IT Help Community sur http://localhost:${config.port}/api`);
});
