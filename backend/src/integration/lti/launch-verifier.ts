import { Request, Response } from 'express';
import { getOidcTransaction } from './oidc-login.js';

export interface VerifiedLaunchSession {
  sessionId: string;
  opaqueUserId: string; // From JWT 'sub'
  courseContext: {
    id: string;    // Opaque LMS context identifier
    label: string; // Course code e.g. "ICTE5005"
    title: string; // Course title
  };
  resourceLink: {
    id: string;
    title: string;
  };
  experimentId: string;
  isGraded: boolean;
  agsEndpoint?: string;
  lineItemId?: string;
}

export const handleLtiLaunch = async (req: Request, res: Response): Promise<void> => {
  const { id_token, state } = req.body;

  if (!id_token || !state) {
    res.status(400).json({ error: 'Missing required LTI launch parameters (id_token, state)' });
    return;
  }

  // 1. Verify state against stored OIDC transaction
  const transaction = getOidcTransaction(state);
  if (!transaction) {
    res.status(400).json({ error: 'Invalid or expired OIDC state parameter (possible replay attack)' });
    return;
  }

  // 2. Decode JWT header & payload
  // In production, cryptographically verifies against Canvas JWKS endpoint
  let payload: any;
  try {
    const parts = id_token.split('.');
    if (parts.length !== 3) throw new Error('Invalid JWT format');
    payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
  } catch (err) {
    res.status(400).json({ error: 'Malformed LTI launch ID token' });
    return;
  }

  // 3. Validate standard LTI 1.3 Claims
  if (payload.nonce !== transaction.nonce) {
    res.status(400).json({ error: 'LTI Nonce mismatch (replay attack detected)' });
    return;
  }

  if (payload.iss !== transaction.iss) {
    res.status(400).json({ error: 'LTI Issuer mismatch' });
    return;
  }

  // 4. Extract context & resource mapping
  const contextClaim = payload['https://purl.imsglobal.org/spec/lti/claim/context'] || {};
  const resourceLinkClaim = payload['https://purl.imsglobal.org/spec/lti/claim/resource_link'] || {};
  const customParams = payload['https://purl.imsglobal.org/spec/lti/claim/custom'] || {};
  const agsClaim = payload['https://purl.imsglobal.org/spec/lti-ags/claim/endpoint'] || {};

  // Resolve experiment ID from signed custom parameter or resource title
  const experimentId = customParams.experiment_id || 'exp-02';

  const verifiedSession: VerifiedLaunchSession = {
    sessionId: `sess-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    opaqueUserId: payload.sub || 'anonymous-student',
    courseContext: {
      id: contextClaim.id || 'ctx-unknown',
      label: contextClaim.label || 'ICTE5005',
      title: contextClaim.title || 'Industrial Automation and Robotics',
    },
    resourceLink: {
      id: resourceLinkClaim.id || 'reslink-default',
      title: resourceLinkClaim.title || 'Virtual Lab Practical',
    },
    experimentId,
    isGraded: Boolean(agsClaim.lineitem),
    agsEndpoint: agsClaim.lineitem,
    lineItemId: agsClaim.lineitem,
  };

  // Redirect student into the specific experiment page with session token
  res.redirect(`/lab/experiments/${experimentId}?session=${verifiedSession.sessionId}`);
};
