const scriptBlockPattern = /<script\b[^>]*>[\s\S]*?<\/script>/gi;
const scriptTagPattern = /<\s*\/?\s*script[^>]*>/gi;
const eventPattern = /\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const dangerousUrlPattern = /\s+(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi;

export function sanitizeHtml(value: string): string {
  try {
    const cleaned = value
      .replace(scriptBlockPattern, "")
      .replace(scriptTagPattern, "")
      .replace(eventPattern, "")
      .replace(dangerousUrlPattern, "");
    return cleaned.replace(/<\/?(iframe|object|embed|base|meta|link)[^>]*>/gi, "").trim();
  } catch (error) {
    throw new Error(`HTML sanitization failed: ${(error as Error).message}`);
  }
}

export function sanitizeText(value: string): string {
  try {
    return Array.from(value).filter(isPrintableCharacter).join("").trim();
  } catch (error) {
    throw new Error(`Text sanitization failed: ${(error as Error).message}`);
  }
}

function isPrintableCharacter(value: string): boolean {
  try {
    const code = value.charCodeAt(0);
    return code > 31 && code !== 127;
  } catch {
    return false;
  }
}
