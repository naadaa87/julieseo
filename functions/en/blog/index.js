import { blogRoute } from '../../../server/blog.js';
export const onRequestGet = (context) => blogRoute(context, 'en');
