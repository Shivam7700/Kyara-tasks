
const Template = require('../models/Template');
const { validateTemplate, validateUpdate } = require('../validation/templateValidation');

exports.createTemplate = async (req, res) => {
  try {
    const { error, value } = validateTemplate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details
      });
    }

    const template = await Template.create({
      ...value,
      created_by: req.user.id
    });

    res.status(201).json({
      message: 'Template created successfully',
      data: template
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create template',
      message: error.message
    });
  }
};

exports.getTemplates = async (req, res) => {
  try {
    const filters = {
      template_type: req.query.type,
      is_active: req.query.active !== undefined ? req.query.active === 'true' : undefined,
      camera_model: req.query.camera_model
    };

    const templates = await Template.findAll(filters);
    res.json({
      data: templates,
      count: templates.length
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch templates',
      message: error.message
    });
  }
};

exports.getTemplate = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json({ data: template });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch template',
      message: error.message
    });
  }
};

exports.updateTemplate = async (req, res) => {
  try {
    const { error, value } = validateUpdate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.details
      });
    }

    const template = await Template.update(req.params.id, value);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json({
      message: 'Template updated successfully',
      data: template
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to update template',
      message: error.message
    });
  }
};

exports.deleteTemplate = async (req, res) => {
  try {
    const template = await Template.delete(req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json({ message: 'Template deleted successfully' });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to delete template',
      message: error.message
    });
  }
};