import dotenv from 'dotenv';

dotenv.config();

const parseCorsOrigin = (value) => {
  if (!value) {
    return ['http://localhost:5173', 'http://localhost:5174'];
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string' && value.includes(',')) {
    return value.split(',').map((origin) => origin.trim()).filter(Boolean);
  }

  return [value];
};

const required = ['DATABASE_URL', 'JWT_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  corsOrigin: parseCorsOrigin(process.env.CORS_ORIGIN),
};
