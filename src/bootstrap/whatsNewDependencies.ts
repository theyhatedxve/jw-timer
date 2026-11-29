import { whatsNewRepository } from '../backend/database/repositories/whatsNewRepository';
import { createWhatsNewService } from '../backend/services/whatsNewService';

export const whatsNewService = createWhatsNewService(whatsNewRepository);
