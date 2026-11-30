import { Utils, wrap } from "@mikro-orm/core";
import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { map, Observable } from "rxjs";

@Injectable()
export class ToJsonInterceptor implements NestInterceptor {
    intercept(_context: ExecutionContext, next: CallHandler): Observable<any> {
        return next.handle().pipe(map(data => this.toJSON(data)));
    }

    private toJSON(data: unknown): unknown {
        if (typeof data === "object" && data !== null) {
            if (Array.isArray(data)) return data.map(d => this.toJSON(d));
            if (Utils.isEntity(data)) return wrap(data).toJSON();

            const result: Record<string, unknown> = {};

            for (const [key, value] of Object.entries(data)) {
                result[key] = this.toJSON(value);
            }

            return result;
        }

        return data;
    }
}
