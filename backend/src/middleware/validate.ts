import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { ValidationError } from '../shared/errors';

export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      throw new ValidationError(result.error.errors);
    }

    if (result.data.body) req.body = result.data.body;
    if (result.data.query) req.query = result.data.query as any;
    if (result.data.params) req.params = result.data.params as any;

    next();
  };
}
