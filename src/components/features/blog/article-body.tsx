import { attributesToProps, domToReact, Element } from 'html-react-parser';
import type { DOMNode } from 'html-react-parser';
import { DomUtils, parseDocument } from 'htmlparser2';

import { PaperImage } from '~/components/features/blog/paper-image';
import { SpotifyCard } from '~/components/features/spotify-card';
import { parseSpotifyTrack, spotifySnapshot } from '~/lib/spotify';

function isArticleIllustration(node: Element): boolean {
  const classes = node.attribs.class?.split(/\s+/);
  if (classes?.includes('bookmark-favicon') || classes?.includes('bookmark-image')) return false;
  let ancestor: Element | null = node;
  while (ancestor instanceof Element) {
    if (ancestor.attribs['data-type'] === 'emoji') return false;
    ancestor = ancestor.parent instanceof Element ? ancestor.parent : null;
  }
  return true;
}

export function prepareArticleBody(html: string | null | undefined) {
  const document = parseDocument(html ?? '');
  const headings = DomUtils.findAll(
    (node) => node.name === 'h2' || node.name === 'h3',
    document.children,
  );
  const tocItems = headings.flatMap((heading, index) => {
    const text = DomUtils.textContent(heading).trim();
    if (!text) return [];
    const id = heading.attribs.id || `article-heading-${index}`;
    heading.attribs.id = id;
    heading.attribs.tabindex = '-1';
    return [{ id, text, level: heading.name === 'h2' ? 2 : 3 }];
  });
  return { document, tocItems };
}

/**
 * 解析并渲染数据库存储的文章 HTML：
 * 将正文插图替换为带确定性纸张毛边的 `PaperImage`，并将新旧版本的 Spotify 嵌入节点统一升级为 `SpotifyCard`。
 */
interface ArticleBodyProps {
  article: ReturnType<typeof prepareArticleBody>;
  imageSeed: string;
  hasBanner: boolean;
  onPreviewImage?: (image: HTMLImageElement) => void;
}

function renderArticleNodes({ article, imageSeed, hasBanner, onPreviewImage }: ArticleBodyProps) {
  let imageIndex = 0;
  return (
    <>
      {domToReact(article.document.children as DOMNode[], {
        replace(node) {
          if (!(node instanceof Element)) return;
          if (node.name === 'img' && isArticleIllustration(node)) {
            const index = imageIndex++;
            const imageProps = attributesToProps(node.attribs, 'img');
            const image = (
              <PaperImage
                {...imageProps}
                loading={
                  imageProps.loading === 'eager'
                    ? 'eager'
                    : imageProps.loading === 'lazy' || hasBanner || index > 0
                      ? 'lazy'
                      : undefined
                }
                seed={`${imageSeed}:image:${index}:${node.attribs.src ?? ''}`}
              />
            );
            if (!node.attribs.src) return image;
            for (
              let ancestor = node.parent;
              ancestor instanceof Element;
              ancestor = ancestor.parent
            ) {
              if (['a', 'button', 'picture'].includes(ancestor.name)) return image;
            }
            return (
              <button
                type='button'
                aria-label={node.attribs.alt ? `查看大图：${node.attribs.alt}` : '查看大图'}
                className='article-image-trigger'
                onClick={(event) => {
                  const trigger = event.currentTarget;
                  const previewImage = trigger.querySelector('img');
                  if (!previewImage || !onPreviewImage) return;
                  trigger.focus({ preventScroll: true });
                  onPreviewImage(previewImage);
                }}
              >
                {image}
              </button>
            );
          }
          const type = node.attribs['data-type'];
          let input: string | undefined;
          if (type === 'spotify') input = node.attribs['data-url'];
          else if (type === 'iframe') input = node.attribs['data-code'];
          else if (node.name === 'iframe') input = node.attribs.src;
          const url = input ? parseSpotifyTrack(input) : null;
          if (url) {
            let metadata;
            try {
              metadata = spotifySnapshot(JSON.parse(node.attribs['data-spotify'] ?? 'null'), url);
            } catch {
              /* Old embeds have no snapshot. */
            }
            return <SpotifyCard key={url} url={url} metadata={metadata} />;
          }
        },
      })}
    </>
  );
}

export function ArticleBody(props: ArticleBodyProps) {
  return renderArticleNodes(props);
}
