const express = require('express')

const router = express.Router()
const upload = require('../utils/cloudinaryStorage')
const blogController = require('../controller/blogController')
const AuthCheck = require('../middleware/adminAuthCheck')


router.use(AuthCheck)
router.get('/post/blogs', blogController.blog)
router.post('/create/blog', upload.single('cover_image'), blogController.createblog)
router.get('/edit/blog/:id', blogController.edit)
router.post('/update/blog/:id',upload.single('cover_image'),blogController.updateBlog)
router.get('/blog/:id', blogController.getFullBlog)
router.get('/delete/blog/:id', blogController.deleteBlog)



module.exports = router