const Blog = require("../models/blog");
const User = require("../models/user");
const cloudinary = require("cloudinary").v2;

const { blogSchemaValidation } = require("../utils/joiSchemaValidation");

class blogController {
  async blog(req, res) {
    try {
      const id = req.admin.id;
      const admin = await User.findById(id);

      res.render("admin/blog/view", {
        title: "Blog post",
        author: admin,
      });
    } catch (err) {
      console.log(err);
    }
  }

  async createblog(req, res) {
    try {
      console.log(req.body);
      const { userId, title, author, content, cover_image, public_id } =
        req.body;

      const blogData = {
        userId,
        title,
        author,
        content,
        cover_image,
        public_id,
      };

      //file upload
      if (req.file) {
        blogData.cover_image = req.file.path;
        blogData.public_id = req.file.filename;
      }

      const { error, value } = blogSchemaValidation.validate(blogData);

      if (error) {
        console.log(error.message);
        res.redirect("/admin/post/blogs");
      }
      const blog = new Blog(value);
      const saveBlog = await blog.save();

      if (saveBlog) {
        res.redirect("/admin/dashboard");
      }

      return res.redirect("/admin/dashboard");
    } catch (err) {
      console.log(err);
    }
  }

  async edit(req, res) {
    const blog = await Blog.findById(req.params.id);

    res.render("admin/blog/edit", {
      title: "Edit blogs",
      author: req.admin,
      blog,
    });
  }

  async updateBlog(req, res) {
    try {
      const id = req.params.id;

      const blog = await Blog.findById(id);
      if (!blog) {
        return res.redirect("/admin/dashboard");
      }

      const { title, content } = req.body;

      const updateData = {};

      //Cover image update
      if (req.file) {
        if (blog.public_id) {
          await cloudinary.uploader.destroy(blog.public_id);
        }

        updateData.cover_image = req.file.path;
        updateData.public_id = req.file.filename;
      }

      //ext update
      if (title) updateData.title = title;
      if (content) updateData.content = content;

      //Validation
      const { error, value } = blogSchemaValidation.validate(updateData);

      if (error) {
        console.log(error.message);
        return res.redirect(`/admin/edit/blog/${id}`);
      }

      //Update with new data
      await Blog.findByIdAndUpdate(id, value, { returnDocument: 'after' });

      return res.redirect("/admin/dashboard");
    } catch (err) {
      console.log(err);
      return res.redirect("/admin/dashboard");
    }
  }

  async getFullBlog(req,res){
    try{
      const id = req.params.id
      const fullblog = await Blog.findById(id)
      const author = req.admin

      res.render('admin/blog/read',{
        title: 'Read full blog',
        blog: fullblog,
        author, 
      })
    }catch(err){}
  }

  async deleteBlog(req,res){
    try{
      const id = req.params.id
      if(!id){
        res.redirect('/admin/dashboard')
      }

      await Blog.findByIdAndDelete(id)

      return res.redirect('/admin/dashboard')
    }catch(err){
      console.log(err.message)
    }
  }
}

module.exports = new blogController();
