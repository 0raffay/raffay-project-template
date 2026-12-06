import { Injectable } from '@nestjs/common';
import type { __Entity__, __Entity__ListQuery, __Entity__ListResponse } from '@__project__/contracts';
import type { Access } from '../../common/auth/current-access.decorator';
import { NotFoundError } from '../../common/errors/app-error';

// All business logic of the "__slug__" feature lives here (docs/guidelines/backend-structure.md §4).
// Replace the stubs once the entity exists: inject the repository and scope every query with scoped(access).
@Injectable()
export class __Slug__Service {
  async list(_access: Access, query: __Entity__ListQuery): Promise<__Entity__ListResponse> {
    return { data: [], meta: { page: query.page, pageSize: query.pageSize, total: 0, totalPages: 0 } };
  }

  async findOne(_access: Access, _id: string): Promise<__Entity__> {
    throw new NotFoundError();
  }
}
