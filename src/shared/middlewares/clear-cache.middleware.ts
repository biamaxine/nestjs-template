import { NextFunction, Request, Response } from 'express';

export function ClearCacheMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  res.setHeader(
    'Cache-Control',
    'no-store, no-cache, must-revalidate, proxy-revalidate',
  );
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Surrogate-Control', 'no-store');

  next();
}
