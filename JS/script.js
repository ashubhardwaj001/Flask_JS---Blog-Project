// console.log("Hello");
// const display_para = document.getElementById("display-para");

// async function get_data(){
//     let response = await fetch("http://127.0.0.1:5000/");
//     console.log("Response status:", response.status);
//     // let data = await response.text();
//     let data = await response.json();
//     display(data);    
//     console.log(data.message)
// }

// get_data();

// function display(data){
//     display_para.innerText = data.message;
// }


const logout_btn = document.getElementById("logout");

logout_btn.addEventListener("click",logout_user);

async function logout_user(event) {
    event.preventDefault();

    try{
        let response = await fetch("http://127.0.0.1:5000/logout", {
            method : "POST",
            headers : {
                "Content-Type" : "application/json"
            },
            credentials: "include"   

        });

        let result = await response.json();

        if (response.ok){
            alert(result.message)
            window.location.href = "../html/login.html";
        }

        else{
            alert("Error: " + (result.error || "Logout failed"));
        }
    }
    catch(error){
        console.error("Error:", error);
        alert("Network error. Try again.");
    }
}



async function get_posts() {
    try {

        let userResponse = await fetch("http://127.0.0.1:5000/get-info", { credentials: 'include' });
        if (!userResponse.ok) throw new Error("Failed to fetch user info");
        let currentUser = await userResponse.json(); // ✅ Now currentUser is defined

        let response = await fetch("http://127.0.0.1:5000/get_post");

        if (response.ok) {
            let posts = await response.json();
            const container = document.querySelector(".post-container");

            container.innerHTML = ""; // clear old posts


            for (let post of posts) {

                // console.log("post.user_id:", post.user_id, "currentUser.id:", currentUser.id, "type of post.user_id:", typeof post.user_id, "type of currentUser.id:", typeof currentUser.id);


                let postdiv = document.createElement("div");
                postdiv.classList.add("post"); // better than assigning array

                let buttons = "";
                if (Number(post.user_id) === Number(currentUser.id)) {
                    buttons = `
                        <a href="edit_post.html?postId=${post.id}" class="update-btn">Update</a>
                        <button class="delete-btn" data-id="${post.id}">Delete</button>
                    `;
                }

                postdiv.innerHTML = `
                        <div class="img-container">
                            <img class="img" src="${post.image}" alt="${post.username}">
                        </div>
                        <div class="post-content">
                            <h3 class="post-username">${post.username}</h3>
                            <hr>
                            <h2 class="post-title">${post.title || "Untitled Post"}</h2>
                            <p class="post-body">${post.content || "No content available"}</p>
                        </div>

                        ${buttons}

                        <p class="post_id">${post.id}</p>

                        
                        
                    `;
                container.appendChild(postdiv); // ✅ add to DOM
            }
        } else {
            console.error("Failed to load posts:", response.status);
        }
    } catch (err) {
        console.error("Error fetching posts:", err);
    }
}

get_posts();



// Use event delegation if buttons are dynamically added
document.addEventListener("click", async function(event) {
    if (event.target.classList.contains("delete-btn")) {
        event.preventDefault();

        // Get post ID from button
        let postId = event.target.getAttribute("data-id");

        // Send POST request to delete
        let response = await fetch("http://127.0.0.1:5000/delete_post", {
            method: 'POST',
            headers: {
                "Content-Type": "application/json"  // <-- Correct header
            },
            body: JSON.stringify({ postId: postId }),   // <-- send as object
            credentials: "include"
        });

        let result = await response.json();

        if (response.ok) {
            alert(result.message);
            // Optionally remove the post div from DOM
            event.target.closest(".post").remove();
        } else {
            alert("Failed to delete post: " + result.message);
        }
    }
});