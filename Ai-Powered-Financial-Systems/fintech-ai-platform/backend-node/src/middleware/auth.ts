import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Define a custom interface to extend Request with user payload
export interface AuthRequest extends Request {
  user?: any;
}

/**
 * JWT Authentication Middleware
 * 
 * Extracts Bearer token from the Authorization header,
 * verifies it, and attaches the decoded user payload to req.user.
 */
export const authenticateJWT = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET || "default_development_secret_key";

    try {
      const decoded = jwt.verify(token, secret);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(403).json({ error: "Forbidden: Invalid or expired token" });
    }
  } else {
    // Return unauthorized if no token was provided
    res.status(401).json({ error: "Unauthorized: Missing token" });
  }
};
