export function showJoinPage(root) {
  root.innerHTML = `
    <main class="device">
      <h2>♛ DEMON X</h2>
      <h3>JOIN SESSION</h3>
      <p>তোমার পাওয়া Invitation Code লিখো।</p>

      <input
        id="inviteCode"
        type="text"
        maxlength="8"
        placeholder="8-DIGIT CODE"
        autocomplete="off"
      >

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

  request.onclick = () => {
    status.textContent =
      'কোড প্রস্তুত। সার্ভার সংযোগ এখনো যুক্ত করা হয়নি।';
  };
}
