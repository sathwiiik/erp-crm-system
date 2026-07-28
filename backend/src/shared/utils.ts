export function generateId(): string {
  return crypto.randomUUID();
}

export function generateChallanNumber(): string {
  const now = new Date();
  const yy = now.getFullYear().toString().slice(-2);
  const mm = (now.getMonth() + 1).toString().padStart(2, '0');
  const dd = now.getDate().toString().padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `CH-${yy}${mm}${dd}-${rand}`;
}

export function timestamp(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

export function sanitizeInput(input: string): string {
  return input.replace(/[<>]/g, '');
}
