// Superfícies foscas e cartões em camadas: foco e clareza no atendimento técnico.
// O azul primário compõe superfícies; ciano e tons claros garantem contraste no texto.
export const colors = {
 primary: '#0F3460',
 primaryDark: '#101B30',
 primarySoft: '#173449',
 canvas: '#1A1A2E',
 surface: '#242438',
 text: '#F4F7FF',
 subtle: '#B4BED2',
 border: '#41475F',
 accent: '#00D4FF',
 onAccent: '#071C2C',
 success: '#6AE5C0',
 successSoft: '#183A35',
 warning: '#FFD084',
 warningSoft: '#3C3025',
 danger: '#FFACB5',
 dangerSoft: '#402634',
 blue: '#91CCFF',
 blueSoft: '#192E47',
 white: '#FFFFFF',
 shadow: '#070B16',
};
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 12, md: 18, lg: 24, pill: 100 };
export const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
