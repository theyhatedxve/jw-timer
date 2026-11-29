import { formatMeetingWeek } from './programFormatting';

export const workbookImportEn = {
  title: 'Import meeting PDF',
  select: 'Select PDF',
  pdfAutomatic: 'Select a local workbook or Watchtower PDF. Complete programs and timers are saved automatically. Existing programs are kept.',
  pdfImporting: 'Importing timers...',
  pdfProfileRequired: 'Set up your local profile and time zone before importing.',
  pdfNone: 'No supported programs found. Use the original workbook filename with its publication year, or a supported Watchtower study PDF.',
  pdfIncompleteStudy: 'The study date or song numbers could not be verified. This week was not imported.',
  pdfSaveFailed: 'The program could not be saved. Try again.',
  openMeetings: 'Open Meetings',
  wolShort: 'Import from WOL',
  importProgram: 'Import program',
  wolScope: 'Midweek imports the complete current workbook issue. Weekend imports this month. Programs stay saved offline; retry checks missing weeks.',
  workbookIssue: 'Current workbook issue',
  localPdfShort: 'Local PDF',
  importingShort: 'Importing...',
  wolImport: {
    midweek: 'Import complete workbook from WOL',
    weekend: 'Import this month from WOL - Weekend',
  },
  wolImported: (monday: string): string => 'Saved for offline use: ' + formatMeetingWeek(monday) + '.',
  wolAlreadySaved: (monday: string): string => 'Already saved: ' + formatMeetingWeek(monday) + '. Your saved program was kept.',
  wolMonthSummary: (month: string, imported: number, saved: number, unavailable: number, cancelled: boolean): string =>
    month + ': ' + imported + ' imported, ' + saved + ' already saved, ' + unavailable + ' unavailable.' +
    (cancelled ? ' Import stopped; completed programs were kept. Retry for remaining weeks.' : ' Programs are saved for offline use.'),
  wolMissingWeeks: (weeks: string): string => 'Unavailable publication weeks: ' + weeks + '. Retry to check missing weeks again.',
  wolFailed: 'Could not import from WOL. Check your connection and try again.',
  wolCached: (date: string) => 'Saved from WOL · ' + new Date(date).toLocaleString(),
  importing: 'Importing workbook...',
  cancelDownload: 'Cancel import',
  downloadFailed: 'Could not download the workbook from JW.org. Try again or select a local PDF.',
  importSummary: (imported: number, skipped: number) =>
    imported + ' imported · ' + skipped + ' already saved',
  incompleteWeek: (date: string, reason: string) => date + ' — ' + reason,
  failedWeeks: (dates: string) => 'Could not save: ' + dates,
  selecting: 'Opening document picker...',
  extract: 'Extract PDF text',
  extracting: 'Extracting text...',
  empty:
    'Select a local meeting workbook or supported English or Waray Watchtower study-edition PDF.',
  selected: 'PDF selected. Extract its text to preview the pages.',
  preview: 'Extracted text preview',
  review:
    'Check the extracted text. Column order may differ from the PDF. Nothing has been saved as a meeting.',
  page: (number: number): string => `Page ${number}`,
  blankPage: 'No extractable text on this page.',
  size: (bytes: number): string =>
    `${(bytes / 1024 / 1024).toFixed(2)} MB`,
  tooLarge: 'Choose a PDF between 5 bytes and 20 MB.',
  invalid: 'This file does not have a valid PDF header.',
  unreadable: 'The PDF could not be opened. Try another local file.',
  rebuild: 'PDF extraction is unavailable. Rebuild and install the app.',
  unsupported: 'PDF text extraction requires Android 15 or later.',
  locked: 'This PDF is protected or inaccessible. Select an unlocked copy.',
  extractionLimit:
    'Choose a PDF up to 20 MB, 32 pages, and 200,000 extracted characters.',
  noText:
    'No readable text was found. Scanned PDFs need OCR, which is not supported yet.',
} as const;
