
(async function () {

    const profileToken = localStorage.getItem("token");

    if (!profileToken) {
        window.location.href = "../login.html";
        return;
    }

    // Get HTML elements
    const profileForm = document.getElementById("profileForm");
    const nameInput = document.getElementById("profileName");
    const titleInput = document.getElementById("profileTitle");
    const imageInput = document.getElementById("profileImage");

    // CV elements
    const cvInput = document.getElementById("cvFile");
    const uploadCVBtn = document.getElementById("uploadCVBtn");
    const downloadCVBtn = document.getElementById("downloadCVBtn");
    const cvStatus = document.getElementById("cvStatus");
    const professionalCard = document.querySelector(".professional-card");  

    const previewName = document.getElementById("previewName");
    const previewTitle = document.getElementById("previewTitle");
    const previewAvatar = document.getElementById("profileAvatar");

    const logoutBtn = document.getElementById("logoutBtn");

    const pageTitle = document.getElementById("pageTitle");
    const pageDescription = document.getElementById("pageDescription");
    const profileEyebrow = document.getElementById("profileEyebrow");

    let currentImageUrl = null;

    // Check whether another user's ID is in the URL
    const params = new URLSearchParams(window.location.search);
    const viewedUserId = params.get("id");

    const isOwnProfile = !viewedUserId;

    // Display profile picture
    function displayAvatar(imageUrl, name) {
        previewAvatar.innerHTML = "";

        if (imageUrl) {
            const image = document.createElement("img");
            image.src = imageUrl;
            image.alt = name;

            image.onerror = () => {
                previewAvatar.textContent =
                    name.charAt(0).toUpperCase();
            };

            previewAvatar.appendChild(image);
        } else {
            previewAvatar.textContent =
                name.charAt(0).toUpperCase();
        }
    }

    // Display user information
    function displayProfile(user) {
        previewName.textContent = user.name;
        previewTitle.textContent = user.title || "NexLink Member";

        nameInput.value = user.name || "";
        titleInput.value = user.title || "";

        currentImageUrl = user.profileImage || null;

        displayAvatar(currentImageUrl, user.name || "U");
    }

    // Load profile
    async function loadProfile() {
        try {

            let endpoint;

            if (isOwnProfile) {
                endpoint = "/api/users/me";
            } else {
                endpoint = `/api/users/${encodeURIComponent(viewedUserId)}`;
            }

            const response = await fetch(endpoint, {
                headers: {
                    "Authorization": `Bearer ${profileToken}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not load profile.");
            }

            const user = data.user;

            displayProfile(user);

            // Check whether the user already has an uploaded CV
if (isOwnProfile) {
    if (user.cvFile) {
        cvStatus.textContent = "You have uploaded a CV.";
        downloadCVBtn.hidden = false;
    } else {
        cvStatus.textContent = "No CV uploaded yet.";
        downloadCVBtn.hidden = true;
    }
}

            // Configure own profile
            if (isOwnProfile) {
                pageTitle.textContent = "My Profile";
                pageDescription.textContent =
                    "Manage your professional information.";
                profileEyebrow.textContent = "YOUR ACCOUNT";
            }

            // Configure another user's profile
            else {
                pageTitle.textContent = user.name + "'s Profile";
                pageDescription.textContent =
                    "Viewing this NexLink member's professional profile.";
                profileEyebrow.textContent = "MEMBER PROFILE";

                // Disable editing
                nameInput.disabled = true;
                titleInput.disabled = true;
                imageInput.disabled = true;

                profileForm.querySelector(".profile-form-heading").style.display = "none";
                // Hide professional information on other users' profiles
                professionalCard.style.display = "none";
                imageInput.closest(".profile-form-group").style.display = "none";

                profileForm.querySelector(".profile-save-btn").style.display = "none";
                logoutBtn.style.display = "none";
            }

        } catch (error) {
            console.error("Profile loading error:", error);
            alert(error.message);
        }
    }

    // Preview selected image
    imageInput.addEventListener("change", () => {

        const file = imageInput.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG, or WEBP image.");
            imageInput.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image size must not exceed 5 MB.");
            imageInput.value = "";
            return;
        }

        const temporaryUrl = URL.createObjectURL(file);

        displayAvatar(
            temporaryUrl,
            nameInput.value.trim() || "U"
        );
    });

    // =====================================
// CV UPLOAD AND DOWNLOAD
// =====================================

// Upload CV
uploadCVBtn.addEventListener("click", async () => {

    const file = cvInput.files[0];

    if (!file) {
        alert("Please select your CV first.");
        return;
    }

    // Check PDF format
    if (
        file.type !== "application/pdf" ||
        !file.name.toLowerCase().endsWith(".pdf")
    ) {
        alert("Only PDF files are allowed.");
        cvInput.value = "";
        return;
    }

    // Check file size (10 MB)
    if (file.size > 10 * 1024 * 1024) {
        alert("Your CV must not exceed 10 MB.");
        cvInput.value = "";
        return;
    }

    try {
        const formData = new FormData();
        formData.append("cv", file);

        uploadCVBtn.disabled = true;
        uploadCVBtn.textContent = "Uploading...";

        const response = await fetch("/api/users/me/cv", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${profileToken}`
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "CV upload failed.");
        }

        cvStatus.textContent = "Your CV has been uploaded successfully.";
        downloadCVBtn.hidden = false;
        cvInput.value = "";

        alert("CV uploaded successfully!");

    } catch (error) {
        console.error("CV upload error:", error);
        alert(error.message || "Could not upload CV.");
    } finally {
        uploadCVBtn.disabled = false;
        uploadCVBtn.textContent = "Upload CV";
    }
});


// Download CV
downloadCVBtn.addEventListener("click", async () => {

    try {
        const response = await fetch("/api/users/me/cv", {
            headers: {
                "Authorization": `Bearer ${profileToken}`
            }
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || "Could not download CV.");
        }

        const blob = await response.blob();
        const downloadUrl = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = "CV.pdf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(downloadUrl);

    } catch (error) {
        console.error("CV download error:", error);
        alert(error.message || "Could not download CV.");
    }
});

    // Update preview while typing
    nameInput.addEventListener("input", () => {
        previewName.textContent =
            nameInput.value.trim() || "Your Name";
    });

    titleInput.addEventListener("input", () => {
        previewTitle.textContent =
            titleInput.value.trim() || "NexLink Member";
    });

    // Save profile (only own profile)
    profileForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (!isOwnProfile) return;

        try {

            const profileResponse = await fetch("/api/users/me", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${profileToken}`
                },
                body: JSON.stringify({
                    name: nameInput.value.trim(),
                    title: titleInput.value.trim() || null
                })
            });

            const profileData = await profileResponse.json();

            if (!profileResponse.ok) {
                throw new Error(profileData.message);
            }

            // Upload selected picture
            if (imageInput.files.length > 0) {

                const formData = new FormData();

                formData.append(
                    "profileImage",
                    imageInput.files[0]
                );

                const imageResponse = await fetch("/api/users/me/photo", {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${profileToken}`
                    },
                    body: formData
                });

                const imageData = await imageResponse.json();

                if (!imageResponse.ok) {
                    throw new Error(imageData.message);
                }

                currentImageUrl = imageData.user.profileImage;

                imageInput.value = "";
            }

            previewName.textContent = nameInput.value.trim();
            previewTitle.textContent =
                titleInput.value.trim() || "NexLink Member";

            displayAvatar(
                currentImageUrl,
                nameInput.value.trim() || "U"
            );

            alert("Your profile has been updated successfully!");

        } catch (error) {
            console.error("Profile update error:", error);
            alert(error.message || "Could not update profile.");
        }
    });

    // Logout
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("token");
            window.location.href = "../login.html";
        });
    }

    await loadProfile();

})();
