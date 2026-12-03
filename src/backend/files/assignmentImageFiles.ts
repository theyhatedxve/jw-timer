import { requireOptionalNativeModule } from 'expo';
import type { AssignmentImageModel } from '../domain/assignments/assignmentImage';
import type { AssignmentImageFile, AssignmentImageFiles } from '../services/assignmentImageService';

interface NativeAssignmentImage {
  render(model: AssignmentImageModel): Promise<AssignmentImageFile>;
  save(uri: string, filename: string): Promise<'saved' | 'cancelled'>;
  share(uri: string, filename: string): Promise<'opened'>;
  release(uri: string): void;
  clear(): void;
}

function native(): NativeAssignmentImage {
  const module = requireOptionalNativeModule<NativeAssignmentImage>('AssignmentImage');
  if (!module) throw new Error('Rebuild the Android app to enable assignment image previews.');
  return module;
}

export const assignmentImageFiles: AssignmentImageFiles & { clear(): void } = {
  render: model => native().render(model),
  save: (uri, filename) => native().save(uri, filename),
  share: (uri, filename) => native().share(uri, filename),
  release(uri) {
    requireOptionalNativeModule<NativeAssignmentImage>('AssignmentImage')?.release(uri);
  },
  clear() {
    requireOptionalNativeModule<NativeAssignmentImage>('AssignmentImage')?.clear();
  },
};
