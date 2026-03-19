const User = require("../models/user");
const Blog = require("../models/blog");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cloudinary = require("cloudinary").v2;
const StatusCode = require("../utils/statusCode");

const { adminAuthSchemaValidation } = require("../utils/joiSchemaValidation");

class adminAuthController {


  async AdminCheckAuth(req, res, next) {
    try {
      if (req.admin) {
        next();
      } else {
        res.redirect("/admin/login/view");
      }
    } catch (err) {
      console.log(err);
    }
  }


  async login(req, res) {
    try {
      res.render("admin/login", {
        title: "admin login page",
      });
    } catch (err) {
      res.status(500).send(err.message);
    }
  }


  async register(req, res) {
    try {
      res.render("admin/register", {
        title: "Register admin",
      });
    } catch (err) {
      res.send(err);
    }
  }


  async dashboard(req, res) {
    try {
      const blog = await Blog.find();
      res.render("admin/admindashboard", {
        title: "admin dashboard",
        blog: blog,
        admin: req.admin
      });
    } catch (err) {
      res.status(500).send(err.message);
    }
  }

  async edit(req, res) {
    try {
      const id = req.params.id;
      const admin = await User.findById(id);

      res.render("admin/adminedit", {
        title: "update profile",
        admin,
      });
    } catch (err) {
      res.status(500).send(err.message);
    }
  }


  async adminprofile(req, res) {
    try {
      const id = req.admin.id;
      const admin = await User.findById(id);

      res.render("admin/adminprofile", {
        title: "admin profile",
        admin,
      });
    } catch (err) {
      res.status(500).send(err.message);
    }
  }


  async adminRegister(req, res) {
    try {
      console.log(req.body);
      console.log(req.file);
      const { name, email, password, about } = req.body;

      if (!name || !email || !password || !about || !req.file) {
        return res.status(StatusCode.BAD_REQUEST).render("register", {
          title: "Register user",
          error: "All fields are required",
          success: null,
          formData: req.body,
        });
      }

      const existAdmin = await User.findOne({ email });
      if (existAdmin) {
        return res.status(StatusCode.BAD_REQUEST).json({
          success: false,
          message: "Admin already exists",
        });
      }
      const adminData = {
        name,
        email,
        password,
        about,
        profile_image: req.file.path,
        public_id: req.file.filename,
      };

      // Validate user data
      const { error, value } = adminAuthSchemaValidation.validate(adminData);
      if (error) {
        return res.status(StatusCode.BAD_REQUEST).json({
          success: false,
          message: "Validation failed",
          error: error.message,
        });
      } else {
        // Hash password
        const salt = await bcrypt.genSalt(10);
        const HashedPassword = await bcrypt.hash(password, salt);
        value.password = HashedPassword;

        const savedAdmin = new User(value);
        await savedAdmin.save();

        return res.redirect("/admin/login/view");
      }
    } catch (err) {
      console.error("Registration error:", err);
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: "Internal server error",
        error: err.message,
      });
    }
  }


  async updateprofile(req, res) {
    try {
      const id = req.params.id;
      const { name, about, password, confirmpassword } = req.body;

      const admin = await User.findById(id);
      if (!admin) {
        return res.redirect("/admin/profile");
      }

      const adminData = {};

      // Name update
      if (name) {
        adminData.name = name;
      }

      // About update
      if (about) {
        adminData.about = about;
      }

      // Password update
      if (password && password.trim() !== "") {
        if (password !== confirmpassword) {
          return res.send("Passwords do not match");
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        adminData.password = hashedPassword;
      }

      // Image update
      if (req.file) {
        if (admin.public_id) {
          await cloudinary.uploader.destroy(admin.public_id);
        }

        adminData.profile_image = req.file.path;
        adminData.public_id = req.file.filename;
      }

      // Update admin
      await User.findByIdAndUpdate(id, adminData);

      res.redirect("/admin/profile");
    } catch (err) {
      console.error(err);
      res.redirect("/admin/profile");
    }
  }
  

  async adminLogin(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(StatusCode.BAD_REQUEST).json({
          success: false,
          message: "All fields are required",
        });
      }

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(StatusCode.BAD_REQUEST).json({
          success: false,
          message: "User not found",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(StatusCode.BAD_REQUEST).json({
          success: false,
          message: "password not matched",
        });
      }

      if (user && user.is_admin === "admin") {
        const admintoken = jwt.sign(
          {
            id: user._id,
            name: user.name,
            email: user.email,
            about: user.about,
          },
          process.env.JWT_SECRET_KEY,
          { expiresIn: "1h" },
        );

        if (admintoken) {
          res.cookie("admintoken", admintoken, {
            httpOnly: true,
          });
          return res.redirect("/admin/dashboard");
        } else {
          console.log("login failed");
        }
      }
      console.log("login failed");
      return res.redirect("/admin/login/view");
    } catch (err) {
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: err.message,
      });
    }
  }


  logout(req, res) {
    res.clearCookie("admintoken");
    res.redirect("/admin/login/view");
  }
}

module.exports = new adminAuthController();
