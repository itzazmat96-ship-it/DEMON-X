import './style.css';
import { showJoinPage } from './join.js';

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
        <p id="result">এখনো কোনো Invitation তৈরি হয়নি।</p>
      </section>
    </main>
    <footer>POWERED BY MR KING AZMAT</footer>
  `;
  document.querySelector('#create').onclick = () => {
    document.querySelector('#result').textContent =
      'Invitation Server সংযোগ এখনো যুক্ত করা হয়নি।';
  };
}
