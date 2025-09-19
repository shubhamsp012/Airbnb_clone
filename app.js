const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Listing = require('./models/listing.js'); // Use PascalCase for models
const app = express();
const port = 8000;
const mongo_url = "mongodb://127.0.0.1:27017/Airbnb";
const methodoverride = require('method-override');
const ejsmate = require('ejs-mate');
const wrapAsync = require('./utils/wrapAsync.js')
const ExpressError = require('./utils/ExpressError.js')
const { listingSchema ,reviewSchema } = require('./schema.js')
const Review = require('./models/review.js');
const review = require('./models/review.js');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(methodoverride('_method'));
app.engine('ejs',ejsmate)
app.use(express.static(path.join(__dirname,'/public')));
// Database Connection
async function main() {
    try {
        await mongoose.connect(mongo_url);
        console.log("Connected to DB");
    } catch (error) {
        console.error("DB Connection Error:", error);
    }
}
main();
const validatelisting = (req,res) =>{
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(",");
        return next(new ExpressError(400,errMsg))
    }else{
        next();
    }
}
const validatereview = (req,res , next) =>{
    let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(",");
        return next (new ExpressError(400,errMsg))
    }
        next();
    }
// Routes
app.get("/", (req, res) => {
    res.send("Hi, I am root");
});

app.get("/listing",wrapAsync( async (req, res) => {
    let alllistings = await Listing.find({});
    res.render("listing/index", { alllistings });
}));

app.get("/listing/new", (req, res) => {
    res.render("listing/new");
});

app.get("/listings/:id", wrapAsync( async (req, res) => {
    let { id } = req.params;
    let llisting = await Listing.findById(id).populate("reviews");
    res.render("listing/show", { llisting });
}));

app.post("/listing",validatelisting,wrapAsync (async (req, res , next) => {
    if(!req.body.listing){
        throw new ExpressError("Invalid Listing Data",400);
    }
    let newListing = new Listing(req.body.listing);
    if(!newListing.title){
        throw new ExpressError("Title is missing");
    }
    await newListing.save();
    res.redirect("/listing");
}));

app.get("/listing/:id/edit", wrapAsync( async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    res.render("listing/edit", { listing });
}));

app.put("/listings/:id", wrapAsync( async (req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});
   res.redirect("/listing")
}));

// Start Server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

app.delete("/listing/:id", wrapAsync( async(req,res)=>{
    let { id }  =  req.params;
    let alldelete = await Listing.findByIdAndDelete(id);
    console.log(alldelete);
    res.redirect("/listing");
}))

app.post("/listing/:id/reviews",validatereview,wrapAsync( async (req, res) => {
        try{
        let listing = await Listing.findById(req.params.id);
        let newReview = new Review(req.body.review);
        listing.reviews.push(newReview);
        await newReview.save();
        await listing.save();
        console.log("New review saved successfully");
        res.redirect(`/listings/${listing._id}`);
        }catch(err){
            console.log(err)
        }
}));

app.delete("/listings/:id/reviews/:reviewid",wrapAsync( async (req,res)=>{    
    let {id , reviewid} = req.params;
     await Listing.findByIdAndUpdate(id,{$pull : {reviews : reviewid}});
    await Review.findByIdAndDelete(reviewid)
    console.log("review deleted successsfully")
     res.redirect(`/listings/${id}`);
}))

app.all("*",(req,res,next)=>{
    next(new ExpressError("page not found", 404))
})

app.use((err , req,res ,next)=>{
    let {message = "Somethings went wrong! " , status=500} = err;
    res.render("listing/error.ejs" , {message})
    //res.status(status).send(message);
})