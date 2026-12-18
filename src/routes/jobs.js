import express from "express";
import prisma from "../lib/prisma.js";
import authenticateToken from "../authMiddleware/middleware.js";

const router = express.Router()

//Creating a job offer
router.post("/", authenticateToken, async (req,res)=>{
    try{
        const {
            title,
            company,
            description,
            requirements,
            location,
            jobType,
            email
        } = req.body
    
        //check the required inputs
        if(
            !title?.trim() || 
            !company?.trim() || 
            !description?.trim() || 
            !location?.trim() || 
            !jobType?.trim() || 
            !email?.trim()
        ){
            return res.status(400).json({
                message: "Please provide all required fields"
            })
        }
    
        //Validate the field types
        const requiredFields = [
            title,
            company,
            description,
            location,
            jobType,
            email
        ]
    
        if (!requiredFields.every(field => typeof field === "string")){
            return resizeBy.status(400).json({
                message: "All required fields must be text"
            })
        }
    
        if (
            requirements !== undefined &&
            requirements !== null &&
            typeof requirements !== "string"
        ){
            return resizeBy.status(400).json({
                message: "Requirements must be text or null"
            })
        }
    
    
        //Email input validation
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                message: "Please provide a valid email address"
            });
        }
    
        //Save the job offer in the database
        const newJob = await prisma.job.create({
            data:{
                title: title.trim(),
                company: company.trim(),
                description: description.trim(),
                requirements: requirements.trim() || null,
                location: location.trim(),
                jobType: jobType.trim(),
                email: email.trim(),
                userId: req.user.userId
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        title: true,
                        profileImage: true,
                    }
                }
            }
        })
    
    
        //Output created job
        res.status(201).json({
            message: "Job offer created successfully",
            job: newJob
        })
    
    
    
    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not create the job offer"
        })
    }
})

//------------------------------------------------------


//Getting all of the job offers
router.get("/", async (req,res)=>{
    try{
        const jobs = await prisma.job.findMany({

            //order offers by date
            orderBy: {
                createdAt: "desc"
            },

            //include employer information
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

        //outputing jobs and the num of them
        res.json({
            message: "Jobs retrieved successfully",
            totalJobs: jobs.lenght,
            jobs
        })

    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not retrieve job offers"
        })
    }
})
//------------------------------------------------------


// get a single job offer
router.get("/:id", async (req,res)=>{
    try{
        const jobId = Number(req.params.id)

        //check job id
        if(!Number.isFinite(jobId) || jobId <= 0){
            return res.status(400).json({
                message: "Invalid job ID"
            })
        }

        //finding the job
        const job = await prisma.job.findUnique({
            where: { id: jobId },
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

        // checking if the job exists or not
        if(!job){
            return res.status(404).json({
                message: "Job offer not found"
            })
        }

        res.json({
            message: "Job retrieved successfully", job
        })

    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not retrieve the job offer"
        })
    }
})



export default router