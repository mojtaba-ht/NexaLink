
(async function () {

    const jobsContainer = document.getElementById("jobsContainer");
    const jobForm = document.getElementById("jobForm");
    const jobMessage = document.getElementById("jobMessage");
    const token = localStorage.getItem("token");

    const jobSearch = document.getElementById("jobSearch");
    const locationFilter = document.getElementById("locationFilter");
    const jobTypeFilter = document.getElementById("jobTypeFilter");
    const clearFilters = document.getElementById("clearFilters");

    let filterTimeout;

    let currentUserId = null;

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }

// Get the currently logged-in user's information
async function loadCurrentUser() {

    console.log("loadCurrentUser function started");

    if (!token) return;

    try {
        const response = await fetch("/api/users/me", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            currentUserId = data.user.id;
            console.log("Current user ID loaded", currentUserId)
        }

    } catch (error) {
        console.error("Could not identify current user:", error);
    }
}

    // Load all available job offers
    async function loadJobs() {
        try {
            const response = await fetch("/api/jobs/");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not load jobs.");
            }

            jobsContainer.innerHTML = "";

            const searchTerm = jobSearch.value.trim().toLowerCase();
const locationTerm = locationFilter.value.trim().toLowerCase();
const selectedType = jobTypeFilter.value;

const filteredJobs = data.jobs.filter(job => {

    const matchesSearch =
        job.title.toLowerCase().includes(searchTerm) ||
        job.company.toLowerCase().includes(searchTerm);

    const matchesLocation =
        job.location.toLowerCase().includes(locationTerm);

    const matchesType =
        selectedType === "" || job.jobType === selectedType;

    return matchesSearch && matchesLocation && matchesType;
});

if (filteredJobs.length === 0) {
    jobsContainer.innerHTML = "<p>No matching jobs found.</p>";
    return;
}

filteredJobs.forEach(job => {

                const jobCard = document.createElement("div");

                console.log("Logged-in user ID:", currentUserId);
                // console.log("Job owner ID:", job.user?.id);
                // console.log("Is owner:", job.user?.id === currentUserId);   

                jobCard.className = "job-card";

                const title = document.createElement("h3");
                title.textContent = job.title;

                const company = document.createElement("p");
                company.textContent = job.company;

                const location = document.createElement("p");
                location.textContent = "Location: " + job.location;

                const jobType = document.createElement("p");
                jobType.textContent = "Job type: " + job.jobType;

                const salary = document.createElement("p");
                salary.textContent = "Salary: " + (job.salary || "Not specified");
                salary.className = "job-salary";

                const description = document.createElement("p");
                description.textContent = job.description;

                const requirements = document.createElement("p");
                requirements.textContent =
                    "Requirements: " + (job.requirements || "Not specified");

                    const employer = document.createElement("div");
                    employer.className = "job-employer";
                    
                    const posterImage = document.createElement("img");
                    
                    if (job.user?.profileImage) {
                        posterImage.src = job.user.profileImage;
                        posterImage.alt = job.user.name || "Job poster";
                    } else {
                        posterImage.style.display = "none";
                    }
                    
                    const employerName = document.createElement("span");
                    employerName.textContent =
                        "Posted by: " + (job.user?.name || "NexLink Member");
                    
                    employer.appendChild(posterImage);
                    employer.appendChild(employerName);

                    const jobActions = document.createElement("div");
                    jobActions.className = "job-actions";

                    // Show management buttons only to the job owner
                    if (
                        currentUserId !== null &&
                        String(job.user?.id) === String(currentUserId)
                    ) {

                        const editButton = document.createElement("button");
                        editButton.textContent = "Edit";
                        editButton.className = "edit-job-btn";
                        

                        
editButton.addEventListener("click", () => {

    // Check if an edit form is already open
    if (jobCard.querySelector(".edit-job-form")) return;

    const editForm = document.createElement("form");
    editForm.className = "edit-job-form";

    editForm.innerHTML = `
        <h3>Edit Job Offer</h3>

        <input type="text" name="title" value="${escapeHTML(job.title)}" placeholder="Job title" required>

        <input type="text" name="company" value="${escapeHTML(job.company)}" placeholder="Company name" required>

        <textarea name="description" placeholder="Description" required>${escapeHTML(job.description)}</textarea>

        <textarea name="requirements" placeholder="Requirements">${escapeHTML(job.requirements || "")}</textarea>

        <input type="text" name="location" value="${escapeHTML(job.location)}" placeholder="Location" required>

        <select name="jobType" required>
            <option value="Full-time" ${job.jobType === "Full-time" ? "selected" : ""}>Full-time</option>
            <option value="Part-time" ${job.jobType === "Part-time" ? "selected" : ""}>Part-time</option>
            <option value="Remote" ${job.jobType === "Remote" ? "selected" : ""}>Remote</option>
            <option value="Internship" ${job.jobType === "Internship" ? "selected" : ""}>Internship</option>
            <option value="Contract" ${job.jobType === "Contract" ? "selected" : ""}>Contract</option>
        </select>

        <input type="text" name="salary" value="${escapeHTML(job.salary || "")}" placeholder="Salary (optional)">

        <input type="email" name="email" value="${escapeHTML(job.email)}" placeholder="Application email" required>

        <button type="submit">Save Changes</button>
        <button type="button" class="cancel-edit-btn">Cancel</button>
    `;

    jobCard.appendChild(editForm);

    editForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const formData = new FormData(editForm);

        const updatedJob = Object.fromEntries(formData.entries());

        try {
            const response = await fetch(`/api/jobs/${job.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(updatedJob)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not update job.");
            }

            alert("Job offer updated successfully!");
            await loadJobs();

        } catch (error) {
            console.error("Edit job error:", error);
            alert(error.message);
        }
    });

    editForm.querySelector(".cancel-edit-btn").addEventListener("click", () => {
        editForm.remove();
    });

});


                        const deleteButton = document.createElement("button");
                        deleteButton.textContent = "Delete";
                        deleteButton.className = "delete-job-btn";

                        deleteButton.addEventListener("click", async () => {

                            const confirmDelete = confirm(
                                "Are you sure you want to delete this job offer?"
                            );
                        
                            if (!confirmDelete) return;
                        
                            try {
                                const response = await fetch(`/api/jobs/${job.id}`, {
                                    method: "DELETE",
                                    headers: {
                                        "Authorization": `Bearer ${token}`
                                    }
                                });
                        
                                const data = await response.json();
                        
                                if (!response.ok) {
                                    throw new Error(data.message || "Could not delete job.");
                                }
                        
                                alert("Job offer deleted successfully!");
                        
                                await loadJobs();
                        
                            } catch (error) {
                                console.error("Delete job error:", error);
                                alert(error.message);
                            }
                        
                        });

                        jobActions.appendChild(editButton);
                        jobActions.appendChild(deleteButton);
                    }

                    const applyButton = document.createElement("a");
                    applyButton.href = "#";
                    applyButton.addEventListener("click", async (event) => {
                        event.preventDefault();
                    
                        try {
                            const response = await fetch(`/api/jobs/${job.id}/apply`);
                            const data = await response.json();
                    
                            if (!response.ok) {
                                throw new Error(data.message || "Could not retrieve application details.");
                            }
                    
                            window.location.href = data.application.applicationLink;
                    
                        } catch (error) {
                            console.error("Application error:", error);
                            alert("Could not open the application email link.");
                        }
                    });
                applyButton.textContent = "Apply by Email";
                applyButton.className = "apply-job-btn";

                jobCard.appendChild(title);
                jobCard.appendChild(company);
                jobCard.appendChild(location);
                jobCard.appendChild(jobType);
                jobCard.appendChild(salary);
                jobCard.appendChild(description);
                jobCard.appendChild(requirements);
                jobCard.appendChild(employer);
                jobCard.appendChild(applyButton);

                if (jobActions.children.length > 0) {
                    jobCard.appendChild(jobActions);
                }

                jobsContainer.appendChild(jobCard);

            });

        } catch (error) {
            console.error("Jobs loading error:", error);
            jobsContainer.innerHTML =
                "<p>Could not load jobs. Please try again.</p>";
        }
    }

    await loadCurrentUser();
    await loadJobs();

    // =====================================
// JOB SEARCH AND FILTER EVENTS
// =====================================

function applyFilters() {
    loadJobs();
}

// Search by title or company
jobSearch.addEventListener("input", () => {
    clearTimeout(filterTimeout);

    filterTimeout = setTimeout(applyFilters, 300);
});

// Filter by location
locationFilter.addEventListener("input", () => {
    clearTimeout(filterTimeout);

    filterTimeout = setTimeout(applyFilters, 300);
});

// Filter by job type
jobTypeFilter.addEventListener("change", applyFilters);

// Clear all filters
clearFilters.addEventListener("click", () => {
    jobSearch.value = "";
    locationFilter.value = "";
    jobTypeFilter.value = "";

    applyFilters();
});


    // Publish a new job offer
    jobForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!token) {
            window.location.href = "../login.html";
            return;
        }

        const jobData = {
            title: document.getElementById("jobTitle").value,
            company: document.getElementById("company").value,
            description: document.getElementById("description").value,
            requirements: document.getElementById("requirements").value,
            location: document.getElementById("location").value,
            jobType: document.getElementById("jobType").value,
            email: document.getElementById("email").value,
            salary: document.getElementById("salary").value
        };

        try {
            const response = await fetch("/api/jobs/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(jobData)
            });

            const data = await response.json();
            console.log("Current user API response:", data)

            if (!response.ok) {
                throw new Error(data.message || "Could not publish job.");
            }

            jobMessage.textContent = "Job published successfully!";
            jobMessage.style.color = "green";

            jobForm.reset();

            
            await loadJobs();

        } catch (error) {
            jobMessage.textContent = error.message;
            jobMessage.style.color = "red";
        }
    });

    const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        window.location.href = "../login.html";
    });
}

})();
