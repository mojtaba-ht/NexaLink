import express from "express"
import prisma from "./lib/prisma.js"
import authRoutes from "./routes/auth.js"
import userRoutes from "./routes/users.js"
import postRoutes from "./routes/posts.js"
import jobRoutes from "./routes/jobs.js"

const app = express()

app.use(express.json())
app.use(express.static("public"))

app.use("/api/users", userRoutes)
app.use("/api/auth", authRoutes)
app.use("/api/posts", postRoutes)
app.use("/api/jobs", jobRoutes)


app.listen(4000,()=>{
    console.log("server is runing in port 4000")
})

//---------------1st API endpoint-----------------
app.get("/",(req,res)=>{
    res.sendFile("index.html", {
        root: "public"
    })
})

//------------Test Database Connection------------
app.get("/",async(req,res)=>{
    try {
        const users = await prisma.user.count()

        res.json({
            message: "Database is connected successfully",
            totatUsers: users
        })

    } catch (error){
        console.error(error)
        res.status(500).json({
            message: "Database connection failed!"
        })
    }
})


