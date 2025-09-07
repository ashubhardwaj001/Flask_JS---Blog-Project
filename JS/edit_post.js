// Get post ID from URL
const params = new URLSearchParams(window.location.search);
const postId = params.get("postId");

// Populate form with current post details
async function loadPost() {
    const response = await fetch(`http://127.0.0.1:5000/get_post/${postId}`, { credentials: "include" });
    if (response.ok) {
        const post = await response.json();
        document.getElementById("title").value = post.title;
        document.getElementById("content").value = post.content;
    } else {
        alert("Failed to load post");
    }
}
loadPost();

// Handle form submission
document.getElementById("edit-post-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const updatedPost = {
        title: document.getElementById("title").value,
        content: document.getElementById("content").value
    };

    const response = await fetch("http://127.0.0.1:5000/update_post", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ postId, ...updatedPost })
    });

    const result = await response.json();
    if (response.ok) {
        alert(result.message);
        window.location.href = "index.html"; // Redirect back to posts page
    } else {
        alert("Failed to update post: " + result.error);
    }
});
