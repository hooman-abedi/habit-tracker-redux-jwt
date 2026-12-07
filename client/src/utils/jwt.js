// Decode (NOT verify) a JWT in the browser.
// The header and payload are just base64url-encoded JSON, so anyone can read them.
// Only the server, which knows the secret, can verify the signature.
function decodePart(part) {
  const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const json = decodeURIComponent(
    atob(padded)
      .split('')
      .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
      .join('')
  );
  return JSON.parse(json);
}

export function decodeToken(token) {
  try {
    const [header, payload, signature] = token.split('.');
    return { header: decodePart(header), payload: decodePart(payload), signature };
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const decoded = token && decodeToken(token);
  if (!decoded) return true;
  return decoded.payload.exp * 1000 <= Date.now();
}
