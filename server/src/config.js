/** Configuration lue dans les variables d'environnement (.env). */
const isTest = process.env.NODE_ENV === 'test';

export const config = {
  port: Number(process.env.PORT ?? 4000),
  mongoUri: (isTest ? process.env.MONGO_URI_TEST : process.env.MONGO_URI) ?? 'mongodb://127.0.0.1:27018/ithelp',
  jwtSecret: process.env.JWT_SECRET ?? (isTest ? 'secret-de-test' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  // BNF01 : verrouillage temporaire après plusieurs mots de passe incorrects
  maxLoginAttempts: 5,
  lockMinutes: 15,
};

if (!config.jwtSecret) {
  throw new Error('JWT_SECRET manquant : copiez server/.env.example en server/.env');
}
