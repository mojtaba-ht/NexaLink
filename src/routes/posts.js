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
//-----------------------------------------------------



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
            totalPosts: posts.length, //counts the number of posts
            posts
        })

    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not retrieve the posts"
        })
    }
})
//-----------------------------------------------------



//update my post
router.patch("/:id", authenticateToken, async (req, res)=>{
    try{
        const postId = Number(req.params.id)
        const {content} = req.body

        //check the post id
        if (!Number.isInteger(postId) || postId <= 0){
            return res.status(400).json({
                message: "Invalid post id"
            })
        }

        //validate content
        if (typeof content !== "string" || !content.trim()){
            return res.status(400).json({
                message: "Post content cannot be empty"
            })
        }

        //finding the post
        const post = await prisma.post.findUnique({
            where: {id: postId}
        })

        //post not found
        if (!post){
            return res.status(404).json({
                message: "post not found"
            })
        }

        //cheking the post ownership
        if (post.userId !== req.user.userId){
            return res.status(403).json({
                message: "You cannot edit this post"
            })
        }

        //Update the post
        const updatedPost = await prisma.post.update({
            where: {id: postId},
            data: {
                content: content.trim()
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

        res.json({
            message: "Post updated successfully",
            post: updatedPost
        })

    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not update the post"
        })
    }
})
//-----------------------------------------------------


//Deleting my posts
router.delete("/:id", authenticateToken, async (req,res)=>{
    try{
        const postId = Number(req.params.id)

        //check post id
        if(!Number.isInteger(postId) || postId <= 0){
            return res.status(400).json({
                message: "Invalid post id"
            })
        }

        //Finding the post
        const post = await prisma.post.findUnique({
            where: {id: postId}
        })

        if(!post){
            return res.status(404).json({
                message: "Post not found"
            })
        }

        //cheking the ownership
        if(post.userId !== req.user.userId){
            return res.status(403).json({
                message: "You are not allowed to delete this post"
            })
        }

        //Delete the post
        await prisma.post.delete({
            where: {id: postId}
        })

        res.json({
            message: "Post deleted successfully",
            deletedPostId: postId
        })


    } catch(error){
        console.error(error)
        res.status(500).json({
            message: "Could not delete the post"
        })
    }
})


export default router