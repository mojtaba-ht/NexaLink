import express from "express";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";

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

export default router