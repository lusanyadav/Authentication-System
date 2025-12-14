import mongoose from "mongoose";


export const connectDB = async() => {
    try {

        await mongoose.connect(process.env.MONGO_URL); 
        console.log("Connection with MongoDB is successful");

    }
    catch (error) {

        console.log(error);
    }
}



