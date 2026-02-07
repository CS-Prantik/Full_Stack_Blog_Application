const express=require('express')
const app=express()
const bodyParser=require('body-parser')
const cors=require('cors')
require('dotenv').config()
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));
require('./DB/db')
app.use("/user",require('./Routes/route'))
app.use("/profile",require('./Routes/profile_route'))
app.use("/library",require('./Routes/library'))
const PORT=process.env.PORT ||4000
app.listen(PORT,()=>{
    console.log(`Server Started at port ${PORT}`)
})