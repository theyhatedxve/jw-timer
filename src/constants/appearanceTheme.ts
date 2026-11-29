import { colors as legacyColors } from './theme';

export type AppPalette = Record<keyof typeof legacyColors, string> & {
  readonly selection: string;
  readonly onSelection: string;
  readonly raised: string;
  readonly divider: string;
  readonly focus: string;
  readonly disabledSurface: string;
};

export const appearancePalettes: Record<'light' | 'dark', AppPalette> = {
  light: {
    canvas: '#F5F7F5', surface: '#FFFFFF', raised: '#EDF3F0',
    text: '#183130', secondary: '#536B65',
    brand: '#087A71', onBrand: '#FFFFFF',
    selection: '#E2F4ED', onSelection: '#146C61',
    border: '#768A83', divider: '#E4EBE7', focus: '#087A71',
    danger: '#B42318', warning: '#805600', warningBackground: '#FFF2D6',
    disabled: '#586C67', disabledSurface: '#E4EBE7',
  },
  dark: {
    canvas: '#0B1719', surface: '#142426', raised: '#1B2E30',
    text: '#EFF9F5', secondary: '#B1C4BE',
    brand: '#77E9C5', onBrand: '#092522',
    selection: '#163D36', onSelection: '#9AF2D8',
    border: '#657F79', divider: '#2C423E', focus: '#77E9C5',
    danger: '#FF8D86', warning: '#FFD166', warningBackground: '#433218',
    disabled: '#9AADA8', disabledSurface: '#243437',
  },
};
