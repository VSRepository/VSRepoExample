import { ExceptionFilter, Catch, ArgumentsHost, HttpException, Logger } from "@nestjs/common";
import type { Request, Response } from "express";
import { STATUS_CODES } from "http";

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(HttpExceptionFilter.name);

    catch(exception: HttpException, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();
        const status = exception.getStatus();

        if (status >= 500) this.logger.error("Internal error caught:", exception);

        const exceptionResponse = exception.getResponse();

        response.status(status).json({
            ...(typeof exceptionResponse === "object"
                ? exceptionResponse
                : {
                      message: exceptionResponse,
                      statusCode: status,
                  }),
            error: STATUS_CODES[status] ?? "Internal Server Error",
            timestamp: new Date().toISOString(),
            path: request.url,
        });
    }
}
