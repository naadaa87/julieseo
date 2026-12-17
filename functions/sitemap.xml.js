import { sitemap } from '../server/journal.js';
export const onRequestGet = (context) => sitemap(context);
