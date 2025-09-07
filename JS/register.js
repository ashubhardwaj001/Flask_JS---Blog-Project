const register_form= document.getElementById("register-form");

register_form.addEventListener("submit",post_data)

async function post_data(){
    event.preventDefault();

    const data = {
        username: document.getElementById("register-username").value,
        email: document.getElementById("register-email").value,
        password: document.getElementById("register-password").value,
        confirm_password: document.getElementById("confirm-password").value
    };

    try {
        let response = await fetch("http://127.0.0.1:5000/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        let result = await response.json();
        console.log(result); 

        if (response.ok) {
            alert(result.message);  
            // ✅ redirect to index.html after success
            window.location.href = "../html/login.html";
        } else {
            // handle validation errors
            if (result.errors) {
                let errorMessages = [];
                for (let field in result.errors) {
                    errorMessages.push(`${field}: ${result.errors[field].join(", ")}`);
                }
                alert("Validation Error(s):\n" + errorMessages.join("\n"));
            } else {
                alert("Error: " + (result.message || "Something went wrong"));
            }
        }
    } catch (error) {
        console.error("Error:", error);
    }
}
