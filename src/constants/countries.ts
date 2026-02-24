export interface Country {
  name: string;
  code: string;
  flag: string;
  currency: string;
  symbol: string;
}

export const COUNTRIES: Country[] = [
  { name: 'España', code: 'ES', flag: 'https://flagcdn.com/w40/es.png', currency: 'EUR', symbol: '€' },
  { name: 'México', code: 'MX', flag: 'https://flagcdn.com/w40/mx.png', currency: 'MXN', symbol: '$' },
  { name: 'Argentina', code: 'AR', flag: 'https://flagcdn.com/w40/ar.png', currency: 'ARS', symbol: '$' },
  { name: 'Colombia', code: 'CO', flag: 'https://flagcdn.com/w40/co.png', currency: 'COP', symbol: '$' },
  { name: 'Chile', code: 'CL', flag: 'https://flagcdn.com/w40/cl.png', currency: 'CLP', symbol: '$' },
  { name: 'Perú', code: 'PE', flag: 'https://flagcdn.com/w40/pe.png', currency: 'PEN', symbol: 'S/' },
  { name: 'Estados Unidos', code: 'US', flag: 'https://flagcdn.com/w40/us.png', currency: 'USD', symbol: '$' },
  { name: 'Reino Unido', code: 'GB', flag: 'https://flagcdn.com/w40/gb.png', currency: 'GBP', symbol: '£' },
  { name: 'Brasil', code: 'BR', flag: 'https://flagcdn.com/w40/br.png', currency: 'BRL', symbol: 'R$' },
  { name: 'Venezuela', code: 'VE', flag: 'https://flagcdn.com/w40/ve.png', currency: 'VES', symbol: 'Bs.' },
  { name: 'Ecuador', code: 'EC', flag: 'https://flagcdn.com/w40/ec.png', currency: 'USD', symbol: '$' },
  { name: 'Uruguay', code: 'UY', flag: 'https://flagcdn.com/w40/uy.png', currency: 'UYU', symbol: '$U' },
  { name: 'Paraguay', code: 'PY', flag: 'https://flagcdn.com/w40/py.png', currency: 'PYG', symbol: '₲' },
  { name: 'Bolivia', code: 'BO', flag: 'https://flagcdn.com/w40/bo.png', currency: 'BOB', symbol: 'Bs' },
  { name: 'Costa Rica', code: 'CR', flag: 'https://flagcdn.com/w40/cr.png', currency: 'CRC', symbol: '₡' },
  { name: 'Panamá', code: 'PA', flag: 'https://flagcdn.com/w40/pa.png', currency: 'USD', symbol: '$' },
  { name: 'República Dominicana', code: 'DO', flag: 'https://flagcdn.com/w40/do.png', currency: 'DOP', symbol: 'RD$' },
  { name: 'Guatemala', code: 'GT', flag: 'https://flagcdn.com/w40/gt.png', currency: 'GTQ', symbol: 'Q' },
  { name: 'Honduras', code: 'HN', flag: 'https://flagcdn.com/w40/hn.png', currency: 'HNL', symbol: 'L' },
  { name: 'El Salvador', code: 'SV', flag: 'https://flagcdn.com/w40/sv.png', currency: 'USD', symbol: '$' },
  { name: 'Nicaragua', code: 'NI', flag: 'https://flagcdn.com/w40/ni.png', currency: 'NIO', symbol: 'C$' },
];
