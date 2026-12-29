
(async function () {

    const profileToken = localStorage.getItem("token");

    if (!profileToken) {
        window.location.href = "../login.html";
        return;
    }

    // =====================================
    // GET HTML ELEMENTS
    // =====================================

    const profileForm = document.getElementById("profileForm");
    const nameInput = document.getElementById("profileName");
    const titleInput = document.getElementById("profileTitle");
    const imageInput = document.getElementById("profileImage");

    // CV elements
    const cvInput = document.getElementById("cvFile");
    const uploadCVBtn = document.getElementById("uploadCVBtn");
    const downloadCVBtn = document.getElementById("downloadCVBtn");
    const cvStatus = document.getElementById("cvStatus");

    // Skills elements
    const skillsInput = document.getElementById("skillsInput");
    const addSkillBtn = document.getElementById("addSkillBtn");
    const skillsList = document.getElementById("skillsList");

    // Work Experience elements
const experienceForm = document.getElementById("experienceForm");
const experienceList = document.getElementById("experienceList");
const experienceMessage = document.getElementById("experienceMessage");

const experiencePosition = document.getElementById("experiencePosition");
const experienceCompany = document.getElementById("experienceCompany");
const experienceLocation = document.getElementById("experienceLocation");
const experienceStartDate = document.getElementById("experienceStartDate");
const experienceEndDate = document.getElementById("experienceEndDate");
const experienceCurrent = document.getElementById("experienceCurrent");
const experienceDescription = document.getElementById("experienceDescription");

const experienceCard = document.querySelector(".experience-card");

    const professionalCard = document.querySelector(".professional-card");

    const previewName = document.getElementById("previewName");
    const previewTitle = document.getElementById("previewTitle");
    const previewAvatar = document.getElementById("profileAvatar");

    const logoutBtn = document.getElementById("logoutBtn");

    const pageTitle = document.getElementById("pageTitle");
    const pageDescription = document.getElementById("pageDescription");
    const profileEyebrow = document.getElementById("profileEyebrow");

    let currentImageUrl = null;
    let userSkills = [];

    // =====================================
    // CHECK PROFILE OWNERSHIP
    // =====================================

    const params = new URLSearchParams(window.location.search);
    const viewedUserId = params.get("id");

    const isOwnProfile = !viewedUserId;

    // =====================================
    // DISPLAY PROFILE PICTURE
    // =====================================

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

    // =====================================
    // DISPLAY USER INFORMATION
    // =====================================

    function displayProfile(user) {
        previewName.textContent = user.name;
        previewTitle.textContent = user.title || "NexLink Member";

        nameInput.value = user.name || "";
        titleInput.value = user.title || "";

        currentImageUrl = user.profileImage || null;

        displayAvatar(currentImageUrl, user.name || "U");
    }

    // =====================================
    // DISPLAY SKILLS
    // =====================================

    function displaySkills() {
        skillsList.innerHTML = "";

        userSkills.forEach((skill, index) => {

            const skillElement = document.createElement("div");
            skillElement.className = "skill-item";

            const skillName = document.createElement("span");
            skillName.textContent = skill;

            if (isOwnProfile) {
                const removeButton = document.createElement("button");
                removeButton.type = "button";
                removeButton.textContent = "×";
                removeButton.className = "remove-skill-btn";
                removeButton.title = "Remove " + skill;
            
                removeButton.addEventListener("click", () => {
                    userSkills.splice(index, 1);
                    saveSkills();
                });
            
                skillElement.appendChild(removeButton);
            }

            skillElement.appendChild(skillName);
            

            skillsList.appendChild(skillElement);
        });
    }

    // =====================================
    // SAVE SKILLS TO DATABASE
    // =====================================

    async function saveSkills() {
        try {
            const response = await fetch("/api/users/me", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${profileToken}`
                },
                body: JSON.stringify({
                    skills: userSkills
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not save skills.");
            }

            userSkills = data.user.skills || [];
            displaySkills();

        } catch (error) {
            console.error("Skills save error:", error);
            alert(error.message);
        }
    }

    // =====================================
    // ADD SKILL
    // =====================================

    addSkillBtn.addEventListener("click", () => {

        const skill = skillsInput.value.trim();

        if (!skill) {
            alert("Please enter a skill.");
            return;
        }

        if (skill.length > 50) {
            alert("A skill cannot exceed 50 characters.");
            return;
        }

        if (userSkills.length >= 30) {
            alert("You can add a maximum of 30 skills.");
            return;
        }

        const alreadyExists = userSkills.some(
            existingSkill =>
                existingSkill.toLowerCase() === skill.toLowerCase()
        );

        if (alreadyExists) {
            alert("This skill has already been added.");
            return;
        }

        userSkills.push(skill);
        skillsInput.value = "";

        saveSkills();
    });


    // =====================================
// LOAD AND DISPLAY WORK EXPERIENCES
// =====================================

async function loadExperiences() {
    try {
        const response = await fetch("/api/users/me/experiences", {
            headers: {
                "Authorization": `Bearer ${profileToken}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load experiences.");
        }

        displayExperiences(data.experiences);

    } catch (error) {
        console.error("Experience loading error:", error);
        experienceList.textContent = "Could not load your experiences.";
    }
}


// Display experiences on the page
function displayExperiences(experiences) {
    experienceList.innerHTML = "";

    if (experiences.length === 0) {
        experienceList.textContent = "No work experience added yet.";
        return;
    }

    experiences.forEach(experience => {

        const card = document.createElement("div");
        card.className = "experience-item";

        const position = document.createElement("h3");
        position.textContent = experience.position;

        const company = document.createElement("p");
        company.className = "experience-company";
        company.textContent = experience.company;

        const location = document.createElement("p");
        location.className = "experience-location";
        location.textContent = experience.location || "";

        const dates = document.createElement("p");
        dates.className = "experience-dates";

        const start = new Date(experience.startDate).toLocaleDateString();

        const end = experience.current
            ? "Present"
            : experience.endDate
                ? new Date(experience.endDate).toLocaleDateString()
                : "Not specified";

        dates.textContent = `${start} - ${end}`;

        const description = document.createElement("p");
        description.className = "experience-description";
        description.textContent = experience.description || "";

        if (isOwnProfile) {
            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.className = "edit-experience-btn";
            editButton.textContent = "Edit";
        
            editButton.addEventListener("click", () => {
                editExperience(experience);
            });
        
            card.appendChild(editButton);
        }

        if (isOwnProfile) {
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "delete-experience-btn";
            deleteButton.textContent = "Delete";
        
            deleteButton.addEventListener("click", () => {
                deleteExperience(experience.id);
            });
        
            card.appendChild(deleteButton);
        }

        card.appendChild(position);
        card.appendChild(company);
        card.appendChild(location);
        card.appendChild(dates);
        card.appendChild(description);

        experienceList.appendChild(card);
    });
}

function editExperience(experience) {
    experiencePosition.value = experience.position;
    experienceCompany.value = experience.company;
    experienceLocation.value = experience.location || "";

    experienceStartDate.value =
        new Date(experience.startDate).toISOString().split("T")[0];

    experienceCurrent.checked = experience.current;

    experienceEndDate.value = experience.endDate
        ? new Date(experience.endDate).toISOString().split("T")[0]
        : "";

    experienceEndDate.disabled = experience.current;

    experienceDescription.value = experience.description || "";

    experienceMessage.textContent = "Editing experience. Make your changes and save.";

    experienceForm.dataset.editingId = experience.id;

    experienceForm.querySelector('button[type="submit"]').textContent =
        "Update Experience";

    experienceForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// =====================================
// DELETE WORK EXPERIENCE
// =====================================

async function deleteExperience(id) {

    if (!confirm("Are you sure you want to delete this experience?")) {
        return;
    }

    try {
        const response = await fetch(`/api/users/me/experiences/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${profileToken}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not delete experience.");
        }

        await loadExperiences();

    } catch (error) {
        console.error("Delete experience error:", error);
        alert(error.message);
    }
}

    // =====================================
// ADD WORK EXPERIENCE
// =====================================

experienceCurrent.addEventListener("change", () => {
    experienceEndDate.disabled = experienceCurrent.checked;

    if (experienceCurrent.checked) {
        experienceEndDate.value = "";
    }
});


experienceForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const experienceData = {
        position: experiencePosition.value.trim(),
        company: experienceCompany.value.trim(),
        location: experienceLocation.value.trim(),
        startDate: experienceStartDate.value,
        endDate: experienceEndDate.value || null,
        current: experienceCurrent.checked,
        description: experienceDescription.value.trim()
    };

    try {
        const editingId = experienceForm.dataset.editingId;

const response = await fetch(
    editingId
        ? `/api/users/me/experiences/${editingId}`
        : "/api/users/me/experiences",
    {
             method: editingId ? "PATCH" : "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${profileToken}`
            },
            body: JSON.stringify(experienceData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not add experience.");
        }

        experienceMessage.textContent = editingId
    ? "Experience updated successfully."
    : "Experience added successfully.";
        experienceMessage.style.color = "green";

        delete experienceForm.dataset.editingId;

        experienceForm.querySelector('button[type="submit"]').textContent =
            "Add Experience";

        experienceForm.reset();
        experienceEndDate.disabled = false;

        await loadExperiences();

    } catch (error) {
        console.error("Add experience error:", error);

        experienceMessage.textContent = error.message;
        experienceMessage.style.color = "red";
    }
});

    // =====================================
    // LOAD PROFILE
    // =====================================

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

            // Load work experiences
            if (isOwnProfile) {
                await loadExperiences();
            } else {
                displayExperiences(user.experiences || []);
            }

            // Load saved skills for all profiles
            userSkills = user.skills || [];
            displaySkills();

            // Check existing CV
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

                // Hide CV information from visitors
                cvInput.closest(".profile-form-group").style.display = "none";

                // Hide skill editing controls from visitors
                skillsInput.closest(".skills-input-row").style.display = "none";

                skillsInput.closest(".profile-form-group")
                    .querySelector("label").style.display = "none";

                skillsInput.closest(".profile-form-group")
                    .querySelector("small").style.display = "none";

                imageInput.closest(".profile-form-group").style.display = "none";

                profileForm.querySelector(".profile-save-btn").style.display = "none";
                logoutBtn.style.display = "none";

                // Hide the experience form from visitors
                experienceForm.style.display = "none";

                // Hide the divider below the form
                experienceCard.querySelector(".profile-divider").style.display = "none";

                // Rename the experience heading for visitors
                const experienceHeadings =
                    experienceCard.querySelectorAll(".profile-form-heading");

                experienceHeadings[0].style.display = "none";
                experienceHeadings[1].querySelector("h2").textContent = "Work Experience";
                            }

        } catch (error) {
            console.error("Profile loading error:", error);
            alert(error.message);
        }
    }

    // =====================================
    // PREVIEW SELECTED IMAGE
    // =====================================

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
    // CV UPLOAD
    // =====================================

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

    // =====================================
    // CV DOWNLOAD
    // =====================================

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

    // =====================================
    // UPDATE PREVIEW WHILE TYPING
    // =====================================

    nameInput.addEventListener("input", () => {
        previewName.textContent =
            nameInput.value.trim() || "Your Name";
    });

    titleInput.addEventListener("input", () => {
        previewTitle.textContent =
            titleInput.value.trim() || "NexLink Member";
    });

    // =====================================
    // SAVE PROFILE
    // =====================================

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

    // =====================================
    // LOGOUT
    // =====================================

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("token");
            window.location.href = "../login.html";
        });
    }

    // Load profile when page opens
    await loadProfile();

})();
