// In-memory security log store shared across API routes

export const SECURITY_LOG_MAX = 500;
export const securityLog = [];

export function logSecurity(type, ip, details = {}) {
  const entry = { ts: new Date().toISOString(), type, ip, ...details };
  securityLog.push(entry);
  if (securityLog.length > SECURITY_LOG_MAX) {
    securityLog.splice(0, securityLog.length - SECURITY_LOG_MAX);
  }
  // eslint-disable-next-line no-console
  console.warn('[security]', JSON.stringify(entry));
}

