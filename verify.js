// Website me <body> ke turant baad lagayein: <script src="verify.js"></script>
(function () {
  const API = "https://livlox-key.adarshofficial302.workers.dev"; // aapka Worker URL

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };

  let deviceId = store.get("deviceId");
  if (!deviceId) {
    deviceId = crypto.randomUUID();
    store.set("deviceId", deviceId);
  }

  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#0f172a;color:#fff;" +
    "display:flex;align-items:center;justify-content:center;padding:16px;font-family:sans-serif";
  box.innerHTML = `
    <div style="width:100%;max-width:360px;text-align:center">
      <h2>Device Verification</h2>
      <p>Get Key dabayein, link poora karein aur key lein (24 ghante valid)</p>
      <button data-a="getkey">Get Key</button>
      <input placeholder="Access key yahan daalein">
      <button data-a="verify">Verify &amp; Open</button>
      <p data-a="msg"></p>
      <p>Aapka Device ID</p>
      <code style="display:block;word-break:break-all;background:#1e293b;padding:10px;border-radius:8px">${deviceId}</code>
      <button data-a="copy">Copy Device ID</button>
    </div>`;
  box.querySelectorAll("input,button").forEach(el => {
    el.style.cssText = "width:100%;box-sizing:border-box;margin-top:10px;padding:12px;border-radius:8px;border:0;font-size:15px";
  });
  box.querySelectorAll("button").forEach(b => { b.style.background = "#2563eb"; b.style.color = "#fff"; });

  document.documentElement.appendChild(box);
  document.documentElement.style.overflow = "hidden";

  const input = box.querySelector("input");
  const msg = box.querySelector('[data-a="msg"]');

  async function verify(key) {
    msg.textContent = "Check ho raha hai...";
    try {
      const r = await fetch(API + "/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId, key }),
      });
      const j = await r.json();
      if (!j.ok) { msg.textContent = j.error || "Verification fail"; return; }
      store.set("accessKey", key);
      box.remove();
      document.documentElement.style.overflow = "";
      setTimeout(() => location.reload(), Math.min(j.remaining, 2147483647));
    } catch {
      msg.textContent = "Server se connect nahi hua";
    }
  }

  box.querySelector('[data-a="verify"]').onclick = () => verify(input.value.trim());
  box.querySelector('[data-a="copy"]').onclick = async () => {
    try { await navigator.clipboard.writeText(deviceId); msg.textContent = "Copy ho gaya"; }
    catch { msg.textContent = "ID ko daba kar copy karein"; }
  };

  const getBtn = box.querySelector('[data-a="getkey"]');
  getBtn.onclick = async () => {
    getBtn.disabled = true;
    msg.textContent = "Link ban raha hai...";
    try {
      const r = await fetch(API + "/getkey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deviceId }),
      });
      const j = await r.json();
      if (j.url) { location.href = j.url; return; }
      msg.textContent = j.error || "Link nahi bana";
    } catch {
      msg.textContent = "Server se connect nahi hua";
    }
    getBtn.disabled = false;
  };
  // Back button se wapas aane par button phir chalu ho
  window.addEventListener("pageshow", e => {
    if (e.persisted) { getBtn.disabled = false; msg.textContent = ""; }
  });

  // "Website kholein" se aane par key URL me hoti hai
  const fromLink = new URLSearchParams(location.hash.slice(1)).get("key");
  if (fromLink) history.replaceState(null, "", location.pathname + location.search);
  const saved = fromLink || store.get("accessKey");
  if (saved) verify(saved);
})();
