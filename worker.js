// Cloudflare Worker: reCAPTCHA v3 verification + EmailJS forwarding + Security Headers
// Deploy at: https://dash.cloudflare.com → Workers & Pages → Create Worker

export default {
  async fetch(request, env, ctx) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': 'https://cypresslandscapingllc.com',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    };

    // Security headers for all responses
    const securityHeaders = {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' https://www.google.com https://www.gstatic.com https://fonts.googleapis.com; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' https://api.emailjs.com; frame-src https://www.google.com;",
    };

    // Handle preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Only allow POST
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, ...securityHeaders, 'Content-Type': 'application/json' },
      });
    }

    try {
      const body = await request.json();
      const { 'g-recaptcha-response': recaptchaToken, ...formData } = body;

      // Verify reCAPTCHA v3
      if (!recaptchaToken) {
        return jsonResponse({ success: false, error: 'Missing reCAPTCHA token' }, 400);
      }

      const recaptchaSecret = env.RECAPTCHA_SECRET_KEY;
      if (!recaptchaSecret) {
        console.error('RECAPTCHA_SECRET_KEY not set in Worker environment');
        return jsonResponse({ success: false, error: 'Server configuration error' }, 500);
      }

      const recaptchaVerify = await fetch(
        `https://www.google.com/recaptcha/api/siteverify?secret=${encodeURIComponent(recaptchaSecret)}&response=${encodeURIComponent(recaptchaToken)}`,
        { method: 'POST' }
      );

      const recaptchaResult = await recaptchaVerify.json();

      // Check score (v3 returns 0.0-1.0, higher = more human)
      // Adjust threshold as needed: 0.5 is default, 0.7 is stricter
      if (!recaptchaResult.success || (recaptchaResult.score !== undefined && recaptchaResult.score < 0.5)) {
        console.warn('reCAPTCHA failed:', recaptchaResult);
        return jsonResponse({ success: false, error: 'reCAPTCHA verification failed' }, 400);
      }

      // Forward to EmailJS
      const emailjsResponse = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: env.EMAILJS_SERVICE_ID || 'service_xgvc5pa',
          template_id: env.EMAILJS_TEMPLATE_ID || 'template_7f7aqwc',
          user_id: env.EMAILJS_PUBLIC_KEY || 'EisHia78uRV6zncJE',
          template_params: formData,
        }),
      });

      if (!emailjsResponse.ok) {
        const errText = await emailjsResponse.text();
        console.error('EmailJS error:', errText);
        return jsonResponse({ success: false, error: 'Failed to send email' }, 500);
      }

      return jsonResponse({ success: true, message: 'Quote request sent successfully' });

    } catch (err) {
      console.error('Worker error:', err);
      return jsonResponse({ success: false, error: 'Internal server error' }, 500);
    }

    function jsonResponse(data, status = 200) {
      return new Response(JSON.stringify(data), {
        status,
        headers: { ...corsHeaders, ...securityHeaders, 'Content-Type': 'application/json' },
      });
    }
  },
};