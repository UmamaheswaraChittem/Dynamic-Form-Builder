import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';

/**
 * All fields optional for PATCH semantics.
 * (Implemented as a plain partial to avoid an extra dependency.)
 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
