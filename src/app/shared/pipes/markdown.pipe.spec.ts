import { SecurityContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { MarkdownPipe } from './markdown.pipe';

describe('MarkdownPipe', () => {
  const render = (md: string): string => {
    const sanitizer = TestBed.inject(DomSanitizer);
    const pipe = TestBed.runInInjectionContext(() => new MarkdownPipe());
    return sanitizer.sanitize(SecurityContext.HTML, pipe.transform(md)) ?? '';
  };

  it('escapes raw HTML in paragraphs', () => {
    const html = render('<img src=x onerror=alert(1)>');
    expect(html).not.toContain('<img');
    expect(html).toContain('&lt;img');
  });

  it('escapes raw HTML in headings, lists and blockquotes', () => {
    const html = render('# <script>x</script>\n- <b>a</b>\n> <i>q</i>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('<b>');
    expect(html).not.toContain('<i>');
  });

  it('does not render javascript: links as anchors', () => {
    const html = render('[x](javascript:alert(1))');
    expect(html).not.toContain('<a');
    expect(html).not.toContain('javascript:');
  });

  it('does not allow attribute injection through link URLs', () => {
    const html = render('[x](https://a.com/" onmouseover="alert(1))');
    expect(html).not.toContain('" onmouseover');
  });

  it('drops an unsafe code fence language', () => {
    const html = render('```js" onclick="x\ncode\n```');
    expect(html).not.toContain('onclick');
    expect(html).toContain('<pre><code>');
  });

  it('still renders normal markdown', () => {
    const html = render('**bold** *it* [site](https://example.com)');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>it</em>');
    expect(html).toContain('href="https://example.com"');
  });
});
