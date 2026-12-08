async function loadMessages() {
    const messagesDiv = document.getElementById("messages");
    const total = document.getElementById("total-messages");

    try {
        const response = await fetch("/api/admin/messages");

        if (response.status === 401) {
            window.location.href = "/admin.html";
            return;
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message);
        }

        total.textContent = "Total Messages: " + result.messages.length;
        console.log("Total messages:", result.messages.length);
        messagesDiv.innerHTML = "";

        if (result.messages.length === 0) {
            messagesDiv.textContent = "No messages found.";
            return;
        }

        result.messages.forEach((msg) => {
            const card = document.createElement("div");

            const name = document.createElement("h3");
            name.textContent = msg.name;

            const email = document.createElement("p");
            email.textContent = msg.email;

            const message = document.createElement("p");
            message.textContent = msg.message;

            const date = document.createElement("p");
            date.textContent = "Received: " + new Date(msg.date).toLocaleString();

            const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete";
deleteBtn.style.background = "red";
deleteBtn.style.color = "white";
deleteBtn.style.padding = "10px 18px";
deleteBtn.style.border = "none";
deleteBtn.style.borderRadius = "5px";
deleteBtn.style.cursor = "pointer";

deleteBtn.addEventListener("click", async () => {
    if (!confirm("Are you sure you want to delete this message?")) {
        return;
    }

    try {
        const response = await fetch(
            `/api/admin/messages/${msg._id}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert("Message deleted successfully!");
        loadMessages();

    } catch (error) {
        alert("Unable to delete message!");
        console.error(error);
    }
});

card.append(name, email, message, date, deleteBtn);
messagesDiv.appendChild(card);
        });

    } catch (error) {
        console.error(error);
        messagesDiv.textContent = "Unable to load messages.";
    }
}

loadMessages();

document.getElementById("logout-btn").addEventListener("click", async () => {
    try {
        await fetch("/api/admin/logout", { method: "POST" });
        window.location.href = "/admin.html";
    } catch (error) {
        console.error("Logout error:", error);
    }
});