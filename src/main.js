import './style.css';
import { showJoinPage } from './join.js';
import { SERVER_URL } from './config.js';

const root = document.querySelector('#app');
let ownerToken = null;
let invitationCode = null;

if (location.pathname.startsWith('/join/')) {
  showJoinPage(root);
} else {
  root.innerHTML = `
    <header>
      <div class="brand">♛ DEMON X</div>
      <div class="status">● SECURE</div>
    </header>
    <main>
      <h2>AZMAT REMOTE CONTROL</h2>
      <p>ONE LINK • SECURE ASSISTANCE</p>
      <section class="device">
        <h3>DEVICE PAIRING</h3>
        <p>অনুমোদিত ডিভাইস যুক্ত করার ব্যবস্থা।</p>
        <button id="create">CREATE INVITATION</button>
        <p id="result">এখনো কোনো Invitation তৈরি হয়নি।</p>
        <p id="expiry"></p>
      </section>
    </main>
    <footer>POWERED BY MR KING AZMAT</footer>
  `;

  const button = document.querySelector('#create');
  const result = document.querySelector('#result');
  const expiry = document.querySelector('#expiry');

  button.onclick = async () => {
    button.disabled = true;
    result.textContent = 'Invitation তৈরি হচ্ছে...';
    expiry.textContent = '';

    try {
      const response = await fetch(`${SERVER_URL}/api/pair/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      if (!response.ok) throw new Error('Server error: ' + response.status);

      const data = await response.json();

      invitationCode = data.code;
      ownerToken = data.ownerToken;
      result.textContent = 'Invitation Code: ' + data.code;
      expiry.textContent = 'মেয়াদ: ' + Math.floor(data.expiresIn / 60) + ' মিনিট';
    } catch (error) {
      result.textContent = 'সংযোগ ব্যর্থ: ' + error.message;
    } finally {
      button.disabled = false;
    }
  };
}
