const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cloudinary = require("cloudinary").v2;
const StatusCode = require("../utils/statusCode");

const { userAuthSchemaValidation } = require("../utils/joiSchemaValidation");

class AuthController {
  async register(req, res) {
    try {
      res.render("register", {
        title: "Register user",
      });
    } catch (err) {
      res.send(err);
    }
  }

  async login(req, res) {
    try {
      res.render("login", {
        title: "login user",
      });
    } catch (err) {
      res.send(err);
    }
  }

  async userDashboard(req, res) {
    try {
      res.render("userDashboard", {
        title: "user dashboard",
      });
    } catch (err) {
      res.send(err);
    }
  }

  async userRegister(req, res) {
    try {
      const { name, email, password, about } = req.body;

      if (!name || !email || !password || !about || !req.file) {
        return res.status(StatusCode.BAD_REQUEST).render("register", {
          title: "Register user",
          error: "All fields are required",
          success: null,
          formData: req.body,
        });
      }

      const existUser = await User.findOne({ email });
      if (existUser) {
        return res.status(StatusCode.BAD_REQUEST).json({
          success: false,
          message: "User already exists",
        });
      }
      const userData = {
        name,
        email,
        password,
        about,
        profile_image: req.file.path,
        public_id: req.file.filename,
      };

      // Validate user data
      const { error, value } = userAuthSchemaValidation.validate(userData);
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

        const savedUser = new User(value);
        await savedUser.save();

        return res.redirect("/login/view");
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

  async userLogin(req, res) {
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

      if (user && user.is_admin === "user") {
        const token = jwt.sign(
          {
            id: user._id,
            name: user.name,
            email: user.email,
            about: user.about,
          },
          process.env.JWT_SECRET_KEY,
          { expiresIn: "1h" },
        );

        if (token) {
          res.cookie("token", token, {
            httpOnly: true,
          });
          return res.redirect("/dashboard/user");
        } else {
          console.log("login failed");
        }
      }
      console.log("login failed");
     return res.redirect("/login/view");
    } catch (err) {
      return res.status(StatusCode.SERVER_ERROR).json({
        success: false,
        message: err.message,
      });
    }
  }

  async logout(req, res) {
    try {
      res.clearCookie("token");

      return res.redirect("/login/view");
    } catch (error) {
      console.log(error);
    }
  }
}

module.exports = new AuthController();
