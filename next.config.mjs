// The browser may only talk to these places. A photo cannot be sent anywhere else.
const origin = (u) => { try { return new URL(u).origin; } catch { return ''; } };
const connect = ["'self'", 'blob:', 'data:', origin(process.env.NEXT_PUBLIC_SUPABASE_URL), origin(process.env.S3_ENDPOINT),
  'https://huggingface.co', 'https://*.huggingface.co', 'https://*.hf.co', 'https://cdn.jsdelivr.net'].filter(Boolean).join(' ');

export default {
  serverExternalPackages: ['web-push', 'nodemailer'],
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'Content-Security-Policy', value: `connect-src ${connect}; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'` },
    ] }];
  },
};
