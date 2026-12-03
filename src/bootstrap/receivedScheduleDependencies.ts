import { receivedScheduleRepository } from '../backend/database/repositories/receivedScheduleRepository';
import { receivedScheduleFiles } from '../backend/files/receivedScheduleFiles';
import { createReceivedScheduleService } from '../backend/services/receivedScheduleService';

export const receivedScheduleService = createReceivedScheduleService(receivedScheduleRepository, receivedScheduleFiles);
