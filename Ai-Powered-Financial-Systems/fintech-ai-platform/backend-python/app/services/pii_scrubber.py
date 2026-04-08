"""
PII Scrubber — Python-side NLP + Regex Redaction

Used as a pre-processing step before any user text hits the LLM.
Combines:
  1. Regex patterns (fast, deterministic) for structured PII
  2. Microsoft Presidio (NLP-based) for names, orgs, locations

This runs in the FastAPI layer so even if the Node.js middleware
is bypassed, PII never reaches the OpenAI API.
"""

import re
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine

# Initialize Presidio engines once at module load (expensive to re-init)
_analyzer = AnalyzerEngine()
_anonymizer = AnonymizerEngine()

# Regex patterns for structured financial PII not always caught by NLP
_REGEX_PATTERNS = [
    (re.compile(r"\b\d{3}-\d{2}-\d{4}\b"), "[SSN]"),
    (re.compile(r"\b(?:\d[ -]?){13,16}\b"), "[CARD_NUMBER]"),
    (re.compile(r"\b\d{8,17}\b"), "[ACCOUNT_NUMBER]"),
    (re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"), "[EMAIL]"),
    (re.compile(r"(\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}"), "[PHONE]"),
]

# Presidio entity types to redact
_PRESIDIO_ENTITIES = [
    "PERSON", "EMAIL_ADDRESS", "PHONE_NUMBER",
    "US_SSN", "CREDIT_CARD", "IBAN_CODE",
    "US_BANK_NUMBER", "LOCATION", "NRP",
]


def scrub(text: str) -> str:
    """
    Scrub PII from a string using both regex and NLP.
    Returns the anonymized string safe to pass to the LLM.
    """
    # Step 1: Presidio NLP pass
    results = _analyzer.analyze(
        text=text,
        entities=_PRESIDIO_ENTITIES,
        language="en",
    )
    if results:
        text = _anonymizer.anonymize(text=text, analyzer_results=results).text

    # Step 2: Regex pass for structured financial identifiers
    for pattern, replacement in _REGEX_PATTERNS:
        text = pattern.sub(replacement, text)

    return text
