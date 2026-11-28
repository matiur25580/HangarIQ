import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  // Keep the four-argument Express error-handler signature while documenting
  // that forwarding is intentionally unnecessary because every branch responds.
  void _next;

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Submitted data is invalid' } });
    return;
  }

  if (error && typeof error === 'object' && 'code' in error && error.code === 11000) {
    res.status(409).json({ success: false, error: { code: 'DUPLICATE_RESOURCE', message: 'A record with these unique details already exists' } });
    return;
  }

  console.error('Unhandled request error:', error);
  res.status(500).json({ success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred' } });
};
