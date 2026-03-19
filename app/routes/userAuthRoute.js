const express = require('express')
const router = express.Router()
const loginLimit = require('../utils/limiter')
const AuthCheck = require('../middleware/AuthMiddleware')
const upload = require('../utils/cloudinaryStorage')
const userAuthController = require('../controller/userAuthController')


//view
router.get('/register/view', userAuthController.register)
router.get('/login/view', userAuthController.login)

//create user && login with email & password
router.post('/create/register',upload.single('profile_image'),userAuthController.userRegister)
router.post('/login-user', userAuthController.userLogin)


//protected routes only accessable after logged in
router.use(AuthCheck)

router.get('/dashboard/user',userAuthController.userDashboard)
router.get('/logout',userAuthController.logout)


module.exports = router