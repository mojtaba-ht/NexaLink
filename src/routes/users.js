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
        const {name, title, profileImage} = req.body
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