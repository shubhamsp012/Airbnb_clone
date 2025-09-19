const mongoose = require('mongoose');
const initdata = require('./data.js');
const listing = require('../models/listing.js');



const mongo_url = "mongodb://127.0.0.1:27017/Airbnb";
async function main(){
    await mongoose.connect(mongo_url);
}



main().then(()=>{
    console.log("connect to db");
})
.catch((err)=>{
    console.log(err);
})

const initdb = async () => {
    try {
        await listing.deleteMany({});
        await listing.insertMany(initdata.data);
        console.log("Data was initialized");
    } catch (err) {
        console.error("Error initializing database:", err);
    }
};

 initdb();