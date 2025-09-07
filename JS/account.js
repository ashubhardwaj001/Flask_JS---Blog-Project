// const { application } = require("express");

async function user_info(){
    let response = await fetch("http://127.0.0.1:5000/get-info", { credentials: 'include' });
    let user_data = await response.json()

    if (response.ok){
        document.getElementById("username").value = user_data.username;
        document.getElementById("email").value = user_data.email;
        document.getElementById("profile-pic").src = user_data.image_file;              
    }
}

user_info()


const profileUpload = document.getElementById("profile-upload");
const fileNameSpan = document.getElementById("file-name");

  profileUpload.addEventListener("change", function() {
    fileNameSpan.textContent = profileUpload.files.length > 0
      ? profileUpload.files[0].name
      : "No file selected";
  });


document.addEventListener("DOMContentLoaded", () => {

    const update_btn = document.querySelector(".update-btn");
    const fileInput = document.getElementById("profile-upload");
    const fileNameSpan = document.getElementById("file-name");

    // Show selected file name
    fileInput.addEventListener("change", () => {
        if (fileInput.files.length > 0) {
            fileNameSpan.textContent = fileInput.files[0].name;
        } else {
            fileNameSpan.textContent = "No file selected";
        }
    });

    // Handle form submission
    update_btn.addEventListener("click", async (event) => {
        event.preventDefault();

        let formData = new FormData();
        formData.append("username", document.getElementById("username").value);
        formData.append("email", document.getElementById("email").value);
        formData.append("password", document.getElementById("password").value);

        if (fileInput.files.length > 0) {
            formData.append("profile_pic", fileInput.files[0]);
        }

        try {
            const response = await fetch("http://127.0.0.1:5000/update-info", {
                method: "POST",
                body: formData,
                credentials: "include"
            });

            const result = await response.json();
            alert(result.message);
        } catch (err) {
            console.error(err);
            alert("Error updating info.");
        }
    });

});