// REDIRECT LOGGED-IN USERS TO HOME
if (localStorage.getItem("token")) {
    window.location.href = "index.html";
}

// CHECK IF USER IS LOGGED IN
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}


// GET NAVIGATION BUTTONS
const homeBtn = document.getElementById("homeBtn");
const jobsBtn = document.getElementById("jobsBtn");
const profileBtn = document.getElementById("profileBtn");

// GET WEBSITE SECTIONS
const homeSection = document.getElementById("homeSection");
const jobsSection = document.getElementById("jobsSection");
const profileSection = document.getElementById("profileSection");

// FUNCTION TO SWITCH BETWEEN SECTIONS
function showSection(sectionToShow, activeButton) {

    // Hide all sections
    homeSection.classList.remove("active");
    jobsSection.classList.remove("active");
    profileSection.classList.remove("active");

    // Remove active style from all buttons
    homeBtn.classList.remove("active");
    jobsBtn.classList.remove("active");
    profileBtn.classList.remove("active");

    // Show selected section
    sectionToShow.classList.add("active");

    // Highlight selected button
    activeButton.classList.add("active");
}

// HOME BUTTON
homeBtn.addEventListener("click", () => {
    showSection(homeSection, homeBtn);
});

// JOBS BUTTON
jobsBtn.addEventListener("click", () => {
    showSection(jobsSection, jobsBtn);
});

// PROFILE BUTTON
profileBtn.addEventListener("click", () => {
    showSection(profileSection, profileBtn);
});


// GET POSTS CONTAINER
const postsContainer = document.getElementById("postsContainer");

