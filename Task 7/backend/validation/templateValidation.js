
const Joi = require('joi');

const templateSchema = Joi.object({
  name: Joi.string().min(3).max(255).required(),
  description: Joi.string().max(1000).optional(),
  template_type: Joi.string().valid('CSV', 'JSON', 'XML', 'PDF').required(),
  content: Joi.object({
    fields: Joi.array().items(Joi.object({
      name: Joi.string().required(),
      type: Joi.string().valid('string', 'number', 'date', 'boolean').required(),
      required: Joi.boolean().default(false)
    })).min(1).required(),
    format: Joi.object().optional(),
    headers: Joi.object().optional()
  }).required(),
  camera_model: Joi.array().items(Joi.string()).default([]),
  is_active: Joi.boolean().default(true)
});

const updateSchema = templateSchema.keys({
  name: Joi.string().min(3).max(255).optional(),
  template_type: Joi.string().valid('CSV', 'JSON', 'XML', 'PDF').optional()
});

module.exports = {
  validateTemplate: (data) => templateSchema.validate(data, { abortEarly: false }),
  validateUpdate: (data) => updateSchema.validate(data, { abortEarly: false })
};