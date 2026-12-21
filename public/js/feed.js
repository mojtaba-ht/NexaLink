
// =====================================
// NEXLINK NEWS FEED
// =====================================

// Get the saved authentication token
const token = localStorage.getItem("token");

// Redirect to login if the user is not logged in
if (!token) {
    window.location.href = "login.html";
}


// Get HTML elements
const postsContainer = document.getElementById("postsContainer");
const postContent = document.getElementById("postContent");
const createPostBtn = document.getElementById("createPostBtn");
const logoutBtn = document.getElementById("logoutBtn");


// =====================================
// LOAD ALL POSTS
// =====================================

async function loadPosts() {
    try {
        const response = await fetch("/api/posts");

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load posts.");
        }

        postsContainer.innerHTML = "";

        if (!data.posts || data.posts.length === 0) {
            postsContainer.innerHTML = `
                <div class="post-card">
                    <p>No posts yet. Be the first to share something!</p>
                </div>
            `;
            return;
        }

        data.posts.forEach(post => {

            const postCard = document.createElement("article");
            postCard.className = "post-card";

            const postHeader = document.createElement("div");
            postHeader.className = "post-header";

            const avatar = document.createElement("div");
            avatar.className = "small-avatar";

            if (post.user.profileImage) {
                const image = document.createElement("img");
                image.src = post.user.profileImage;
                image.alt = post.user.name;
                image.style.width = "100%";
                image.style.height = "100%";
                image.style.objectFit = "cover";
                image.style.borderRadius = "50%";
                avatar.appendChild(image);
            } else {
                avatar.textContent = post.user.name.charAt(0).toUpperCase();
            }

            const authorInfo = document.createElement("div");

            const authorName = document.createElement("h3");
            authorName.textContent = post.user.name;

            const authorTitle = document.createElement("p");
            authorTitle.textContent = post.user.title || "NexLink Member";

            const postDate = document.createElement("p");
            postDate.textContent = new Date(post.createdAt).toLocaleString();

            authorInfo.appendChild(authorName);
            authorInfo.appendChild(authorTitle);
            authorInfo.appendChild(postDate);

            postHeader.appendChild(avatar);
            postHeader.appendChild(authorInfo);


            // Post content
            const content = document.createElement("p");
            content.className = "post-content";
            content.textContent = post.content;


            postCard.appendChild(postHeader);
            postCard.appendChild(content);


            // Only show edit and delete for the owner's posts
            if (post.userId === getCurrentUserId()) {

                const actions = document.createElement("div");
                actions.className = "post-actions";

                const editButton = document.createElement("button");
                editButton.textContent = "Edit";
                editButton.addEventListener("click", () => editPost(post));

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete";
                deleteButton.addEventListener("click", () => deletePost(post.id));

                actions.appendChild(editButton);
                actions.appendChild(deleteButton);

                postCard.appendChild(actions);
            }

            postsContainer.appendChild(postCard);
        });

    } catch (error) {
        console.error("Loading posts error:", error);

        postsContainer.textContent = "Could not load posts. Please try again.";
    }
}


// =====================================
// GET CURRENT USER ID FROM JWT
// =====================================

function getCurrentUserId() {
    try {
        const payload = token.split(".")[1];

        const decoded = JSON.parse(atob(payload));

        return decoded.userId;

    } catch (error) {
        console.error("Could not read user ID:", error);
        return null;
    }
}


// =====================================
// CREATE A NEW POST
// =====================================

createPostBtn.addEventListener("click", async () => {

    const content = postContent.value.trim();

    if (!content) {
        alert("Please write something before publishing.");
        return;
    }

    try {
        const response = await fetch("/api/posts", {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({ content })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not create post.");
            return;
        }

        postContent.value = "";

        loadPosts();

    } catch (error) {
        console.error("Create post error:", error);
        alert("Could not connect to the server.");
    }
});


// =====================================
// EDIT A POST
// =====================================

async function editPost(post) {

    const newContent = prompt("Edit your post:", post.content);

    if (newContent === null) {
        return;
    }

    if (!newContent.trim()) {
        alert("Post content cannot be empty.");
        return;
    }

    try {
        const response = await fetch(`/api/posts/${post.id}`, {
            method: "PATCH",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                content: newContent.trim()
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not update post.");
            return;
        }

        loadPosts();

    } catch (error) {
        console.error("Edit post error:", error);
        alert("Could not connect to the server.");
    }
}


// =====================================
// DELETE A POST
// =====================================

async function deletePost(postId) {

    const confirmed = confirm("Are you sure you want to delete this post?");

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/api/posts/${postId}`, {
            method: "DELETE",

            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not delete post.");
            return;
        }

        loadPosts();

    } catch (error) {
        console.error("Delete post error:", error);
        alert("Could not connect to the server.");
    }
}


// =====================================
// LOGOUT
// =====================================

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
});


// =====================================
// INITIALIZE FEED
// =====================================

loadPosts();
