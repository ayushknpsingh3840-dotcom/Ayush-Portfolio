console.log("Welcome to Ayush's Portfolio!");
console.log("Contact Form JavaScript Loaded!");

const contactForm = document.getElementById("contact-form");

contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const message = document.getElementById("message").value;

    const status = document.getElementById("form-status");
    const submitButton = contactForm.querySelector('button[type="submit"]');

    try {
        submitButton.disabled = true;
        status.textContent = "Sending message...";

        const response = await fetch("/api/contact", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, message })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Something went wrong!");
        }

        status.textContent = "Message sent successfully!";
        contactForm.reset();

    } catch (error) {
        console.error("Contact Form Error:", error);
        status.textContent = "Failed to send message. Please try again.";

    } finally {
        submitButton.disabled = false;
    }
});