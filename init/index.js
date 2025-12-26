const mongoose = require("mongoose");
const Listing = require("../models/listing");
const sampleListings = require("./data");

main()
  .then(() => console.log("Connection successful"))
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

async function initDB() {
  await Listing.deleteMany({});

  const listingsWithOwner = sampleListings.map((obj) => ({
    ...obj,
    owner: "694796ce2c9d3b3a212f6031",
  }));

  await Listing.insertMany(listingsWithOwner);
  console.log("Data inserted successfully!");
}

initDB();

