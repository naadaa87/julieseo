// /en/journal/ 목록과 /en/journal/post-slug/ 상세
import { journalRoute } from '../../../server/journal.js';
export const onRequestGet = (context) => journalRoute(context, 'en');
