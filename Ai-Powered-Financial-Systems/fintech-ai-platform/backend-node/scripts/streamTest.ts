import axios from 'axios';

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

async function runStreamTest() {
    console.log("🚀 Mock Streamer: Initiating 5 rapid, high-risk transactions...");

    try {
        // 1. Grab an auth token from our Gatekeeper
        const authRes = await axios.post("http://localhost:4000/api/auth/login", { username: "tester_script" });
        const token = authRes.data.token;
        console.log("✅ Authenticated. Token acquired.");

        // 2. Define our payload bursts
        const txns = [
            { id: "tx_901", merchant: "DarkWeb Routing LLC", amount: 9942.50, currency: "USD", location: "Offshore", category: "Wire Transfer" },
            { id: "tx_902", merchant: "Unknown Crypto Exch", amount: 4200.00, currency: "USD", location: "Cyprus", category: "Crypto" },
            { id: "tx_903", merchant: "Global Electronics HQ", amount: 12500.00, currency: "USD", location: "Hong Kong", category: "Electronics" },
            { id: "tx_904", merchant: "Luxury Watches Ltd", amount: 24000.00, currency: "USD", location: "Switzerland", category: "Luxury" },
            { id: "tx_905", merchant: "VPN Subscription", amount: 3.99, currency: "USD", location: "Russia", category: "Software" },
        ];

        for (let i = 0; i < txns.length; i++) {
            console.log(`[>>] Pumping: ${txns[i].id} - ${txns[i].merchant}`);

            // We don't await the post here if we want TRUE concurrency, 
            // but to test the Pulse UI nicely, a small delay is better.
            axios.post("http://localhost:4000/api/fraud/analyze", txns[i], {
                headers: { "Authorization": `Bearer ${token}` }
            }).then(res => {
                console.log(`[<<] Response for ${txns[i].id}: ${res.status} | Telemetry: ${res.data._telemetry?.processing_time_ms}ms`);
            }).catch(err => {
                console.error(`[!!] Extracted Error for ${txns[i].id}:`, err.response?.data || err.message);
            });

            // 800ms gap to let the rings pulse without entirely coalescing
            await delay(800);
        }

    } catch (err: any) {
        console.error("Critical failure in Streamer:", err.message);
    }
}

runStreamTest();
