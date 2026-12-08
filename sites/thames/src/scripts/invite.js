import { $ } from './lib.js';

// The TestFlight link is never on this page. The API emails it, as a QR code, to an address whose
// domain is on its list, and answers the same either way so the page reveals nothing about the list.
const API = import.meta.env.PUBLIC_API_URL || 'https://api.ponti.io';
const form = $('invite');
const note = $('inviteNote');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = $('inviteEmail');
  const button = form.querySelector('button');
  if (!input.checkValidity() || !input.value.trim()) {
    note.textContent = 'Enter an email address like you@work.com.';
    input.focus();
    return;
  }
  button.disabled = true;
  note.textContent = 'Sending…';
  try {
    const res = await fetch(`${API}/api/invites/thames`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: input.value.trim() }),
    });
    note.textContent = res.status === 202
      ? 'If your address is on the list, the invite is on its way. Check your inbox.'
      : 'That did not work. Try again in a moment.';
  } catch {
    note.textContent = 'No connection. Try again in a moment.';
  }
  button.disabled = false;
});
