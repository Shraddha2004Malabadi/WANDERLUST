const express=require("express");
const router=express.Router();
const wrapAsync = require("../utils/wrapAsync");  
const ExpressError = require("../utils/ExpressError");
const Listing = require("../models/listing");
const { isLoggedIn, isOwner,validateListing} = require("../middleware");
const listingController=require("../controller/listing");
const multer  = require('multer');
const {storage}=require("../cloudConfig");
const upload = multer({ storage });


// const validateListing = (req, res, next) => {
//     const { error } = listingSchema.validate(req.body.listing);
//     if (error) {
//         const errMsg = error.details.map(el => el.message).join(",");
//         throw new ExpressError(400, errMsg);
//     }
//     next();
// };

router
    .route("/")
    .get(wrapAsync(listingController.index))
    .post(
         isLoggedIn,
          validateListing, 
          upload.single('listing[image][url]'),
          wrapAsync(listingController.cerateListing)
        );
   
//New Route.

router.get("/new",isLoggedIn,listingController.renderNewForm);

router
    .route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn,
      isOwner,
      upload.single('listing[image][url]'),
      validateListing,
      wrapAsync(listingController.updateListing)
      )
    .delete(isLoggedIn, isOwner,wrapAsync(listingController.destroyListing)
    );

//Edit Route
router.get("/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm)
);

module.exports=router;
