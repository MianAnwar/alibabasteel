import { TestBed } from '@angular/core/testing';
import { MarkdownPipe } from './markdown.pipe';

describe('MarkdownPipe', () => {
  const render = (md: string): string => {
    const pipe = TestBed.runInInjectionContext(() => new MarkdownPipe());
    return (pipe as unknown as { toHtml(m: string): string }).toHtml(md);
  };

  it('escapes raw HTML tags', () => {
    const html = render('<img src=x onerror=alert(1)>');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img');
  });

  it('escapes script tags in headings and lists', () => {
    expect(render('# <script>alert(1)</script>')).not.toContain('<script');
    expect(render('- <script>alert(1)</script>')).not.toContain('<script');
  });

  it('drops javascript: link URLs', () => {
    const html = render('[x](javascript:alert(1))');
    expect(html).not.toContain('href');
    expect(html).toContain('x');
  });

  it('renders allowed links with rel noopener', () => {
    const html = render('[x](https://example.com)');
    expect(html).toContain('<a href="https://example.com"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('prevents attribute injection through link URLs', () => {
    const html = render('[x](https://a.com" onmouseover="alert(1))');
    expect(html).not.toContain('<a ');
    expect(html).not.toContain('" onmouseover');
    const html2 = render('[x](https://a.com"onmouseover="alert(1))');
    expect(html2).not.toContain('"onmouseover');
  });

  it('sanitizes the fenced code language class', () => {
    const html = render('```js" onclick="x\ncode\n```');
    expect(html).not.toContain('onclick="');
    expect(html).toContain('class="language-jsonclickx"');
  });

  it('still renders normal markdown', () => {
    const html = render('# Title\n\n**bold** and *italic* and `code`\n\n- a\n- b\n\n> quote');
    expect(html).toContain('<h1>Title</h1>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>italic</em>');
    expect(html).toContain('<code>code</code>');
    expect(html).toContain('<li>a</li>');
    expect(html).toContain('<blockquote><p>quote</p></blockquote>');
  });
});
