import express from "express"
import prisma from "../lib/prisma.js"
import authenticateToken from "../authMiddleware/middleware.js"
import upload, { uploadCV } from "../middleware/uploads.js"
import path from "path"
import fs from "fs/promises"

const router = express.Router()

// get my profile
router.get("/me", authenticateToken, async (req,res)=>{
    console.log("Profile route user:", req.user)
    try{
        const user = await prisma.user.findUnique({
            where: { id:req.user.userId},
            select: {
                id: true,
                name: true,
                email: true,
                title: true,
                profileImage: true,
                cvFile: true,
                skills: true,
                createdAt: true,
            }
        })

        if (!user){
            return res.status(404).json({
                message: "User not found"
            })
        }

        res.json({
            message: "Profile retreived successfully", user
        })

    } catch(error){
        console.error(error)
        res.status(500).json({
            message: "Could not retrieve profile"
        })
    }
})


router.patch("/me", authenticateToken, async (req,res)=>{
    try{
        const {name, title, profileImage, skills} = req.body
        const data = {}

        //cheking and storing the name input
        if(name !== undefined){
            if(typeof name !== "string" || !name.trim()){
                return res.status(400).json({
                    message: "Name must be a non-empty string"
                })
            }
            data.name = name.trim()
        }

        //cheking and storing the title
        if(title !== undefined){
            if(title !== null && typeof title !== "string"){
                return res.status(400).json({
                    message: "Title must be a string or null"
                })
            }
            data.title = title
        }

        //cheking and storing the profile image
        if(profileImage !== undefined){
            if(profileImage !== null && typeof profileImage !== "string"){
                return res.status(400).json({
                    message: "Profile image must be a URL or null"
                })
            }

            if( typeof profileImage === "string"){
                try {
                    const imageUrl = new URL(profileImage)

                    if (!["http:","https:"].includes(imageUrl.protocol)) {
                        throw new Error("invalid protocol")
                    }
                } catch {
                    return res.status(400).json({
                        message: "Please provide a valid profile image URL"
                    })
                }
            }
            data.profileImage = profileImage

            // Checking and storing skills

        }

        if (skills !== undefined) {
            if (
                !Array.isArray(skills) ||
                skills.length > 30 ||
                skills.some(skill =>
                    typeof skill !== "string" ||
                    !skill.trim() ||
                    skill.trim().length > 50
                )
            ) {
                return res.status(400).json({
                    message: "Skills must be an array of up to 30 valid skill names."
                })
            }
        
            data.skills = [...new Set(
                skills.map(skill => skill.trim())
            )]
        }

        // check all of the inputs are empty
        if (Object.keys(data).length === 0){
            return res.status(400).json({
                message: "Please provide at least one field to update"
            })
        }

        const updateUser = await prisma.user.update({
            where: {id: req.user.userId},
            data,
            select: {
                id: true,
                name: true,
                email: true,
                title: true,
                profileImage: true,
                skills: true,
                createdAt: true
            }
        })

        //update user profile
        res.json({
            message: "Profile updated successfully",
            user: updateUser
        })


    } catch(error){
        console.error(error)
        res.status(500).json({
            message: "Could not update profile"
        })
    }
})
//------------------------------------------------



// Upload profile picture
router.post(
    "/me/photo",
    authenticateToken,
    upload.single("profileImage"),
    async (req, res) => {
        try {
            // Check whether an image was uploaded
            if (!req.file) {
                return res.status(400).json({
                    message: "Please select an image."
                });
            }

            // Save the image path in PostgreSQL
            const imagePath = `/uploads/${req.file.filename}`;

            const user = await prisma.user.update({
                where: {
                    id: req.user.userId
                },
                data: {
                    profileImage: imagePath
                },
                select: {
                    id: true,
                    name: true,
                    title: true,
                    profileImage: true
                }
            });

            res.json({
                message: "Profile picture uploaded successfully.",
                user
            });

        } catch (error) {
            console.error("Profile picture upload error:", error);

            res.status(500).json({
                message: "Could not upload profile picture."
            });
        }
    }
);
//------------------------------------------------


