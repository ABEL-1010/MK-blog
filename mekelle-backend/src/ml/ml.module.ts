import { Module } from '@nestjs/common';
import { MlService } from './ml.service';

/** Import this module in any feature that needs the Python ML service. */
@Module({
  providers: [MlService],
  exports: [MlService],
})
export class MlModule {}
