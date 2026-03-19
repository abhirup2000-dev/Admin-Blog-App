const express = require("express");
const AdminAuthController = require("../controller/adminAuthController");
const AdminAuthCheck = require("../middleware/adminAuthCheck");
const upload = require('../utils/cloudinaryStorage')
const router = express.Router();

router.get("/login/view", AdminAuthController.login);
router.get('/register/view', AdminAuthController.register)
router.post("/login/create", AdminAuthController.adminLogin);
router.post('/create/register',upload.single('profile_image'),AdminAuthController.adminRegister)

router.use(AdminAuthCheck)

router.get("/dashboard", AdminAuthController.AdminCheckAuth, AdminAuthController.dashboard);
router.get('/logout', AdminAuthController.logout)

//admin profile related routes
router.get('/profile', AdminAuthController.adminprofile)
router.get("/profile/edit/:id", AdminAuthController.edit);
router.post("/profile/update/:id", upload.single('profile_image'), AdminAuthController.updateprofile);

// router.post('/login/create',AdminAuthController.adminLogin)

module.exports = router;
