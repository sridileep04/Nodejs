const mongoose =require('mongoose');


mongoose.connect("mongodb+srv://hhexnode:tryhard1`@cluster0.h5xm0hv.mongodb.net/")
    .then(()=>console.log("Database connected"))
    .catch((e)=>console.log(e));

const userSchema=new mongoose.Schema({
    name: String,
    email: String,
    age: Number,
    isActive:Boolean,
    tags:[String],
    createdAt: {type: Date, default: Date.now}
});


const User=mongoose.model('User',userSchema);

async function runQuries(params) {
    try{
        
        //The Below is one way to create User
        /*
        const newUser= await User.create({
            name: 'jen',
            email: 'jen@gmail.com',
            age: 20,
            isActive:false,
            tags:['dev'],
        }); */
        //Or we can create like below also
       const newUser= new User({
            name: 'abc',
            email: 'abc@gmail.com',
            age: 20,
            isActive:true,
            tags:['dev','developer'],
         });
         await newUser.save();
         
        
        //  This below line is used when we are createing the new user
         console.log('Created New User',newUser);
        
        //This is the line which prints all the users
        // const allusers=await User.find({});
        // console.log(allusers);

        //This is the logic to get only the Inactive users
        // const getUserActiveFalse=await User.find({isActive:false});
        // console.log(`InActiveUsers ${getUserActiveFalse}`);

        //printing the only selected fields in the output
        // const selectedfields=await User.find().select("name email -_id");
        // console.log(selectedfields);

        //Display only 5 limited number of users and skip the first user
        // const limitedUsers= await User.find().limit(5).skip(1);
        // console.log(limitedUsers);

        //Display the users in sorted Order in desending order
        // const sortedUsers=await User.find().sort({name:-1});
        // console.log(sortedUsers);

        //Display the users in sorted Order in asending order
        // const sorteUsers= await User.find().sort({name:1});
        // console.log(sorteUsers);

        //Count number oss documents
        // const countDocs= await User.countDocuments({isActive:true});
        // console.log(countDocs);

        //Delete a user that newly created
        // const deletedUser= await User.findByIdAndDelete(newUser._id);
        // console.log("Deleted User -->",deletedUser);

        //Update a user
        const updatedUser = await User.findByIdAndUpdate(newUser._id,{
            $set : {age: 100}, $push: {tags: 'updated'}
        },{
            new: true
        });
        console.log('Updated User -> ',updatedUser);


    } catch(e){
        console.log('Error ->',e);
    }finally{
        await mongoose.connection.close()
    } 
}
runQuries()