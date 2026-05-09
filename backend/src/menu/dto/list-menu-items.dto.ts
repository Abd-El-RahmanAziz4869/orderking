import { IsOptional, IsString, MaxLength } from 'class-validator';

export class ListMenuItemsDto {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  category?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  restaurantId?: string;
}
