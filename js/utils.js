// Shared site utilities

// Quote form handling with EmailJS
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('quote-form-element');
  const note = document.querySelector('.form-note');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = 'Sending...';
    btn.disabled = true;
    note.textContent = '';
    note.className = 'form-note';

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        note.textContent = 'Thanks! We\'ll be in touch within 24 hours.';
        note.classList.add('success');
        form.reset();
      } else {
        throw new Error('Submission failed');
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