import { Request, Response } from 'express';
import crypto from 'crypto';

interface OidcTransaction {
  state: string;
  nonce: string;
  iss: string;
  clientId: string;
  createdAt: number;
}

// In-memory short-lived transaction store (TTL: 10 minutes)
const oidcTransactions = new Map<string, OidcTransaction>();

// Clean expired transactions periodically
setInterval(() => {
  const now = Date.now();
  for (const [state, tx] of oidcTransactions.entries()) {
    if (now - tx.createdAt > 10 * 60 * 1000) {
      oidcTransactions.delete(state);
    }
  }
}, 60000);

export const handleOidcLogin = (req: Request, res: Response): void => {
  const { iss, client_id, login_hint, target_link_uri } = req.query;

  // 1. Validate Canvas platform parameters
  if (!iss || !client_id) {
    res.status(400).json({ error: 'Missing required OIDC login parameters (iss, client_id)' });
    return;
  }

  // 2. Generate cryptographically random state and nonce
  const state = crypto.randomBytes(24).toString('hex');
  const nonce = crypto.randomBytes(24).toString('hex');

  // 3. Store transaction securely for launch verification
  oidcTransactions.set(state, {
    state,
    nonce,
    iss: String(iss),
    clientId: String(client_id),
    createdAt: Date.now(),
  });

  // 4. Construct OIDC authentication request redirect to Canvas
  // (In production, uses the registered Canvas auth endpoint for Curtin LMS)
  const authUrl = new URL(String(iss) + '/api/lti/authorize_redirect');
  authUrl.searchParams.set('response_type', 'id_token');
  authUrl.searchParams.set('scope', 'openid');
  authUrl.searchParams.set('client_id', String(client_id));
  authUrl.searchParams.set('redirect_uri', target_link_uri ? String(target_link_uri) : '/lti/launch');
  authUrl.searchParams.set('login_hint', String(login_hint || ''));
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('nonce', nonce);
  authUrl.searchParams.set('response_mode', 'form_post');
  authUrl.searchParams.set('prompt', 'none');

  res.redirect(authUrl.toString());
};

export const getOidcTransaction = (state: string): OidcTransaction | undefined => {
  const tx = oidcTransactions.get(state);
  if (tx) {
    // Delete immediately on retrieval to ensure single-use replay protection
    oidcTransactions.delete(state);
  }
  return tx;
};
