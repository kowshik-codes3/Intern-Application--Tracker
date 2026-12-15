const Application = require('../models/Application');

exports.getApplications = async (req, res) => {
  const query = req.query.status && req.query.status !== 'All'
    ? { status: req.query.status }
    : {};

  const apps = await Application.find(query).sort({ createdAt: -1 });
  res.json(apps);
};

exports.createApplication = async (req, res) => {
  const app = await Application.create(req.body);
  res.status(201).json(app);
};

exports.updateApplication = async (req, res) => {
  const app = await Application.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!app) {
    return res.status(404).json({ message: 'Application not found' });
  }

  res.json(app);
};

exports.deleteApplication = async (req, res) => {
  const app = await Application.findByIdAndDelete(req.params.id);

  if (!app) {
    return res.status(404).json({ message: 'Application not found' });
  }

  res.json({ message: 'Deleted', id: req.params.id });
};