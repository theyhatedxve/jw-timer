import { tutorialRepository } from '../backend/database/repositories/tutorialRepository';
import { createOnboardingService } from '../backend/services/onboardingService';

// Both introductions use the same validated local completion-flag contract.
export const tutorialService = createOnboardingService(tutorialRepository);
