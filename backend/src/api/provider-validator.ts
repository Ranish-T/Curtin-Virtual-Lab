export interface ValidatedProviderUrl {
  isValid: boolean;
  providerId: string;
  projectId?: string;
  embedUrl?: string;
  normalizedPublicUrl?: string;
  error?: string;
}

const WOKWI_DOMAINS = ['wokwi.com', 'www.wokwi.com'];
const WOKWI_PROJECT_REGEX = /^https:\/\/(?:www\.)?wokwi\.com\/projects\/(\d+)(?:\/.*)?$/;

export function validateSimulationProjectUrl(providerId: string, rawUrl: string): ValidatedProviderUrl {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { isValid: false, providerId, error: 'Public simulation project URL is required.' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('https://')) {
    return {
      isValid: false,
      providerId,
      error: 'Only secure HTTPS URLs are permitted.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { isValid: false, providerId, error: 'Malformed simulation project URL.' };
  }

  if (providerId === 'wokwi') {
    const hostname = parsed.hostname.toLowerCase();
    if (!WOKWI_DOMAINS.includes(hostname)) {
      return {
        isValid: false,
        providerId,
        error: `Invalid hostname '${hostname}'. Expected wokwi.com.`,
      };
    }

    const match = trimmed.match(WOKWI_PROJECT_REGEX);
    if (!match || !match[1]) {
      return {
        isValid: false,
        providerId,
        error: 'URL must match https://wokwi.com/projects/<numeric_project_id>.',
      };
    }

    const projectId = match[1];
    const normalizedUrl = `https://wokwi.com/projects/${projectId}`;
    return {
      isValid: true,
      providerId: 'wokwi',
      projectId,
      normalizedPublicUrl: normalizedUrl,
      embedUrl: normalizedUrl,
    };
  }

  return {
    isValid: false,
    providerId,
    error: `Provider '${providerId}' is not yet enabled for embedding. Currently supported: Wokwi.`,
  };
}
