import express from "express";
import prisma from "../lib/prisma.js";
import authenticateToken from "../authMiddleware/middleware.js";

const router = express.Router()

//Creating a post
router.post("/", authenticateToken, async (req,res)=>{
    try{
        const {content} = req.body

        //check if the content is provided or not
        if (!content || typeof content !== "string" || !content.trim()){
            return res.status(400).json({
                message: "Post content cannot be empty"
            })
        }

        //Saving the post in the database
        const newPost = await prisma.post.create({
            data: {
                content: content.trim(),
                userId: req.user.userId
            },
            
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        title: true,
                        profileImage: true
                    }
                }
            }
        })

        //new post output
        res.status(201).json({
            message: "Post created successfully",
            post: newPost
        })
    } catch(error){
        console.error(error)

        res.status(500).json({
            message: "Could not create the post"
        })
    }
})


//Outputing all of the posts
router.get("/", async (req,res)=>{
    try {
        const posts = await prisma.post.findMany({

            //ordering the posts by the date added
            orderBy: {
                createdAt: "desc"
            },

            //fetching user info
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        title: true,
                        profileImage: true
                    }
                }
            }
        })

        //output the posts
        res.json({
            message: "News feed retrieved sucessfully",
            totalPosts: posts.length,
            posts
        })

    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not retrieve the posts"
        })
    }
})

export default router