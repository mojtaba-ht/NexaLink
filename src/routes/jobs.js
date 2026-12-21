import express from "express"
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
            email,
            salary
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
            return res.status(400).json({
                message: "All required fields must be text"
            })
        }
    
        //requirements input check
        if (
            requirements !== undefined &&
            requirements !== null &&
            typeof requirements !== "string"
        ){
            return res.status(400).json({
                message: "Requirements must be text or null"
            })
        }

        //Salary input check
        if (
            salary !== undefined &&
            salary !== null &&
            typeof salary !== "string"
        ) {
            return res.status(400).json({
                message: "Salary must be text or null"
            });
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
                requirements: requirements?.trim() || null,
                salary: salary?.trim() || null,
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
            totalJobs: jobs.length,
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
//------------------------------------------------------


//Edit the job offer
router.patch("/:id", authenticateToken, async (req,res)=>{
    try{
        const jobId = Number(req.params.id)

        //Check job id
        if (!Number.isInteger(jobId) || jobId <= 0){
            return res.status(400).json({
                message: "Invalid job ID"
            })
        }

        //getting the required inputs
        const {
            title,
            company,
            description,
            requirements,
            location,
            jobType,
            email,
            salary
        } = req.body

        //Check to make sure at least one of the fields is provided
        if (
            title === undefined &&
            company === undefined &&
            description === undefined &&
            requirements === undefined &&
            location === undefined &&
            jobType === undefined &&
            email === undefined &&
            salary === undefined
        ){
            return res.status(400).json({
                message: "At least one update must be provided"
            })
        }

        //Find the job
        const existingJob = await prisma.job.findUnique({
            where: {id: jobId}
        })

        if(!existingJob){
            return res.status(404).json({
                message: "Job offer not found"
            })
        }

        //Checking the ownership
        if (existingJob.userId !== req.user.userId){
            return res.status(403).json({
                message: "You can not edit this job offer"
            })
        }

        //validate the input fields
        if(
            (title !== undefined && (typeof title !== "string" || !title.trim())) ||
            (company !== undefined && (typeof company !== "string" || !company.trim())) ||
            (description !== undefined && (typeof description !== "string" || !description.trim())) ||
            (location !== undefined && (typeof location !== "string" || !location.trim())) ||
            (jobType !== undefined && (typeof jobType !== "string" || !jobType.trim())) ||
            (requirements !== undefined && requirements !== null && typeof requirements !== "string" ) ||
            (email !== undefined && (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) ||
            (salary !== undefined && salary !== null && typeof salary !== "string")
        ){
            return res.status(400).json({
                message: "One or more fields contain invalid inputs"
            })
        }

        //Update the job
        const updatedJob = await prisma.job.update({
            where: { id: jobId},
            data: {
                ...(title !== undefined && {title: title.trim()}),
                ...(company !== undefined && {company: company.trim()}),
                ...(description !== undefined && {description: description.trim()}),
                ...(requirements !== undefined && {
                    requirements: requirements === null? null: requirements.trim()
                }),
                ...(location !== undefined && {location: location.trim()}),
                ...(jobType !== undefined && {jobType: jobType.trim()}),
                ...(email !== undefined && {email: email.trim()}),
                ...(salary !== undefined && {
                    salary: salary === null ? null : salary.trim() || null
                })
                // ... means you can also update one at a time
            }
        })

        res.json({
            message: "Job updated successfully",
            job: updatedJob
        })


    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not edit the job offer"
        })
    }
})
//------------------------------------------------------


//Delete the job offer
router.delete("/:id", authenticateToken, async (req,res)=>{
    try{
        const jobId = Number(req.params.id)

        //Check job id
        if(!Number.isInteger(jobId) || jobId <= 0){
            return res.status(400).json({
                message: "Invalid Job ID"
            })
        }

        //Finding the job
        const existingJob = await prisma.job.findUnique({
            where: {id: jobId}
        })

        if(!existingJob){
            return res.status(404).json({
                message: "Could not find the job"
            })
        }

        //Check the owner ship
        if (existingJob.userId !== req.user.userId){
            return res.status(403).json({
                message: "You are not allowed to delete this job offer"
            })
        }

        //Delete the job offer
        await prisma.job.delete({
            where: {id: jobId}
        })

        res.json({
            message: "Job offer deleted successfully"
        })

    }catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not delete the job offer"
        })
    }
})
//------------------------------------------------------


//Apply for the job offer
router.get("/:id/apply", async (req,res)=>{
    try{
        const jobId = Number(req.params.id)

        //check job id
        if (!Number.isInteger(jobId) || jobId <= 0){
            return res.status(400).json({
                message: "Invalid job ID"
            })
        }

        //Finding the job
        const job = await prisma.job.findUnique({
            where: {id: jobId},
            select: {
                id: true,
                title: true,
                company: true,
                email: true
            }
        })

        if (!job){
            return res.status(404).json({
                message: "Could not find the job"
            })
        }

        //Return application information
        res.json({
            message: "Application retrieved successfully",
            application: {
                jobTitle: job.title,
                company: job.company,
                employerEmail: job.email,
                applicationLink: `mailto:${job.email}?subject=${encodeURIComponent(
                    `Application for ${job.title}`
                )}`
            }
        })

    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Could not retrieve application information"
        })
    }
})



export default router