import Application, { APPLICATION_STATUSES } from '../models/Application.js';

const ALLOWED_FIELDS = [
  'company',
  'role',
  'description',
  'status',
  'appliedDate',
  'location',
  'jobType',
  'salary',
  'notes',
  'jobUrl',
];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildStatusSummary = async (userId) => {
  const counts = await Application.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const summary = { total: 0 };
  for (const status of APPLICATION_STATUSES) {
    summary[status] = 0;
  }

  for (const item of counts) {
    if (Object.prototype.hasOwnProperty.call(summary, item._id)) {
      summary[item._id] = item.count;
    }
    summary.total += item.count;
  }

  return summary;
};

const pickApplicationFields = (body) => {
  const payload = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] === undefined) continue;
    if (field === 'appliedDate') {
      payload.appliedDate = body.appliedDate ? new Date(body.appliedDate) : new Date();
    } else if (typeof body[field] === 'string') {
      payload[field] = body[field].trim();
    } else {
      payload[field] = body[field];
    }
  }
  return payload;
};

const findOwnedApplication = async (id, userId, res) => {
  const application = await Application.findById(id);

  if (!application) {
    res.status(404).json({
      success: false,
      message: 'Job application not found.',
    });
    return null;
  }

  if (application.user.toString() !== userId.toString()) {
    res.status(403).json({
      success: false,
      message: 'Not authorized to access this job application.',
    });
    return null;
  }

  return application;
};

export const getApplications = async (req, res, next) => {
  try {
    const { search, status, sort = 'newest' } = req.query;
    const filter = { user: req.user._id };

    if (search && typeof search === 'string' && search.trim()) {
      filter.company = new RegExp(escapeRegex(search.trim()), 'i');
    }

    if (status && status !== 'All' && APPLICATION_STATUSES.includes(status)) {
      filter.status = status;
    }

    const sortOption =
      sort === 'oldest'
        ? { appliedDate: 1, createdAt: 1 }
        : { appliedDate: -1, createdAt: -1 };

    const [applications, summary] = await Promise.all([
      Application.find(filter).sort(sortOption),
      buildStatusSummary(req.user._id),
    ]);

    return res.status(200).json({
      success: true,
      count: applications.length,
      summary,
      applications,
    });
  } catch (error) {
    return next(error);
  }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const application = await findOwnedApplication(req.params.id, req.user._id, res);
    if (!application) return undefined;

    return res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    return next(error);
  }
};

export const createApplication = async (req, res, next) => {
  try {
    const application = await Application.create({
      ...pickApplicationFields(req.body),
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Job application added successfully.',
      application,
    });
  } catch (error) {
    return next(error);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    const application = await findOwnedApplication(req.params.id, req.user._id, res);
    if (!application) return undefined;

    application.set(pickApplicationFields(req.body));
    const updatedApplication = await application.save();

    return res.status(200).json({
      success: true,
      message: 'Job application updated successfully.',
      application: updatedApplication,
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    const application = await findOwnedApplication(req.params.id, req.user._id, res);
    if (!application) return undefined;

    await application.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Job application deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};
