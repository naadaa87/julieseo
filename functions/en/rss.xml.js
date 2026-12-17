import { rss } from '../../server/journal.js';
export const onRequestGet = (context) => rss(context, 'en');
