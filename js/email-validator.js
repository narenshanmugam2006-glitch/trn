/**
 * Email Authentication & Validation Engine
 * Provides RFC 5322 syntax validation, disposable domain detection,
 * and domain typo suggestions to authenticate valid vs invalid email addresses.
 */

class EmailValidator {
  constructor() {
    // Known temporary / disposable email domain providers to block
    this.disposableDomains = new Set([
      'mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com',
      'trashmail.com', 'yopmail.com', 'dispostable.com', 'sharklasers.com',
      'getnada.com', 'throwawaymail.com', 'maildrop.cc', 'crazymailing.com',
      'fakeinbox.com', 'tempinbox.com', 'disposablemail.com', 'mohmal.com'
    ]);

    // Popular email domains for typo correction mapping
    this.commonDomains = [
      'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
      'icloud.com', 'protonmail.com', 'aol.com', 'zoho.com'
    ];
  }

  /**
   * Validate an email address thoroughly
   * @param {string} email 
   * @returns {Object} { isValid: boolean, error: string|null, isDisposable: boolean, suggestion: string|null }
   */
  validate(email) {
    if (!email || typeof email !== 'string') {
      return { isValid: false, error: 'Email address is required', isDisposable: false, suggestion: null };
    }

    const trimmed = email.trim().toLowerCase();

    if (trimmed.length === 0) {
      return { isValid: false, error: 'Email address cannot be empty', isDisposable: false, suggestion: null };
    }

    if (trimmed.length > 254) {
      return { isValid: false, error: 'Email address is too long (max 254 chars)', isDisposable: false, suggestion: null };
    }

    // RFC 5322 compliant regex for email syntax validation
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

    if (!emailRegex.test(trimmed)) {
      if (!trimmed.includes('@')) {
        return { isValid: false, error: 'Invalid Email ID: Missing "@" symbol', isDisposable: false, suggestion: null };
      }
      const parts = trimmed.split('@');
      if (!parts[0]) {
        return { isValid: false, error: 'Invalid Email ID: Missing username before "@"', isDisposable: false, suggestion: null };
      }
      if (!parts[1]) {
        return { isValid: false, error: 'Invalid Email ID: Missing domain name after "@"', isDisposable: false, suggestion: null };
      }
      if (!parts[1].includes('.')) {
        return { isValid: false, error: 'Invalid Email ID: Domain must have extension (e.g., .com, .org)', isDisposable: false, suggestion: null };
      }
      return { isValid: false, error: 'Invalid Email ID: Incorrect email format or syntax', isDisposable: false, suggestion: null };
    }

    // Split into username and domain
    const [username, domain] = trimmed.split('@');

    // Check for disposable domain
    const isDisposable = this.disposableDomains.has(domain);
    if (isDisposable) {
      return {
        isValid: false,
        error: 'Invalid Email ID: Temporary/disposable email domain blocked',
        isDisposable: true,
        suggestion: null
      };
    }

    // Check for domain typos
    const suggestion = this.getDomainSuggestion(username, domain);

    return {
      isValid: true,
      error: null,
      isDisposable: false,
      suggestion: suggestion
    };
  }

  /**
   * Suggest correction if common domain typo is detected
   */
  getDomainSuggestion(username, domain) {
    for (const validDomain of this.commonDomains) {
      if (domain !== validDomain && this.levenshteinDistance(domain, validDomain) <= 2) {
        return `${username}@${validDomain}`;
      }
    }
    return null;
  }

  /**
   * Levenshtein Distance helper for typo matching
   */
  levenshteinDistance(a, b) {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
          );
        }
      }
    }
    return matrix[b.length][a.length];
  }
}

// Export singleton instance
window.emailValidator = new EmailValidator();
