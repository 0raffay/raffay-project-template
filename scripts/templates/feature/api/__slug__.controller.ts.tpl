import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ZodSerializerDto } from 'nestjs-zod';
import { __SLUG___ROUTES } from '@__project__/contracts';
import { ApiErrors } from '../../common/errors/api-errors.decorator';
import { CurrentAccess, type Access } from '../../common/auth/current-access.decorator';
import { RequirePermission } from '../../common/auth/require-permission.decorator';
import { __Entity__Dto, __Entity__ListQueryDto, __Entity__ListResponseDto } from './dto/__entity-kebab__.dto';
import { __Slug__Service } from './__slug__.service';

@ApiTags('__slug__')
@ApiBearerAuth()
@Controller(__SLUG___ROUTES.base)
export class __Slug__Controller {
  constructor(private readonly __slugCamel__: __Slug__Service) {}

  @Get()
  @RequirePermission('__slug__:read')
  @ApiOperation({ summary: 'List __slug__' })
  @ApiOkResponse({ type: __Entity__ListResponseDto })
  @ApiErrors(400, 401, 403)
  @ZodSerializerDto(__Entity__ListResponseDto)
  list(@Query() query: __Entity__ListQueryDto, @CurrentAccess() access: Access) {
    return this.__slugCamel__.list(access, query);
  }

  @Get(__SLUG___ROUTES.byId)
  @RequirePermission('__slug__:read')
  @ApiOperation({ summary: 'Get one' })
  @ApiOkResponse({ type: __Entity__Dto })
  @ApiErrors(401, 403, 404)
  @ZodSerializerDto(__Entity__Dto)
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentAccess() access: Access) {
    return this.__slugCamel__.findOne(access, id);
  }
}
