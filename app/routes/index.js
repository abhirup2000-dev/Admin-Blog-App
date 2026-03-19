const express = require("express");

const router = express.Router();

// const userAuthRoute = require("../routes/userAuthRoute");
const adminAuthRoute = require("../routes/adminAuthRoute");
const blogRoute = require('../routes/blogRoute')

// router.use(userAuthRoute);
router.use("/admin", adminAuthRoute);
router.use("/admin", blogRoute);

module.exports = router;
