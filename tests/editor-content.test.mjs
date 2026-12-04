import { expect, test } from 'bun:test';
import { Editor } from '@tiptap/react';

import { defaultEditorOptions } from '~/hooks/use-editor';

test('the studio editor preserves existing article JSON when opening and editing it', () => {
  const content = {
    type: 'doc',
    content: [
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: '旧文章' }],
      },
      {
        type: 'paragraph',
        content: [{ type: 'text', marks: [{ type: 'bold' }], text: '正文' }],
      },
      {
        type: 'taskList',
        content: [
          {
            type: 'taskItem',
            attrs: { checked: true },
            content: [{ type: 'paragraph', content: [{ type: 'text', text: '已完成' }] }],
          },
        ],
      },
      {
        type: 'bookmark',
        attrs: { url: 'https://example.com/article', title: '参考资料' },
      },
      {
        type: 'spotify',
        attrs: { url: 'https://open.spotify.com/track/2TpxZ7JUBn3uw46aR7qd6V' },
      },
      {
        type: 'iframe',
        attrs: { code: '<iframe src="https://example.com/embed"></iframe>' },
      },
    ],
  };

  const editor = new Editor({
    ...defaultEditorOptions,
    element: null,
    enableContentCheck: true,
    content,
  });

  try {
    expect(editor.getJSON()).toMatchObject(content);
    const from = editor.state.doc.child(0).nodeSize + 1;
    const to = from + editor.state.doc.child(1).content.size;
    editor.view.dispatch(editor.state.tr.insertText('更新后的正文', from, to));
    const updated = editor.getJSON();
    expect(updated.content[1].content[0].text).toBe('更新后的正文');
    expect(updated.content.slice(2)).toMatchObject(content.content.slice(2));
  } finally {
    editor.destroy();
  }
});
