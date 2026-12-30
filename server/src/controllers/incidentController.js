const mongoose = require('mongoose');
const Incident = require('../models/Incident');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { requireText, requireOneOf } = require('../utils/validate');
const { SEVERITIES, STATUSES, TRANSITIONS } = require('../utils/constants');

const PAGE_SIZE = 10;
const PEOPLE = [
  { path: 'reporter', select: 'name' },
  { path: 'assignee', select: 'name' },
  { path: 'updates.author', select: 'name' },
];

async function findIncident(id) {
  const incident = await Incident.findById(id);
  if (!incident) throw new HttpError(404, 'Incident not found');
  return incident;
}

async function readAssignee(value) {
  if (value === null || value === '') return null;
  if (!mongoose.isValidObjectId(value) || !(await User.exists({ _id: value }))) {
    throw new HttpError(400, 'Assignee does not exist');
  }
  return value;
}

// Validates only the fields present unless `partial` is false
async function readFields(body = {}, { partial = false } = {}) {
  const fields = {};
  const wanted = (key) => !partial || body[key] !== undefined;

  if (wanted('title')) fields.title = requireText(body.title, 'Title', { min: 3, max: 120 });
  if (wanted('description')) {
    fields.description = requireText(body.description, 'Description', { min: 5, max: 2000 });
  }
  if (wanted('severity')) fields.severity = requireOneOf(body.severity, SEVERITIES, 'Severity');
  if (body.assignee !== undefined) fields.assignee = await readAssignee(body.assignee);
  return fields;
}

const send = async (res, incident, status = 200) =>
  res.status(status).json(await incident.populate(PEOPLE));

exports.create = async (req, res) => {
  const fields = await readFields(req.body);
  const incident = await Incident.create({ ...fields, reporter: req.userId });
  await send(res, incident, 201);
};

exports.list = async (req, res) => {
  const { status, severity } = req.query;
  const filter = {};
  if (status) filter.status = requireOneOf(status, STATUSES, 'Status');
  if (severity) filter.severity = requireOneOf(severity, SEVERITIES, 'Severity');
  const page = Math.min(Math.max(parseInt(req.query.page, 10) || 1, 1), 10000);

  const [items, total] = await Promise.all([
    Incident.find(filter)
      .select('-updates -description')
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .populate('assignee', 'name'),
    Incident.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(Math.ceil(total / PAGE_SIZE), 1) });
};

exports.stats = async (req, res) => {
  const [active, resolved] = await Promise.all([
    Incident.aggregate([
      { $match: { status: { $ne: 'resolved' } } },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]),
    Incident.aggregate([
      { $match: { status: 'resolved' } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } },
        },
      },
    ]),
  ]);

  const activeBySeverity = Object.fromEntries(SEVERITIES.map((s) => [s, 0]));
  active.forEach(({ _id, count }) => (activeBySeverity[_id] = count));

  res.json({
    activeBySeverity,
    resolvedCount: resolved[0]?.count || 0,
    avgResolutionMinutes: resolved[0] ? Math.round(resolved[0].avgMs / 60000) : null,
  });
};

exports.getOne = async (req, res) => send(res, await findIncident(req.params.id));

exports.update = async (req, res) => {
  const incident = await findIncident(req.params.id);
  incident.set(await readFields(req.body, { partial: true }));
  await incident.save();
  await send(res, incident);
};

exports.changeStatus = async (req, res) => {
  const next = requireOneOf(req.body?.status, STATUSES, 'Status');
  const current = await findIncident(req.params.id);
  if (!TRANSITIONS[current.status].includes(next)) {
    throw new HttpError(409, `Cannot move from ${current.status} to ${next}`);
  }

  // Matching on the old status stops two users changing it at the same moment
  const incident = await Incident.findOneAndUpdate(
    { _id: current._id, status: current.status },
    {
      $set: { status: next, resolvedAt: next === 'resolved' ? new Date() : null },
      $push: { updates: { message: `Status changed to ${next}`, author: req.userId } },
    },
    { returnDocument: 'after' }
  );
  if (!incident) throw new HttpError(409, 'Incident was changed by someone else, reload');
  await send(res, incident);
};

exports.addUpdate = async (req, res) => {
  const message = requireText(req.body?.message, 'Message', { max: 1000 });
  const incident = await findIncident(req.params.id);
  incident.updates.push({ message, author: req.userId });
  await incident.save();
  await send(res, incident, 201);
};

exports.remove = async (req, res) => {
  const incident = await findIncident(req.params.id);
  if (!incident.reporter.equals(req.userId)) {
    throw new HttpError(403, 'Only the reporter can delete this incident');
  }
  await incident.deleteOne();
  res.status(204).end();
};
