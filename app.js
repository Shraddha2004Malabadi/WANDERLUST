if(process.env.NODE_ENV!="production"){
    require('dotenv').config();
}
console.log(process.env.SECRET) ;
const express=require("express");
const app=express();
const mongoose=require("mongoose");
const session = require("express-session");
const path=require("path");
var methodOverride = require('method-override');
const ejsMate=require("ejs-mate");
const MongoStore = require("connect-mongo").default;;
var flash = require('connect-flash');
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User=require("./models/user");     


const listingRouter=require("./routes/listing");
const reviewRouter=require("./routes/review");
const userRouter = require("./routes/user"); 


const dbUrl=process.env.ATLASDB_URL;

main()
    .then((res)=>{
        console.log("Connected to DB");
    }).catch((err)=>{
        console.log(err);
    });

async function main(){
    await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname,"/public")));
app.use(methodOverride('_method'));
app.engine('ejs', ejsMate);

const store = MongoStore.create({
    mongoUrl:dbUrl,
    crypto: {
        secret: process.env.SECRET
    },
    touchAfter: 24 * 3600
});


store.on("error",()=>{
    console.log("ERROR IN MONGO SESSION STORE", err);
})

const sessionOptions={
    store,
    secret: process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge:7 * 24 * 60 * 60 * 1000,
        httpOnly:true
    },
};

// app.get("/",(req,res)=>{
//     res.send("Hi ,I am root");
// });



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());



app.use((req, res, next) => {
    res.locals.currUser = req.user;   
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

// app.get("/demouser",async (req,res)=>{
//     let fakeUser=new User({
//         email:"student@gmail.com",
//         username:"delta_student",
//     })
//     let registeredUser=await User.register(fakeUser,"helloworld");//pbkdf2 hasing algorithm used
//     res.send(registeredUser);
// })

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/", userRouter);


app.use((req, res, next) => {
    next(new ExpressError(404, "Page not found!"));
});

app.use((err,req,res,next)=>{
    let {statusCode=500,message="Something went wrong!"}=err;
  res.status(statusCode).render("listings/error",{message});
})

let port=8080;
app.listen(port,()=>{
    console.log(`Listing on port ${port}`);
})

// app.get("/testListing",async (req,res)=>{
//     let sampleListing=new Listing({
//         title:"My New Villa",
//         description:"Bt the beach",
//         price:1200,
//         location:"Galangute,Goa ",
//         country:"India",  
//     });

//     await sampleListing.save();
//     console.log("sample saved");
//     res.send("Successful testing");
// });

// if (process.env.NODE_ENV !== "production") {
//     require("dotenv").config();
// }

