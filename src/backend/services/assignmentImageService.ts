import type { MeetingType } from '../domain/meetings/meeting.types';
import type { AssignmentPublisher, TaskSchedule } from '../domain/assignments/assignments';
import { createAssignmentImageModel, type AssignmentImageModel } from '../domain/assignments/assignmentImage';

export interface AssignmentImageFile {
  readonly uri: string;
  readonly width: number;
  readonly height: number;
}
export interface AssignmentImagePreview extends AssignmentImageFile {
  readonly model: AssignmentImageModel;
}
export interface AssignmentImageFiles {
  render(model: AssignmentImageModel): Promise<AssignmentImageFile>;
  save(uri: string, filename: string): Promise<'saved' | 'cancelled'>;
  share(uri: string, filename: string): Promise<'opened'>;
  release(uri: string): void;
}

export function createAssignmentImageService(
  load: (meetingType: MeetingType, meetingDate: string) => {
    schedule: TaskSchedule | null; publishers: readonly AssignmentPublisher[]; congregationName: string;
  },
  files: AssignmentImageFiles,
) {
  let busy = false;
  const previews = new Set<AssignmentImagePreview>();
  const pendingRelease = new Set<AssignmentImagePreview>();
  let activePreview: AssignmentImagePreview | null = null;

  function release(preview: AssignmentImagePreview): void {
    if (!previews.has(preview)) return;
    if (activePreview === preview) {
      pendingRelease.add(preview);
      return;
    }
    previews.delete(preview);
    pendingRelease.delete(preview);
    files.release(preview.uri);
  }

  async function exclusive<T>(operation: () => Promise<T>, preview: AssignmentImagePreview | null = null): Promise<T> {
    if (busy) throw new Error('An assignment image operation is already open.');
    busy = true;
    activePreview = preview;
    try { return await operation(); }
    finally {
      busy = false;
      activePreview = null;
      if (preview && pendingRelease.has(preview)) release(preview);
    }
  }

  function filename(preview: AssignmentImagePreview): string {
    if (!previews.has(preview)) throw new Error('Open the preview again before saving or sharing.');
    return `JW-Timer-${preview.model.meetingType}-${preview.model.meetingDate}.png`;
  }

  return {
    prepare(meetingType: MeetingType, meetingDate: string): Promise<AssignmentImagePreview> {
      return exclusive(async () => {
        const snapshot = load(meetingType, meetingDate);
        if (!snapshot.schedule) throw new Error('Save this meeting’s assignments before opening Preview.');
        const model = createAssignmentImageModel(snapshot.schedule, snapshot.publishers, snapshot.congregationName);
        const file = await files.render(model);
        if (!file.uri.startsWith('file://') || !Number.isSafeInteger(file.width) || file.width < 1 ||
          !Number.isSafeInteger(file.height) || file.height < 1) {
          files.release(file.uri);
          throw new Error('The assignment image could not be prepared.');
        }
        const preview = { ...file, model };
        previews.add(preview);
        return preview;
      });
    },
    save(preview: AssignmentImagePreview): Promise<'saved' | 'cancelled'> {
      return exclusive(() => files.save(preview.uri, filename(preview)), preview);
    },
    share(preview: AssignmentImagePreview): Promise<'opened'> {
      return exclusive(() => files.share(preview.uri, filename(preview)), preview);
    },
    release,
  };
}
