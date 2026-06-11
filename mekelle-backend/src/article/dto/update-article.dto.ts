import { PartialType } from '@nestjs/swagger';
import { CreateArticleDto } from './create-article.dto';

/**
 * Shape for PATCH /articles/:id — the WRITE model for partial updates.
 *
 * Why it exists: an update should let the client send *only* the fields they
 * want to change, while the create DTO requires every field. `PartialType`
 * takes `CreateArticleDto` and makes every property optional (and copies its
 * validation + Swagger metadata), so we get all the same rules "for free"
 * without re-declaring a single field. One source of truth: change a rule in
 * CreateArticleDto and it applies here automatically.
 */
export class UpdateArticleDto extends PartialType(CreateArticleDto) {}

/**
 * PartialType clones the create DTO and flips every property to optional
 * 
 */
