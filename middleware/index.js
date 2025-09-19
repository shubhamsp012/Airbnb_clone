let express = require('express')
let app = express()
let ExpressError = require('./ExpressError');
let port = 3000 
app.listen(port,()=>{
    console.log(`server is running on port ${port}`)
})
app.get('/',(req,res)=>{
    res.send('Hello! i am root')
})
app.get('/random',(req,res)=>{
    res.send('hello i am random')
})

let chcktoken =('/api',(req,res,next)=>{
    let { name } = req.query;
    if (name === "admin"){
        next()
    }
    throw new ExpressError(401,"invalid token")
})
app.get('/api', chcktoken ,(req,res)=>{
    res.send("data")
})
app.use((err , req ,res, next)=>{
    let {status , message} = err ;
    res.status(status).send(message);
})
