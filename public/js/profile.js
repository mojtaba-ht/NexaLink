
(async function () {
    const profileToken = localStorage.getItem("token");

    if (!profileToken) {
        window.location.href = "login.html";
        return;
    }

    async function loadSidebarProfile() {
        try {
            const response = await fetch("/api/users/me", {
                headers: {
                    "Authorization": `Bearer ${profileToken}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not load profile.");
            }

            const user = data.user;

            document.getElementById("sidebarName").textContent =
                user.name;

            document.getElementById("sidebarTitle").textContent =
                user.title || "NexLink Member";

            const avatar = document.getElementById("sidebarAvatar");

            if (user.profileImage) {
                const image = document.createElement("img");
                image.src = user.profileImage;
                image.alt = user.name;
                image.style.width = "100%";
                image.style.height = "100%";
                image.style.objectFit = "cover";
                image.style.borderRadius = "50%";

                avatar.textContent = "";
                avatar.appendChild(image);
            } else {
                avatar.textContent = user.name.charAt(0).toUpperCase();
            }

        } catch (error) {
            console.error("Profile loading error:", error);
        }
    }

    await loadSidebarProfile();
})();
