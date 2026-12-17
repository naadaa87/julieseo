// /journal/ 목록과 /journal/글주소/ 상세
import { journalRoute } from '../../server/journal.js';
export const onRequestGet = (context) => journalRoute(context, 'ko');
