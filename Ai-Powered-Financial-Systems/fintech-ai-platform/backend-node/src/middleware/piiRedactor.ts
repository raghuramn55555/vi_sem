import { Request, Response, NextFunction } from "express";

/**
 * PII Redaction Middleware
 *
 * Scrubs sensitive data from request bodies BEFORE they are forwarded
 * to the LLM API or logged. Runs regex patterns against all string fields.
 *
 * Patterns covered:
 *  - SSN (XXX-XX-XXXX)
 *  - Credit/debit card numbers (16-digit, with or without dashes)
 *  - Bank account numbers (8–17 digits)
 *  - Email addresses
 *  - US phone numbers
 *
 * For production: augment with Microsoft Presidio (Python service)
 * for NLP-based entity recognition beyond regex.
 */

const PII_PATTERNS: { label: string; pattern: RegExp; replacement: string }[] =
  [
    {
      label: "SSN",
      pattern: /\b\d{3}-\d{2}-\d{4}\b/g,
      replacement: "[SSN REDACTED]",
    },
    {
      label: "Credit Card",
      pattern: /\b(?:\d[ -]?){13,16}\b/g,
      replacement: "[CARD REDACTED]",
    },
    {
      label: "Email",
      pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      replacement: "[EMAIL REDACTED]",
    },
    {
      label: "Phone",
      pattern: /(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/g,
      replacement: "[PHONE REDACTED]",
    },
    {
      label: "Account Number",
      pattern: /\b\d{8,17}\b/g,
      replacement: "[ACCOUNT REDACTED]",
    },
  ];

/** Recursively scrub all string values in an object */
function scrubObject(obj: unknown): unknown {
  if (typeof obj === "string") {
    return PII_PATTERNS.reduce(
      (str, { pattern, replacement }) => str.replace(pattern, replacement),
      obj
    );
  }
  if (Array.isArray(obj)) return obj.map(scrubObject);
  if (obj && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [k, scrubObject(v)])
    );
  }
  return obj;
}

export function piiRedactor(req: Request, _res: Response, next: NextFunction) {
  if (req.body) {
    req.body = scrubObject(req.body);
  }
  next();
}
