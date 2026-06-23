import crypto from "crypto";

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

function base64UrlEncode(value) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function base64UrlDecode(value) {
  return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
}

function getSecret() {
  return process.env.JWT_SECRET || process.env.TOKEN_SECRET || "dev-secret-change-me";
}

function sign(value) {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("base64url");
}

export function createToken(user) {
  const header = base64UrlEncode({alg: "HS256", typ: "JWT"});
  const payload = base64UrlEncode({
    sub: user.id,
    email: user.email,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
  });
  const body = `${header}.${payload}`;

  return `${body}.${sign(body)}`;
}

export function verifyToken(token) {
  const [header, payload, signature] = token.split(".");

  if (!header || !payload || !signature) {
    return null;
  }

  const body = `${header}.${payload}`;
  const expectedSignature = sign(body);

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    return null;
  }

  const decodedPayload = base64UrlDecode(payload);

  if (decodedPayload.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  return decodedPayload;
}
