// 글에 올린 이미지: /media/12.webp
import { media } from '../../server/journal.js';
export const onRequestGet = (context) => media(context);
