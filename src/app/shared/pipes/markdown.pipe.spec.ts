import { TestBed } from '@angular/core/testing';
import { MarkdownPipe } from './markdown.pipe';

describe('MarkdownPipe', () => {
  let pipe: MarkdownPipe;

  const render = (md: string): HTMLElement => {
    const el = document.createElement('div');
    el.innerHTML = pipe.transform(md) as string;
    return el;
  };

  beforeEach(() => {
    pipe = TestBed.runInInjectionContext(() => new MarkdownPipe());
  });

  it('escapes raw HTML', () => {
    const el = render('<img src=x onerror=alert(1)>');
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('[onerror]')).toBeNull();
  });

  it('does not render javascript: links', () => {
    const el = render('[x](javascript:alert(1))');
    expect(el.querySelector('a')).toBeNull();
  });

  it('prevents attribute breakout in link URLs', () => {
    const el = render('[x](https://a.com" onmouseover="alert(1))');
    expect(el.querySelector('[onmouseover]')).toBeNull();
  });

  it('prevents attribute injection via fence language', () => {
    const el = render('```js" onclick="x\ncode\n```');
    expect(el.querySelector('[onclick]')).toBeNull();
  });

  it('still renders normal markdown', () => {
    const el = render('# Title\n\n**bold**\n\n- item\n\n[ok](https://example.com)');
    expect(el.querySelector('h1')).not.toBeNull();
    expect(el.querySelector('strong')).not.toBeNull();
    expect(el.querySelector('li')).not.toBeNull();
    expect(el.querySelector('a')?.getAttribute('href')).toBe('https://example.com');
  });
});
