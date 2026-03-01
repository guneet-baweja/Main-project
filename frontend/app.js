const API = "http://127.0.0.1:8081";

async function login() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const res = await fetch(API + "/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            document.getElementById("msg").innerText = data.message;
            return;
        }

        // Save token
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);

        // Go to dashboard
        window.location.href = "dashboard.html";

    } catch (err) {
        document.getElementById("msg").innerText = "Server not reachable";
    }
}