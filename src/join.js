import { SERVER_URL } from './config.js';

export function showJoinPage(root) {
  root.innerHTML = `
    <main class="device">
      <h2>♛ DEMON X</h2>
      <h3>JOIN SESSION</h3>
      <p>Invitation Code লিখো।</p>
      <input id="inviteCode" maxlength="8" placeholder="8-DIGIT CODE">
      <label>
        <input type="checkbox" id="consent">
        আমি স্ক্রিন শেয়ারিং বুঝে সম্মতি দিচ্ছি।
      </label>
      <button id="request" disabled>REQUEST CONNECTION</button>
      <p id="status">কোড লিখে সম্মতি দাও।</p>
    </main>
  `;

  const code = root.querySelector('#inviteCode');
  const consent = root.querySelector('#consent');
  const request = root.querySelector('#request');
  const status = root.querySelector('#status');

  function update() {
    code.value = code.value.toUpperCase().replace(/[^A-F0-9]/g, '');
    request.disabled = code.value.length !== 8 || !consent.checked;
  }

  code.oninput = update;
  consent.onchange = update;

  request.onclick = async () => {
    request.disabled = true;
    status.textContent = 'Request পাঠানো হচ্ছে...';

    try {
      const response = await fetch(`${SERVER_URL}/api/pair/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.value, consent: true })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Request failed');
      status.textContent = 'Owner-এর অনুমতির অপেক্ষায়।';
    } catch (error) {
      status.textContent = 'সংযোগ ব্যর্থ: ' + error.message;
      request.disabled = false;
    }
  };
}
