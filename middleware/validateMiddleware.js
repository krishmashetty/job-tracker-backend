import mongoose from 'mongoose';
import { APPLICATION_STATUSES, JOB_TYPES } from '../models/Application.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const badRequest = (res, message) => res.status(400).json({ success: false, message });

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const validateSignupInput = (req, res, next) => {
  const { name, email, password, confirmPassword } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return badRequest(res, 'Full name is required and must be at least 2 characters.');
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return badRequest(res, 'Please provide a valid email address.');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return badRequest(res, 'Password must be at least 6 characters long.');
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    return badRequest(res, 'Passwords do not match.');
  }

  return next();
};

export const validateLoginInput = (req, res, next) => {
  const { email, password } = req.body || {};

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    return badRequest(res, 'Please provide a valid email address.');
  }

  if (!password || typeof password !== 'string') {
    return badRequest(res, 'Password is required.');
  }

  return next();
};

export const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return badRequest(res, 'Invalid application ID format.');
  }
  return next();
};

export const validateApplicationInput = (req, res, next) => {
  const { company, role, status, appliedDate, jobType, jobUrl } = req.body || {};
  const isCreate = req.method === 'POST';

  if ((isCreate || company !== undefined) && (!company || typeof company !== 'string' || !company.trim())) {
    return badRequest(res, 'Company name is required.');
  }

  if ((isCreate || role !== undefined) && (!role || typeof role !== 'string' || !role.trim())) {
    return badRequest(res, 'Job role is required.');
  }

  if (status !== undefined && !APPLICATION_STATUSES.includes(status)) {
    return badRequest(res, `Invalid status. Allowed values: ${APPLICATION_STATUSES.join(', ')}.`);
  }

  if (jobType !== undefined && !JOB_TYPES.includes(jobType)) {
    return badRequest(res, 'Invalid job type selected.');
  }

  if (appliedDate !== undefined && appliedDate !== '') {
    if (Number.isNaN(new Date(appliedDate).getTime())) {
      return badRequest(res, 'Applied date must be a valid date.');
    }
  }

  if (jobUrl !== undefined && typeof jobUrl === 'string' && jobUrl.trim() !== '') {
    if (!isValidHttpUrl(jobUrl.trim())) {
      return badRequest(res, 'Job posting URL must start with http:// or https://.');
    }
  }

  return next();
};
