import { Controller, Get } from "@nestjs/common";
import { SpacesService } from "./spaces.service.js";

@Controller("spaces")
export class SpacesController {
  constructor(private readonly service: SpacesService) {}

  @Get()
  findAll() {
    return this.service.findAvailable();
  }
}
