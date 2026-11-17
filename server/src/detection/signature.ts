const SEVERITY_ORDER = ["INFO", "LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
type Severity = (typeof SEVERITY_ORDER)[number];

interface SignatureEvent {
  eventType: string;
  sourceIp?: string;
  severity: Severity;
}

interface SignatureRule {
  match: {
    eventType: string;
    sourceIp?: string;
    minSeverity?: Severity;
  };
}

export function matchesSignature(event: SignatureEvent, rule: SignatureRule): boolean {
  if (event.eventType !== rule.match.eventType) return false;

  if (rule.match.sourceIp && event.sourceIp !== rule.match.sourceIp) return false;

  if (rule.match.minSeverity) {
    const min = SEVERITY_ORDER.indexOf(rule.match.minSeverity);
    const ev = SEVERITY_ORDER.indexOf(event.severity);
    if (ev < min) return false;
  }

  return true;
}