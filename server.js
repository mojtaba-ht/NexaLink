import express from "express"

const app = express()
app.listen(4000,()=>{
    console.log("server is runing in port 4000")
})
app.use(express.json())

console.log("server is runing successfully")