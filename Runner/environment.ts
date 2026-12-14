try {
  process.loadEnvFile('.env');
} catch {
  // Cloud Run sets the environment itself.
}

const read = (...names: string[]) => {
  const value = names
    .map((name) => {
      return process.env[name];
    })
    .find(Boolean);

  if (!value) {
    throw new Error(`${names[0]} is not set in .env`);
  }

  return value;
};

// PORT in .env is the page's, so the runner has its own; Cloud Run sets only PORT.
export const PORT = Number(read('ARM_RUNNER_PORT', 'PORT'));

export const KICL_CLIENT_KEY = read('KICL_CLIENT_KEY');

export const MONGODB_ATLAS_URI = read('MONGODB_ATLAS_URI');

export const MONGODB_DATABASE = read('MONGODB_DATABASE');
