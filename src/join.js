export function showJoinPage(root) {
  root.innerHTML = `
    <main class="device">
      <h2>♛ AZMAT REMOTE ASSISTANCE</h2>
      <p>একটি অনুমোদিত Remote Assistance Session-এ যোগ দিন।</p>
      <h3>আপনি যা শেয়ার করবেন</h3>
      <p>স্ক্রিন শেয়ারিং চালু করলে অন্য অনুমোদিত ব্যক্তি আপনার স্ক্রিন দেখতে পারবেন।</p>
      <p>Android-এর নিজস্ব অনুমতি স্ক্রিনে আপনি সিদ্ধান্ত নিতে পারবেন।</p>
      <label>
        <input type="checkbox" id="consent">
        আমি সংযোগের বিষয়টি বুঝেছি এবং অনুরোধ করতে চাই।
      </label>
      <button id="request" disabled>REQUEST CONNECTION</button>
      <p id="status">এখনো কোনো সংযোগ চালু হয়নি।</p>
    </main>
  `;

  const consent = root.querySelector('#consent');
  const request = root.querySelector('#request');

  consent.onchange = () => {
    request.disabled = !consent.checked;
  };

  request.onclick = () => {
    root.querySelector('#status').textContent =
      'অনুরোধ প্রস্তুত। সার্ভার সংযোগ এখনো যুক্ত করা হয়নি।';
  };
}
