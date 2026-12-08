const loginForm = document.getElementById("admin-login-form");

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const password = document.getElementById("admin-password").value;
    const status = document.getElementById("login-status");

    try {
        const response = await fetch("/api/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ password })
        });

        const result = await response.json();

        status.textContent = result.message;

        if (result.success) {
            window.location.href = "/dashboard";
        }

    } catch (error) {
        status.textContent = "Server connection failed!";
    }
});
