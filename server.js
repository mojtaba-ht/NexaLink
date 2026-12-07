import express from "express"

const app = express()
app.listen(4000,()=>{
    console.log("server is runing in port 4000")
})
app.use(express.json())

 let customer_list = []

// app.get("/customers",(req,res)=>{
//     res.json(customer_list)
// })

// app.post("/customers",(req,res)=>{
//     const new_customer = req.body
//     customer_list.push(new_customer)
//     res.status(201).json(new_customer)
// })

// app.get("/customers/:id",(req,res)=>{
//     const id = req.params.id
//     const customer_found = customer_list.find(p=>p.id==id)
//     if(!customer_found){
//         return res.json({message:"Customer not found!"})
//     }
//     res.json(customer_found)
// })