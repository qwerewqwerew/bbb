import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = ({ url }) => {
  const clientId = import.meta.env.OAUTH_GITHUB_CLIENT_ID;

  if (!clientId) {
    return new Response('GitHub OAuth is not configured. Please set OAUTH_GITHUB_CLIENT_ID environment variable.', {
      status: 500,
    });
  }

  const redirectUri = `${url.origin}/api/oauth/callback`;
  const scope = 'repo,user';

  const authUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}`;

  return Response.redirect(authUrl, 302);
};
