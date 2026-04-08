import { Transaction } from "./types";

// ─────────────────────────────────────────────────────────────────────────────
// Mock transaction data simulating AI-analyzed financial events.
// In production, this comes from the FastAPI /fraud/transactions endpoint.
// ─────────────────────────────────────────────────────────────────────────────
export const mockTransactions: Transaction[] = [
  {
    id: "txn_001",
    timestamp: "2026-04-07T08:23:11Z",
    merchant: "Amazon Web Services",
    category: "Cloud Services",
    amount: 4200.0,
    currency: "USD",
    location: "Seattle, WA",
    decision: "approved",
    confidence: 94,
    summary:
      "Transaction matches user's recurring cloud billing pattern. Location and amount are consistent with historical behavior.",
    xaiFactors: [
      { label: "Historical Pattern Match", weight: 88, risk: "low" },
      { label: "Location Risk", weight: 12, risk: "low" },
      { label: "Amount Deviation", weight: 15, risk: "low" },
      { label: "Merchant Trust Score", weight: 95, risk: "low" },
      { label: "Time-of-Day Risk", weight: 10, risk: "low" },
    ],
  },
  {
    id: "txn_002",
    timestamp: "2026-04-07T09:47:33Z",
    merchant: "Unknown Vendor — Lagos, NG",
    category: "Wire Transfer",
    amount: 18500.0,
    currency: "USD",
    location: "Lagos, Nigeria",
    decision: "blocked",
    confidence: 97,
    summary:
      "High-risk international wire to an unverified vendor. Location flagged as high-fraud region. No prior relationship with merchant.",
    xaiFactors: [
      { label: "Location Risk", weight: 92, risk: "high" },
      { label: "Merchant Trust Score", weight: 8, risk: "high" },
      { label: "Amount Deviation", weight: 85, risk: "high" },
      { label: "Historical Pattern Match", weight: 5, risk: "high" },
      { label: "Velocity Check", weight: 78, risk: "high" },
    ],
  },
  {
    id: "txn_003",
    timestamp: "2026-04-07T11:02:55Z",
    merchant: "Whole Foods Market",
    category: "Groceries",
    amount: 127.43,
    currency: "USD",
    location: "Austin, TX",
    decision: "approved",
    confidence: 99,
    summary:
      "Routine grocery purchase. Amount, location, and merchant are all within expected behavioral norms.",
    xaiFactors: [
      { label: "Historical Pattern Match", weight: 97, risk: "low" },
      { label: "Location Risk", weight: 5, risk: "low" },
      { label: "Amount Deviation", weight: 8, risk: "low" },
      { label: "Merchant Trust Score", weight: 98, risk: "low" },
      { label: "Time-of-Day Risk", weight: 6, risk: "low" },
    ],
  },
  {
    id: "txn_004",
    timestamp: "2026-04-07T13:15:20Z",
    merchant: "Crypto Exchange XYZ",
    category: "Cryptocurrency",
    amount: 9800.0,
    currency: "USD",
    location: "Online",
    decision: "flagged",
    confidence: 81,
    summary:
      "Large crypto purchase exceeds user's typical investment threshold. Flagged for manual review — not blocked due to prior crypto activity.",
    xaiFactors: [
      { label: "Amount Deviation", weight: 74, risk: "high" },
      { label: "Asset Class Risk", weight: 68, risk: "medium" },
      { label: "Historical Pattern Match", weight: 42, risk: "medium" },
      { label: "Merchant Trust Score", weight: 55, risk: "medium" },
      { label: "Velocity Check", weight: 60, risk: "medium" },
    ],
  },
  {
    id: "txn_005",
    timestamp: "2026-04-07T14:30:00Z",
    merchant: "Delta Airlines",
    category: "Travel",
    amount: 1340.0,
    currency: "USD",
    location: "Atlanta, GA",
    decision: "review",
    confidence: 71,
    summary:
      "Flight purchase from a new device. Amount is within range but device fingerprint is unrecognized. Sent for secondary review.",
    xaiFactors: [
      { label: "Device Fingerprint", weight: 82, risk: "high" },
      { label: "Historical Pattern Match", weight: 60, risk: "medium" },
      { label: "Amount Deviation", weight: 30, risk: "low" },
      { label: "Merchant Trust Score", weight: 88, risk: "low" },
      { label: "Location Risk", weight: 22, risk: "low" },
    ],
  },
];