// Upload cv pdf
// Upload CV (PDF only)
router.post(
    "/me/cv",
    authenticateToken,
    uploadCV.single("cv"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please select a PDF file."
                });
            }

            const cvPath = `/uploads/${req.file.filename}`;

            const user = await prisma.user.update({
                where: {
                    id: req.user.userId
                },
                data: {
                    cvFile: cvPath
                },
                select: {
                    id: true,
                    cvFile: true
                }
            });

            res.json({
                message: "CV uploaded successfully.",
                user
            });

        } catch (error) {
            console.error("CV upload error:", error);

            res.status(500).json({
                message: "Could not upload CV."
            });
        }
    }
);


// Download my CV (authenticated)
router.get("/me/cv", authenticateToken, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.userId
            },
            select: {
                cvFile: true
            }
        });

        if (!user || !user.cvFile) {
            return res.status(404).json({
                message: "No CV has been uploaded."
            });
        }

        const filePath = path.join(
            process.cwd(),
            "public",
            user.cvFile.replace(/^\/uploads\//, "uploads/")
        );

        await fs.access(filePath);

        res.download(filePath, "CV.pdf");

    } catch (error) {
        console.error("CV download error:", error);

        res.status(404).json({
            message: "CV file could not be found."
        });
    }
});


// =====================================
// WORK EXPERIENCE ROUTES
// =====================================

// Get my work experiences
router.get("/me/experiences", authenticateToken, async (req, res) => {
    try {
        const experiences = await prisma.experience.findMany({
            where: {
                userId: req.user.userId
            },
            orderBy: {
                startDate: "desc"
            }
        });

        res.json({
            message: "Experiences retrieved successfully.",
            experiences
        });

    } catch (error) {
        console.error("Get experiences error:", error);

        res.status(500).json({
            message: "Could not retrieve experiences."
        });
    }
});


// Add a work experience
router.post("/me/experiences", authenticateToken, async (req, res) => {
    try {
        const {
            position,
            company,
            location,
            startDate,
            endDate,
            current,
            description
        } = req.body;

        if (
            typeof position !== "string" ||
            !position.trim() ||
            typeof company !== "string" ||
            !company.trim() ||
            !startDate
        ) {
            return res.status(400).json({
                message: "Position, company, and start date are required."
            });
        }

        const parsedStartDate = new Date(startDate);
        const parsedEndDate = endDate ? new Date(endDate) : null;

        if (Number.isNaN(parsedStartDate.getTime())) {
            return res.status(400).json({
                message: "Please provide a valid start date."
            });
        }

        if (parsedEndDate && Number.isNaN(parsedEndDate.getTime())) {
            return res.status(400).json({
                message: "Please provide a valid end date."
            });
        }

        if (parsedEndDate && parsedEndDate < parsedStartDate) {
            return res.status(400).json({
                message: "End date cannot be earlier than start date."
            });
        }

        const experience = await prisma.experience.create({
            data: {
                position: position.trim(),
                company: company.trim(),
                location: location?.trim() || null,
                startDate: parsedStartDate,
                endDate: current ? null : parsedEndDate,
                current: Boolean(current),
                description: description?.trim() || null,
                userId: req.user.userId
            }
        });

        res.status(201).json({
            message: "Experience added successfully.",
            experience
        });

    } catch (error) {
        console.error("Add experience error:", error);

        res.status(500).json({
            message: "Could not add experience."
        });
    }
});


// =====================================
// UPDATE WORK EXPERIENCE
// =====================================

