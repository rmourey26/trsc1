/* eslint-disable no-console */
const isDevelopment = process.env.NODE_ENV === 'development';

const noop = () => {};

const createLogger = () => {
  if (isDevelopment) {
    return {
      debug: (...args: any[]) => console.log('[DEBUG]', ...args),
      info: (...args: any[]) => console.info('[INFO]', ...args),
      warn: (...args: any[]) => console.warn('[WARN]', ...args),
      error: (...args: any[]) => console.error('[ERROR]', ...args),
    };
  }
  
  return {
    debug: noop,
    info: noop,
    warn: noop,
    error: noop,
  };
};

export const logger = createLogger();
