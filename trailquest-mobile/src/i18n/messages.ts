import { en } from './en';
import { es, type Messages } from './es';

export type Language = 'es' | 'en';

export const messages: Readonly<Record<Language, Messages>> = { es, en };

export type { Messages };
