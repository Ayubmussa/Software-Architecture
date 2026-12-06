export interface Config {
  port: number;
  jwtSecret: string;
  /** Shared secret the gateway sends to every service as X-Internal-Key. */
  internalKey: string;
  userServiceUrl: string;
  productServiceUrl: string;
  orderServiceUrl: string;
  corsOrigins: string[];
  /** When true, customers may mark their own payment as paid (demo checkout). Otherwise only admins can. */
  paymentSimulation: boolean;
  /** Sign-in and sign-up attempts allowed per IP every 15 minutes. */
  authRateLimit: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const need = (name: string): string => {
    const value = env[name]?.trim();
    if (!value || value.length < 16) {
      throw new Error(`${name} must be set to a random value of at least 16 characters`);
    }
    return value;
  };
  return {
    port: Number(env.PORT) || 4000,
    jwtSecret: need('JWT_SECRET'),
    internalKey: need('INTERNAL_API_KEY'),
    userServiceUrl: env.USER_SERVICE_URL || 'http://localhost:4001',
    productServiceUrl: env.PRODUCT_SERVICE_URL || 'http://localhost:5001',
    orderServiceUrl: env.ORDER_SERVICE_URL || 'http://localhost:8080',
    corsOrigins: (env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    paymentSimulation: env.PAYMENT_SIMULATION === 'true',
    authRateLimit: Number(env.AUTH_RATE_LIMIT) || 20,
  };
}
