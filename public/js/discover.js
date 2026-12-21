
(async function () {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "../login.html";
        return;
    }

    const usersContainer = document.getElementById("usersContainer");
    const searchInput = document.getElementById("searchInput");

    // Display users on the page
    function displayUsers(users) {
        usersContainer.innerHTML = "";

        if (users.length === 0) {
            usersContainer.innerHTML =
                '<p class="empty-message">No members found.</p>';
            return;
        }

        users.forEach(user => {
            const card = document.createElement("div");
            card.className = "user-card";

            // Create profile picture
            const avatar = document.createElement("img");
            avatar.className = "user-card-avatar";
            avatar.alt = user.name;

            if (user.profileImage) {
                avatar.src = user.profileImage;
                avatar.onerror = () => {
                    avatar.remove();
                    const fallback = document.createElement("div");
                    fallback.className = "user-card-avatar";
                    fallback.textContent = user.name.charAt(0).toUpperCase();
                    fallback.style.display = "grid";
                    fallback.style.placeItems = "center";
                    fallback.style.margin = "0 auto 15px";
                    fallback.style.fontSize = "30px";
                    card.prepend(fallback);
                };
            } else {
                avatar.remove();
            }

            // Create name
            const name = document.createElement("h3");
            name.textContent = user.name;

            // Create professional title
            const title = document.createElement("p");
            title.textContent = user.title || "NexLink Member";

            // Create profile button
            const profileButton = document.createElement("a");
            profileButton.className = "user-profile-btn";
            profileButton.href = `profile.html?id=${encodeURIComponent(user.id)}`;
            profileButton.textContent = "View Profile";

            if (user.profileImage) {
                card.appendChild(avatar);
            } else {
                const fallback = document.createElement("div");
                fallback.className = "user-card-avatar";
                fallback.textContent = user.name.charAt(0).toUpperCase();
                fallback.style.display = "grid";
                fallback.style.placeItems = "center";
                fallback.style.margin = "0 auto 15px";
                fallback.style.fontSize = "30px";
                card.appendChild(fallback);
            }

            card.appendChild(name);
            card.appendChild(title);
            card.appendChild(profileButton);

            usersContainer.appendChild(card);
        });
    }

    // Load users from the backend
    async function loadUsers(search = "") {
        try {
            usersContainer.innerHTML =
                '<p class="loading-message">Loading members...</p>';

            const response = await fetch(
                `/api/users/?search=${encodeURIComponent(search)}`,
                {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const users = await response.json();

            if (!response.ok) {
                throw new Error(users.message || "Could not load members.");
            }

            displayUsers(users);

        } catch (error) {
            console.error("Discover error:", error);
            usersContainer.innerHTML =
                '<p class="error-message">Could not load members. Please try again.</p>';
        }
    }

    // Search users while typing
    searchInput.addEventListener("input", () => {
        loadUsers(searchInput.value.trim());
    });

    // Load all users when page opens
    loadUsers();

    const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        window.location.href = "../login.html";
    });
}

})();
