import './style.css';
import { showJoinPage } from './join.js';
import { SERVER_URL } from './config.js';
import { registerPlugin } from '@capacitor/core';

const ScreenShare = registerPlugin('ScreenShare');
const root = document.querySelector('#app');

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
        <button id="joinSession">JOIN SESSION</button>
        <p id="result">এখনো কোনো Invitation তৈরি হয়নি।</p>
        <p id="expiry"></p>
      <div id="approvalPanel" hidden>
        <h3>APPROVAL REQUEST</h3>
        <p id="approvalStatus">কোনো Request নেই।</p>
        <button id="approveGuest" disabled>APPROVE SESSION</button>
      </div>
      </section>

      <section class="device">
        <h3>SCREEN SHARING</h3>
        <p>শেয়ারিং শুরু করার আগে Android-এর অনুমতি দিন।</p>
        <button id="startShare">START SCREEN SHARE</button>
        <button id="stopShare" disabled>STOP SHARING</button>
        <p id="shareStatus">SCREEN SHARE OFF</p>
      </section>
    </main>

    <footer>POWERED BY MR KING AZMAT</footer>
  `;

  document.querySelector('#joinSession').onclick = () => {
    showJoinPage(root);
  };

  let ownerToken = null;
  let invitationCode = null;
  let approvalTimer = null;

  const panel = document.querySelector('#approvalPanel');
  const approvalStatus = document.querySelector('#approvalStatus');
  const approveButton = document.querySelector('#approveGuest');

  async function checkGuestRequest() {
    if (!ownerToken || !invitationCode) return;

    try {
      const response = await fetch(`${SERVER_URL}/api/pair/owner-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: invitationCode,
          ownerToken
        })
      });

      if (!response.ok) throw new Error('Status unavailable');

      const data = await response.json();

      if (data.requested && !data.approved) {
        panel.hidden = false;
        approvalStatus.textContent = 'Guest-এর Request এসেছে।';
        approveButton.disabled = false;
      } else if (data.approved) {
        panel.hidden = false;
        approvalStatus.textContent = 'Session অনুমোদিত হয়েছে।';
        approveButton.disabled = true;
        clearInterval(approvalTimer);
      }
    } catch {
      approvalStatus.textContent = 'Request Status পাওয়া যাচ্ছে না।';
    }
  }

  approveButton.onclick = async () => {
    approveButton.disabled = true;
    approvalStatus.textContent = 'অনুমোদন পাঠানো হচ্ছে...';

    try {
      const response = await fetch(`${SERVER_URL}/api/pair/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: invitationCode,
          ownerToken,
          consent: true
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Approval failed');

      approvalStatus.textContent = 'Session অনুমোদিত হয়েছে।';
      clearInterval(approvalTimer);
    } catch (error) {
      approvalStatus.textContent = 'অনুমোদন ব্যর্থ: ' + error.message;
      approveButton.disabled = false;
    }
  };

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
      panel.hidden = false;
      approvalStatus.textContent = 'Guest-এর Request-এর অপেক্ষায়।';
      clearInterval(approvalTimer);
      approvalTimer = setInterval(checkGuestRequest, 2000);
      result.textContent = 'Invitation Code: ' + data.code;
      expiry.textContent =
        'মেয়াদ: ' + Math.floor(data.expiresIn / 60) + ' মিনিট';
    } catch (error) {
      result.textContent = 'সংযোগ ব্যর্থ: ' + error.message;
    } finally {
      button.disabled = false;
    }
  };

  const start = document.querySelector('#startShare');
  const stop = document.querySelector('#stopShare');
  const status = document.querySelector('#shareStatus');

  start.onclick = async () => {
    start.disabled = true;
    status.textContent = 'Android permission অপেক্ষা করছে...';

    try {
      await ScreenShare.start();
      status.textContent = 'SCREEN SHARE SERVICE STARTED';
      stop.disabled = false;
    } catch (error) {
      status.textContent = 'অনুমতি বাতিল বা চালু করা যায়নি।';
      start.disabled = false;
    }
  };

  stop.onclick = async () => {
    stop.disabled = true;

    try {
      await ScreenShare.stop();
      status.textContent = 'SCREEN SHARE OFF';
    } catch (error) {
      status.textContent = 'বন্ধ করা যায়নি: ' + error.message;
    } finally {
      start.disabled = false;
    }
  };
}