router.patch("/me/experiences/:id", authenticateToken, async (req, res) => {
    try {
        const experienceId = Number(req.params.id);

        if (!Number.isInteger(experienceId) || experienceId <= 0) {
            return res.status(400).json({
                message: "Invalid experience ID."
            });
        }

        const {
            position,
            company,
            location,
            startDate,
            endDate,
            current,
            description
        } = req.body;

        if (
            typeof position !== "string" ||
            !position.trim() ||
            typeof company !== "string" ||
            !company.trim() ||
            !startDate
        ) {
            return res.status(400).json({
                message: "Position, company, and start date are required."
            });
        }

        const parsedStartDate = new Date(startDate);
        const parsedEndDate = endDate ? new Date(endDate) : null;

        if (
            Number.isNaN(parsedStartDate.getTime()) ||
            (parsedEndDate && Number.isNaN(parsedEndDate.getTime()))
        ) {
            return res.status(400).json({
                message: "Please provide valid dates."
            });
        }

        if (parsedEndDate && parsedEndDate < parsedStartDate) {
            return res.status(400).json({
                message: "End date cannot be earlier than start date."
            });
        }

        const existingExperience = await prisma.experience.findFirst({
            where: {
                id: experienceId,
                userId: req.user.userId
            }
        });

        if (!existingExperience) {
            return res.status(404).json({
                message: "Experience not found."
            });
        }

        const updatedExperience = await prisma.experience.update({
            where: {
                id: experienceId
            },
            data: {
                position: position.trim(),
                company: company.trim(),
                location: location?.trim() || null,
                startDate: parsedStartDate,
                endDate: current ? null : parsedEndDate,
                current: Boolean(current),
                description: description?.trim() || null
            }
        });

        res.json({
            message: "Experience updated successfully.",
            experience: updatedExperience
        });

    } catch (error) {
        console.error("Update experience error:", error);

        res.status(500).json({
            message: "Could not update experience."
        });
    }
});


// Delete a work experience
router.delete("/me/experiences/:id", authenticateToken, async (req, res) => {
    try {
        const experienceId = Number(req.params.id);

        if (!Number.isInteger(experienceId) || experienceId <= 0) {
            return res.status(400).json({
                message: "Invalid experience ID."
            });
        }

        const experience = await prisma.experience.findFirst({
            where: {
                id: experienceId,
                userId: req.user.userId
            }
        });

        if (!experience) {
            return res.status(404).json({
                message: "Experience not found."
            });
        }

        await prisma.experience.delete({
            where: {
                id: experienceId
            }
        });

        res.json({
            message: "Experience deleted successfully."
        });

    } catch (error) {
        console.error("Delete experience error:", error);

        res.status(500).json({
            message: "Could not delete experience."
        });
    }
});

//------------------------------------------------


// Search for users
router.get("/", async (req, res) => {
    try {
        const search = req.query.search?.trim() || "";

        const users = await prisma.user.findMany({
            where: search
                ? {
                    OR: [
                        {
                            name: {
                                contains: search,
                                mode: "insensitive"
                            }
                        },
                        {
                            title: {
                                contains: search,
                                mode: "insensitive"
                            }
                        }
                    ]
                }
                : {},
            select: {
                id: true,
                name: true,
                title: true,
                profileImage: true
            },
            orderBy: {
                name: "asc"
            }
        });

        res.json(users);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Could not retrieve users."
        });
    }
});
//----------------------------------------------------



// view another users profile
router.get("/:id", async (req,res)=>{
    try{
        const userId = Number(req.params.id)

        //cheking user id
        if (!Number.isInteger(userId) || userId <= 0){
            return res.status(400).json({
                message: "Invalid user ID"
            })
        }

        //fetch user info
        const user = await prisma.user.findUnique({
            where: {id: userId},
            select: {
                id: true,
                name: true,
                title: true,
                profileImage: true,
                skills: true,
                experiences: {
                    orderBy: {
                        startDate: "desc"
                    }
                },
                createdAt: true
            }
        })

        // user not found
        if (!user){
            return res.status(404).json({
                message: "User not found"
            })
        }

        //output user info
        res.json({
            message: "Profile retrieved successfully", user
        })

    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not retrieve profile"
        })
    }
})

export default router