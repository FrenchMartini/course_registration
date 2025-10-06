// Temporarily disabled JWT for testing
export const generateToken = (payload: any): string => {
  return 'fake-token-' + JSON.stringify(payload);
};

export const verifyToken = (token: string): any => {
  if (token.startsWith('fake-token-')) {
    return JSON.parse(token.replace('fake-token-', ''));
  }
  throw new Error('Invalid token');
};
