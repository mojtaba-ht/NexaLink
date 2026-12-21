import express from "express";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";
import jwt from "jsonwebtoken"
import "dotenv/config"
import authenticateToken from "../authMiddleware/middleware.js";

const router = express.Router()

// Register a new user
router.post("/register", async (req,res)=>{
    try{
        const {name, email, password} = req.body


    // making sure all inputs are provided
    if (!name || !email || !password){
        return res.statusCode(400).json({
            message: "Please provide name, email and password"
        })
    }

    // cheking for duplicate emails
    const existingUser = await prisma.user.findUnique({
        where: {email: email}
    })

    if(existingUser){
        return res.status(409).json({
            message: "This email is already registered"
        })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Save the new user
    const newUser = await prisma.user.create({
        data: {
            name: name,
            email: email,
            password: hashedPassword
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true
        }
    })

    // successfull operation output
    res.status(201).json({
        message: "Account created successfully",
        user: newUser
    })
    }

    catch (error){
        console.error("Registration failed:",error)

        res.status(500).json({
            message: "Someting went wrong"
        })
    }
})




//-------------------------------------------------
//------------------Login route--------------------

router.post("/login", async(req,res)=>{
    try{
        const {email, password} = req.body
    
    // cheking if email and password were provided
    if(!email || !password){
        return res.status(401).json({
            message: "Please provide both email and password"
        })
    }

    // finding the user in the database
    const user = await prisma.user.findFirst({
        where: {
            email: {
                equals: email.trim(),
                mode: "insensitive"
            }
        }
    });

    //check if the user exists
    if(!user){
        return res.status(401).json({
            message: "User not found"
        })
    }

    // compare password with hash
    const isPassCorrect = await bcrypt.compare(
        password,
        user.password
    )

    if(!isPassCorrect){
        return res.status(401).json({
            message: "Invalid password"
        })
    }

    // Generate JWT token
    const token = jwt.sign(
        { userId: user.id},
        process.env.JWT_SECRET,
        { expiresIn: "7d"}
    )

    // Send successfull response
    res.status(200).json({
        message: "Login successfull!",
        token: token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    })

    } catch(error){
        console.error("Login failed:", error)

        res.status(500).json({
            message: "Something went wrong"
        })
    }

})



//-------------------------------------------------
//------------------Protected endpoint--------------------
// getting current logged in user
router.get("/me", authenticateToken, async (req, res)=>{
    try{
        const user = await prisma.user.fundUnique({
            where: {
                id: req.user.userId
            },
            select: {
                id: true,
                name: true,
                email: true,
                title: true,
                profileImage: true,
                createdAt: true
            }
        })

        if (!user){
            return res.statusCode(404).json({
                message: "User not found!"
            })
        }

        res.json({
            message: "Authentication successfull",
            user: user
        })
    } catch (error){
        console.error(error)

        res.status(500).json({
            message: "Something went wrong"
        })
    }
})



export default router