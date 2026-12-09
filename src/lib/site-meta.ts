import { clientEnv } from '~/lib/client-env';
import { DEFAULT_OG_IMAGE_PATH } from '~/lib/og';

/** 全站默认标题、简介、主域名及标准 OG 图尺寸，供页面 head、RSS 与 OG 生成共享。 */
export const SITE_TITLE = 'wen';
export const SITE_DESCRIPTION = '你的品味不代表你，你的创作才代表你。';
export const SITE_DOMAIN = 'akumanoko.com';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/** 返回去除末尾斜杠的公开站点根地址，避免拼接 URL 出现双斜杠。 */
export function getSiteOrigin(): string {
  return clientEnv.NEXT_PUBLIC_BETTER_AUTH_URL.replace(/\/$/, '');
}

/** 构造首页 / 默认 OG 图片 URL。 */
export function buildHomeOgUrl(origin: string): string {
  return `${origin}${DEFAULT_OG_IMAGE_PATH}`;
}
