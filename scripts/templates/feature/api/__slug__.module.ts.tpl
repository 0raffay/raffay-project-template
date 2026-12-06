import { Module } from '@nestjs/common';
import { __Slug__Controller } from './__slug__.controller';
import { __Slug__Service } from './__slug__.service';

@Module({
  controllers: [__Slug__Controller],
  providers: [__Slug__Service],
  exports: [__Slug__Service],
})
export class __Slug__Module {}
