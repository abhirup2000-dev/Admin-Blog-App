const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const blogSchema = new Schema(
  {
    userId:{
      type: String,
      default: '1234'
    },
    title:{
      type: String,
      required: true
    },
    author:{
      type: String,
      required: true
    },
    content:{
      type: String,
      required: true
    },
    cover_image:{
      type: String,
      default: 'cover.jpg'
    },
    public_id:{
      type: String,
      default: '1234'
    }
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

const blogModel = mongoose.model("blog", blogSchema);

module.exports = blogModel;
