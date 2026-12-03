const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_PUBLIC_KEY";

async function verifyUserKey() {
    const userKey = document.getElementById("accessKeyInput").value.trim().toUpperCase();
    const msgDiv = document.getElementById("status-msg");

    if (!userKey) {
        msgDiv.style.color = "#ff4444";
        msgDiv.innerText = "⚠️ Please enter an access key!";
        showToast("⚠️ Enter an access key!");
        return;
    }

    msgDiv.style.color = "var(--accent-gold)";
    msgDiv.innerText = "Verifying key...";

    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/verify_and_consume_key`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": SUPABASE_ANON_KEY,
                "Authorization": `Bearer ${SUPABASE_ANON_KEY}`
            },
            body: JSON.stringify({ input_key: userKey })
        });

        const result = await response.json();

        if (!response.ok || !result || !result.valid) {
            const errorText = (result && result.message) ? result.message : "⚠️ Invalid or expired key!";
            msgDiv.style.color = "#ff4444";
            msgDiv.innerText = `⚠️ ${errorText}`;
            showToast(`⚠️ ${errorText}`);
            return;
        }

        const currentTime = Date.now();
        const keyExpiryDuration = 24 * 60 * 60 * 1000;
        localStorage.setItem("appAuthExpiry", currentTime + keyExpiryDuration);

        msgDiv.style.color = "var(--neon-green)";
        msgDiv.innerText = result.message || "Portal Unlocked Successfully!";
        showToast("Portal Unlocked Successfully!");

        setTimeout(() => {
            document.getElementById("authScreenWrapper").style.display = "none";
        }, 600);

    } catch (error) {
        msgDiv.style.color = "#ff4444";
        msgDiv.innerText = "⚠️ Network error while verifying key!";
        showToast("⚠️ Network error!");
    }
}
