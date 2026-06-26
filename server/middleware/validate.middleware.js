import { validationResult } from 'express-validator';
import { AppError } from './error.middleware.js';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  return next(new AppError(errors.array().map((error) => error.msg).join(', '), 400));
};
