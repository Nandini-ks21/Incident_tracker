const mongoose = require('mongoose');
const { SEVERITIES, STATUSES } = require('../utils/constants');

const userRef = { type: mongoose.Schema.Types.ObjectId, ref: 'User' };

const updateSchema = new mongoose.Schema(
  { message: { type: String, required: true }, author: { ...userRef, required: true } },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    severity: { type: String, enum: SEVERITIES, required: true },
    status: { type: String, enum: STATUSES, default: 'open', index: true },
    reporter: { ...userRef, required: true },
    assignee: { ...userRef, default: null },
    resolvedAt: { type: Date, default: null },
    updates: [updateSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Incident', incidentSchema);
