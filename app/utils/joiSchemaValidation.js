const Joi = require("joi");

const userAuthSchemaValidation = Joi.object({
  name: Joi.string().min(3).max(30).required(),
  email: Joi.string().email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).required(),
  password: Joi.string().min(6).required(),
  profile_image: Joi.string().required(),
  about: Joi.string().min(10).max(100).required(),
  public_id: Joi.string().required()
});

const adminAuthSchemaValidation = Joi.object({
  name: Joi.string().min(3).max(30).required(),
  email: Joi.string().email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).required(),
  password: Joi.string().min(6).required(),
  profile_image: Joi.string().required(),
  about: Joi.string().min(10).max(100).required(),
  public_id: Joi.string().required()
});

const blogSchemaValidation = Joi.object({
  userId: Joi.string(),
  title: Joi.string().min(5).max(30).required(),
  author: Joi.string(),
  content: Joi.string().min(15).max(100).required(),
  cover_image: Joi.string(),
  public_id: Joi.string()
});

module.exports = { userAuthSchemaValidation, adminAuthSchemaValidation, blogSchemaValidation };
