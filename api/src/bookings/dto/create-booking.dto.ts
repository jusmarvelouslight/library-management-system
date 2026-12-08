import { IsDateString, IsUUID } from "class-validator";

export class CreateBookingDto {
  @IsUUID()
  spaceId: string;

  @IsDateString({ strict: true })
  startAt: string;

  @IsDateString({ strict: true })
  endAt: string;
}
