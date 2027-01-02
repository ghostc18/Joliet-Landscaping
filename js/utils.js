// Shared site utilities

// Quote form handling: posts directly to EmailJS API
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('quote-form-element');
  const note = document.querySelector('.form-note');
  const recaptchaInput = document.getElementById('recaptcha-token');
  const honeypotInput = document.getElementById('website');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Honeypot check - if filled, it's likely a bot
    if (honeypotInput && honeypotInput.value.trim() !== '') {
      // Silently succeed but don't actually submit
      note.textContent = 'Thanks! We\'ll be in touch within 24 hours.';
      note.classList.add('success');
      form.reset();
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = 'Sending...';
    btn.disabled = true;
    note.textContent = '';
    note.className = 'form-note';

    // Get reCAPTCHA v3 token
    let recaptchaToken = '';
    if (typeof grecaptcha !== 'undefined') {
      try {
        recaptchaToken = await grecaptcha.execute('6Le97FUuAAAAAAqtWCl9xNE5BLKgjLEPjTLiRTnL', { action: 'submit' });
        recaptchaInput.value = recaptchaToken;
      } catch (err) {
        console.warn('reCAPTCHA failed:', err);
      }
    }

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // Extract EmailJS config and template params
    const { service_id, template_id, user_id, 'g-recaptcha-response': recaptcha, website, ...templateParams } = data;

    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id,
          template_id,
          user_id,
          template_params: templateParams
        })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        note.textContent = 'Thanks! We\'ll be in touch within 24 hours.';
        note.classList.add('success');
        form.reset();
      } else {
        throw new Error(result.error || 'Submission failed');
      }
    } catch (err) {
      note.textContent = 'Something went wrong. Please try again or call us directly.';
      note.classList.add('error');
    } finally {
      btn.textContent = originalText;
      btn.disabled = false;
    }
  });
});