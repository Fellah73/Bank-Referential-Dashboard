import { jwtVerify } from "jose";

export const verifyToken = async (token) => {
  try {
    const tokenString = token?.value || token;

    if (!tokenString || typeof tokenString !== "string") {
      return null;
    }

    const secret = new TextEncoder().encode(
      process.env.AUTH_SECRET_KEY
    );
    const { payload } = await jwtVerify(tokenString, secret);
    return payload;
  } catch (error) {
    return null;
  }
};