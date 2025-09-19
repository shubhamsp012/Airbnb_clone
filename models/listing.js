const mongoose = require('mongoose');
const review = require('./review');
const schema = mongoose.Schema;

const listingschema = new schema({
    title: {
        type: String,
        required: true,
    },
    description: String,
    image: {
        filename: String,  
        url: {
            type: String,
            default: "https://unsplash.com/photos/brown-and-black-wooden-house-TiVPTYCG_3E",
            set: (v) => v ? v.replace(/^['"]+|['"]+$/g, '') : "https://unsplash.com/photos/brown-and-black-wooden-house-TiVPTYCG_3E"
        },
    },
    price: Number,
    location: String,
    country: String,
    reviews : [
        {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Review"
        }
      
    ]
});

listingschema.post('findOneAndDelete',async(listing)=>{
    if(listing){
        await review.deleteMany({
            _id :{
                $in :listing.reviews
            }
        })
    }
})

const listing = mongoose.model("listing", listingschema);
module.exports = listing;

