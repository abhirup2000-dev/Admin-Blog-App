const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    password: {
      type: String,
      required: true,
    },
    profile_image:{
      type: String,
      default: 'image.jpg'
    },
    about:{
      type: String,
      required: true
    },
    is_admin: {
      type: String,
      enum: ["user", "admin", "manager"],
      default: "user",
    },
    is_verified: {
      type: Boolean,
      default: false,
    },
    public_id:{
      type: String,
      default: 'xyz'
    }
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const userModel = mongoose.model("user", userSchema);

module.exports = userModel;