// FUNCTION TO LOAD POSTS
async function loadPosts() {
    try {
        // Request posts from our backend
        const response = await fetch("/api/posts");

        if (!response.ok) {
            throw new Error("Failed to retrieve posts");
        }

        const data = await response.json();

        // Clear previous posts
        postsContainer.innerHTML = "";

        // Check whether posts exist
        if (!data.posts || data.posts.length === 0) {
            postsContainer.textContent = "No posts available yet.";
            return;
        }

        // Display each post
        data.posts.forEach(post => {

            // Create post card
            const postCard = document.createElement("div");
            postCard.classList.add("post-card");

            // Author name
            const author = document.createElement("h3");
            author.textContent = post.user.name;

            // Author title
            const authorTitle = document.createElement("p");
            authorTitle.textContent = post.user.title || "NexLink Member";

            // Post content
            const content = document.createElement("p");
            content.textContent = post.content;

            // Post date
            const date = document.createElement("small");
            date.textContent = new Date(post.createdAt).toLocaleString();

            // Add everything to the card
            
// CREATE EDIT BUTTON
const editBtn = document.createElement("button");
editBtn.textContent = "Edit";

// CREATE DELETE BUTTON
const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete";

// STYLE BUTTONS
editBtn.style.marginRight = "10px";
editBtn.style.marginTop = "12px";

deleteBtn.style.marginTop = "12px";

// ADD BUTTONS TO POST CARD
postCard.append(
    author,
    authorTitle,
    content,
    date,
    editBtn,
    deleteBtn
);

// EDIT POST
editBtn.addEventListener("click", async () => {
    const newContent = prompt("Edit your post:", post.content);

    if (newContent === null) return;

    if (!newContent.trim()) {
        alert("Post cannot be empty.");
        return;
    }

    const token = localStorage.getItem("token");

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

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Could not edit post.");
            return;
        }

        await loadPosts();
        alert("Post updated successfully!");

    } catch (error) {
        console.error(error);
        alert("Something went wrong.");
    }
});

// DELETE POST
deleteBtn.addEventListener("click", async () => {
    const confirmed = confirm("Are you sure you want to delete this post?");

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    try {
        const response = await fetch(`/api/posts/${post.id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Could not delete post.");
            return;
        }

        await loadPosts();
        alert("Post deleted successfully!");

    } catch (error) {
        console.error(error);
        alert("Something went wrong.");
    }
});


            // Add card to the page
            postsContainer.appendChild(postCard);
        });

    } catch (error) {
        console.error(error);
        postsContainer.textContent = "Could not load posts. Please try again.";
    }
}

// LOAD POSTS WHEN HOME IS CLICKED
homeBtn.addEventListener("click", loadPosts);

// LOAD POSTS WHEN WEBSITE OPENS
loadPosts();


// GET CREATE POST ELEMENTS
const postContent = document.getElementById("postContent");
const createPostBtn = document.getElementById("createPostBtn");

// CREATE A NEW POST
createPostBtn.addEventListener("click", async () => {
    try {
        const content = postContent.value.trim();

        // Check if the post is empty
        if (!content) {
            alert("Please write something before publishing.");
            return;
        }

        // Get login token
        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please log in before creating a post.");
            return;
        }

        // Send post to backend
        const response = await fetch("/api/posts", {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },

            body: JSON.stringify({
                content: content
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not create post.");
            return;
        }

        // Clear textarea
        postContent.value = "";

        // Reload News Feed
        await loadPosts();

        alert("Your post was published successfully!");

    } catch (error) {
        console.error(error);
        alert("Something went wrong while publishing your post.");
    }
});



// GET JOBS CONTAINER
const jobsContainer = document.getElementById("jobsContainer");

// FUNCTION TO LOAD JOBS
async function loadJobs() {
    try {
        const response = await fetch("/api/jobs");

        if (!response.ok) {
            throw new Error("Failed to retrieve jobs");
        }

        const data = await response.json();

        jobsContainer.innerHTML = "";

        if (!data.jobs || data.jobs.length === 0) {
            jobsContainer.textContent = "No job opportunities available.";
            return;
        }

        // DISPLAY EACH JOB
        data.jobs.forEach(job => {

            const jobCard = document.createElement("div");
            jobCard.classList.add("job-card");

            const title = document.createElement("h3");
            title.textContent = job.title;

            const company = document.createElement("p");
            company.textContent = `Company: ${job.company}`;

            const location = document.createElement("p");
            location.textContent = `Location: ${job.location}`;

            const jobType = document.createElement("p");
            jobType.textContent = `Job Type: ${job.jobType}`;

            const description = document.createElement("p");
            description.textContent = job.description;

            const employer = document.createElement("p");
            employer.textContent = `Posted by: ${job.user.name}`;

            const date = document.createElement("small");
            date.textContent = new Date(job.createdAt).toLocaleString();

            // APPLY BUTTON
            const applyBtn = document.createElement("button");
            applyBtn.textContent = "Apply Now";

            
applyBtn.addEventListener("click", async () => {
    try {
        const response = await fetch(
            `/api/jobs/${job.id}/apply`
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Could not retrieve application details.");
            return;
        }

        // Open the user's email application
        window.location.href = data.application.applicationLink;

    } catch (error) {
        console.error(error);
        alert("Could not open the application email.");
    }
});


            jobCard.append(
                title,
                company,
                location,
                jobType,
                description,
                employer,
                date,
                applyBtn
            );

            jobsContainer.appendChild(jobCard);
        });

    } catch (error) {
        console.error(error);
        jobsContainer.textContent = "Could not load job offers.";
    }
}

// LOAD JOBS WHEN JOBS TAB IS CLICKED
jobsBtn.addEventListener("click", loadJobs);



// GET JOB FORM ELEMENTS
const showJobFormBtn = document.getElementById("showJobFormBtn");
const jobFormContainer = document.getElementById("jobFormContainer");

// SHOW JOB FORM
showJobFormBtn.addEventListener("click", () => {

    // Toggle form visibility
    if (jobFormContainer.innerHTML !== "") {
        jobFormContainer.innerHTML = "";
        return;
    }

    jobFormContainer.innerHTML = `
        <div class="create-post">

            <h3>Publish a Job Opportunity</h3>

            <form id="jobForm">

                <input type="text" id="jobTitle"
                    placeholder="Job Title" required>

                <input type="text" id="jobCompany"
                    placeholder="Company Name" required>

                <textarea id="jobDescription"
                    placeholder="Job Description" required></textarea>

                <textarea id="jobRequirements"
                    placeholder="Job Requirements (Optional)"></textarea>

                <input type="text" id="jobLocation"
                    placeholder="Job Location" required>

                <select id="jobType" required>
                    <option value="">Select Job Type</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Remote">Remote</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                </select>

                <input type="email" id="jobEmail"
                    placeholder="Application Email" required>

                <button type="submit">Publish Job</button>

            </form>

        </div>
    `;

    // HANDLE FORM SUBMISSION
    const jobForm = document.getElementById("jobForm");

    jobForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please log in first.");
            return;
        }

        const jobData = {
            title: document.getElementById("jobTitle").value.trim(),
            company: document.getElementById("jobCompany").value.trim(),
            description: document.getElementById("jobDescription").value.trim(),
            requirements: document.getElementById("jobRequirements").value.trim(),
            location: document.getElementById("jobLocation").value.trim(),
            jobType: document.getElementById("jobType").value,
            email: document.getElementById("jobEmail").value.trim()
        };

        try {
            const response = await fetch("/api/jobs", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify(jobData)
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Could not publish job.");
                return;
            }

            alert("Job published successfully!");

            jobFormContainer.innerHTML = "";

            await loadJobs();

        } catch (error) {
            console.error(error);
            alert("Something went wrong.");
        }
    });
});

//-----------------------------------------------------
//---------------------Profile------------------------

// GET PROFILE CONTAINER
const profileContainer = document.getElementById("profileContainer");

// FUNCTION TO LOAD USER PROFILE
async function loadProfile() {
    try {
        const token = localStorage.getItem("token");

        if (!token) {
            profileContainer.textContent = "Please log in to view your profile.";
            return;
        }

        const response = await fetch("/api/users/me", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            profileContainer.textContent =
                data.message || "Could not load profile.";
            return;
        }

        const user = data.user;

        // CLEAR PREVIOUS CONTENT
        profileContainer.innerHTML = "";

        // CREATE PROFILE ELEMENTS
        const name = document.createElement("h2");
        name.textContent = user.name;

        const title = document.createElement("h3");
        title.textContent = user.title || "NexLink Member";

        const email = document.createElement("p");
        email.textContent = `Email: ${user.email}`;

        // DISPLAY PROFILE IMAGE
        const image = document.createElement("img");

        image.src = user.profileImage || "https://placehold.co/120x120?text=Profile";

        image.alt = "Profile Picture";
        image.style.width = "120px";
        image.style.height = "120px";
        image.style.borderRadius = "50%";
        image.style.objectFit = "cover";
        image.style.marginBottom = "15px";

        // ADD ELEMENTS TO PROFILE
        profileContainer.append(
            image,
            name,
            title,
            email
        );

    } catch (error) {
        console.error(error);
        profileContainer.textContent = "Something went wrong.";
    }
}

// LOAD PROFILE WHEN PROFILE TAB IS CLICKED
profileBtn.addEventListener("click", loadProfile);


// GET EDIT PROFILE ELEMENTS
const editProfileBtn = document.getElementById("editProfileBtn");
const editProfileFormContainer = document.getElementById("editProfileFormContainer");

// SHOW EDIT PROFILE FORM
editProfileBtn.addEventListener("click", async () => {
    const token = localStorage.getItem("token");

    // GET CURRENT USER INFORMATION
    const response = await fetch("/api/users/me", {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        alert(data.message || "Could not load profile.");
        return;
    }

    const user = data.user;

    // CREATE THE FORM
    editProfileFormContainer.innerHTML = `
        <h3>Edit Your Profile</h3>

        <form id="editProfileForm">

            <label>Name</label>
            <input
                type="text"
                id="editName"
                required
            >

            <label>Professional Title</label>
            <input
                type="text"
                id="editTitle"
            >

            <label>Profile Image URL (Optional)</label>
            <input
                type="url"
                id="editProfileImage"
                placeholder="Leave empty if you don't have one"
            >

            <button type="submit">Save Changes</button>

        </form>
    `;

    // FILL INPUTS WITH CURRENT INFORMATION
    document.getElementById("editName").value = user.name;
    document.getElementById("editTitle").value = user.title || "";
    document.getElementById("editProfileImage").value =
        user.profileImage || "";
    
    // HANDLE PROFILE FORM SUBMISSION
    document.getElementById("editProfileForm")
        .addEventListener("submit", async (event) => {

            event.preventDefault();

            const updatedProfile = {
                name: document.getElementById("editName").value,
                title: document.getElementById("editTitle").value
            };
            
            // Only include profileImage if the user entered a URL
            const imageURL = document.getElementById("editProfileImage").value.trim();
            
            if (imageURL !== "") {
                updatedProfile.profileImage = imageURL;
            }

            try {
                const updateResponse = await fetch("/api/users/me", {
                    method: "PATCH",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify(updatedProfile)
                });

                const updateData = await updateResponse.json();

                if (!updateResponse.ok) {
                    alert(updateData.message || "Profile update failed.");
                    return;
                }

                alert("Profile updated successfully!");

                // CLOSE THE FORM
                editProfileFormContainer.innerHTML = "";

                // REFRESH PROFILE INFORMATION
                await loadProfile();

            } catch (error) {
                console.error(error);
                alert("Something went wrong while updating your profile.");
            }
        });


});



//-----------------------------------------------------
//---------------------Log out-------------------------



logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    window.location.href = "login.html";
});

//------------------------------------------------
//-------------Regstration------------------------



// GET AUTHENTICATION ELEMENTS
const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const showRegisterBtn = document.getElementById("showRegisterBtn");
const showLoginBtn = document.getElementById("showLoginBtn");

// SWITCH TO REGISTRATION FORM
showRegisterBtn.addEventListener("click", () => {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
});

// SWITCH TO LOGIN FORM
showLoginBtn.addEventListener("click", () => {
    registerForm.style.display = "none";
    loginForm.style.display = "block";
});

// REGISTER NEW USER
registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const userData = {
        name: document.getElementById("registerName").value,
        email: document.getElementById("registerEmail").value,
        password: document.getElementById("registerPassword").value
    };

    try {
        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Registration failed.");
            return;
        }

        alert("Account created successfully! Please log in.");

        registerForm.reset();
        registerForm.style.display = "none";
        loginForm.style.display = "block";

    } catch (error) {
        console.error(error);
        alert("Something went wrong during registration.");
    }
});

//------------------------------------------------
//------------------Log in------------------------


// HANDLE LOGIN FORM
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const loginData = {
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
    };

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(loginData)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Login failed.");
            return;
        }

        // SAVE LOGIN TOKEN
        localStorage.setItem("token", data.token);

        // HIDE LOGIN SCREEN
        authSection.style.display = "none";

        // SHOW NEXLINK APPLICATION
        appSection.style.display = "block";

        // SHOW HOME PAGE
        showSection(homeSection, homeBtn);

        // LOAD NEWS FEED
        await loadPosts();

        alert("Welcome to NexLink!");

    } catch (error) {
        console.error(error);
        alert("Something went wrong during login.");
    }
});

//-------------------------------------------------------

// LOAD POSTS WHEN THE PAGE OPENS
loadPosts();

// LOAD JOBS WHEN THE PAGE OPENS
loadJobs();

// LOAD USER PROFILE WHEN THE PAGE OPENS
loadProfile();