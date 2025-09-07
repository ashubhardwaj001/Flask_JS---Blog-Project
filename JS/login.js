const login_btn = document.getElementById("submit-btn");

login_btn.addEventListener("click", check_login);

async function check_login(event) {
    event.preventDefault();

    const data = {
        email: document.getElementById("login-email").value,
        password: document.getElementById("login-password").value,
    };

    try {
        let response = await fetch("http://127.0.0.1:5000/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"   // ✅ fixed
            },
            credentials: "include" ,
            body: JSON.stringify(data)
            
        });

        let result = await response.json();

        if (response.ok) {   // ✅ fixed
            alert(result.message);
            window.location.href = "../html/index.html";
        } else {
            // handle validation errors
            if (result.errors) {
                let errorMessages = [];
                for (let field in result.errors) {
                    errorMessages.push(`${field}: ${result.errors[field].join(", ")}`);
                }
                alert("Validation Error(s):\n" + errorMessages.join("\n"));
            } else {
                alert("Error: " + (result.error || result.message || "Something went wrong"));
            }
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Network error. Please try again.");
    }
}
