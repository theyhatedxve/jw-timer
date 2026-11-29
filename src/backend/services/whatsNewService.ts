interface Repository {
  read(): unknown;
  write(version: string): void;
}

function validVersion(value: unknown): value is string {
  return typeof value === 'string' && /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(value) && value.length <= 64;
}

export function createWhatsNewService(repository: Repository) {
  return {
    shouldShow(version: string): boolean {
      if (!validVersion(version)) return false;
      try { return repository.read() !== version; } catch { return true; }
    },
    acknowledge(version: string): boolean {
      if (!validVersion(version)) return false;
      try { repository.write(version); return true; } catch { return false; }
    },
  };
}
