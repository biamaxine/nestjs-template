import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

import { isArrayOf } from '../utils/array.utils';
import { isObject } from '../utils/object.utils';
import { toPascalCase } from '../utils/string.utils';

const ERROR_NAME_REGEX = /(?<!^)\p{Lu}/gu;
function toErrorName(str: string): string {
  return str.replace(ERROR_NAME_REGEX, c => ` ${c}`);
}

@Catch()
export class ExceptionsFilter<T> implements ExceptionFilter {
  catch(exception: T, host: ArgumentsHost) {
    const req = host.switchToHttp().getRequest<Request>();
    const res = host.switchToHttp().getResponse<Response>();

    let message: string | string[] = 'Erro desconhecido.';
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let statusName = 'Internal Server Error';
    let error = 'Internal Server Error Exception';
    let extra: Record<string, unknown> = {};

    if (exception instanceof HttpException) {
      const response = exception.getResponse();

      statusCode = exception.getStatus();
      error = toErrorName(
        exception.name === 'HttpException'
          ? toPascalCase(HttpStatus[statusCode] + '_EXCEPTION')
          : exception.name,
      );
      statusName = toErrorName(toPascalCase(HttpStatus[statusCode]));

      if (typeof response === 'string' || isArrayOf(response, 'string')) {
        message = response;
      } else if (isObject(response)) {
        const {
          message: msg,
          statusCode: _,
          statusName: __,
          error: ___,
          ...rest
        } = response as Record<string, unknown>;

        extra = rest;

        if (typeof msg === 'string' || isArrayOf(msg, 'string')) message = msg;
      }
    }

    const isError = exception instanceof Error;
    Logger.error(
      `${req.method} ${req.url} - ${statusCode}`,
      'ExceptionsFilter',
    );
    Logger.error(
      exception instanceof HttpException
        ? message
        : isError
          ? exception.message
          : message,
      isError ? (exception.stack ?? exception) : exception,
      isError ? exception.name : 'Unknown Error',
    );

    return res.status(statusCode).json({
      statusCode,
      statusName,
      error,
      message,
      ...extra,
    });
  }
}
