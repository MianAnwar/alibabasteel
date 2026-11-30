import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Minimal markdown → HTML pipe for blog post content.
 * Handles: headings (#–######), bold, italic, inline code,
 * fenced code blocks, blockquotes, unordered lists, ordered lists,
 * horizontal rules, and paragraphs.
 */
@Pipe({ name: 'markdown', standalone: true })
export class MarkdownPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(value: string): SafeHtml {
    if (!value) return '';
    return this.sanitizer.bypassSecurityTrustHtml(this.toHtml(value));
  }

  private toHtml(md: string): string {
    const lines = md.replace(/\r\n/g, '\n').split('\n');
    const out: string[] = [];
    let inCodeBlock = false;
    let codeLang = '';
    let codeLines: string[] = [];
    let inList: 'ul' | 'ol' | null = null;

    const closeList = () => {
      if (inList) { out.push(inList === 'ul' ? '</ul>' : '</ol>'); inList = null; }
    };

    const inlineFormat = (raw: string): string => {
      // escape everything first so raw HTML never reaches the output
      let s = this.esc(raw.replace(/\u0000/g, ''));
      // links (extracted first so URL characters are not touched by later rules)
      const links: string[] = [];
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m: string, text: string, url: string) => {
        const href = this.safeUrl(url);
        links.push(href ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${text}</a>` : text);
        return `\u0000${links.length - 1}\u0000`;
      });
      // inline code
      s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
      // bold
      s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      // italic
      s = s.replace(/\*(.+?)\*/g, '<em>$1</em>');
      // restore links
      s = s.replace(/\u0000(\d+)\u0000/g, (_m: string, i: string) => links[Number(i)] ?? '');
      return s;
    };

    for (const line of lines) {
      // fenced code block
      if (line.startsWith('```')) {
        if (!inCodeBlock) {
          closeList();
          inCodeBlock = true;
          codeLang = line.slice(3).trim();
          codeLines = [];
        } else {
          inCodeBlock = false;
          const safeLang = codeLang.replace(/[^A-Za-z0-9_+-]/g, '');
          const langClass = safeLang ? ` class="language-${safeLang}"` : '';
          out.push(`<pre><code${langClass}>${codeLines.map(l => this.esc(l)).join('\n')}</code></pre>`);
          codeLang = '';
          codeLines = [];
        }
        continue;
      }
      if (inCodeBlock) { codeLines.push(line); continue; }

      // headings
      const hMatch = line.match(/^(#{1,6})\s+(.*)/);
      if (hMatch) {
        closeList();
        const level = hMatch[1].length;
        out.push(`<h${level}>${inlineFormat(hMatch[2])}</h${level}>`);
        continue;
      }

      // blockquote
      if (line.startsWith('> ')) {
        closeList();
        out.push(`<blockquote><p>${inlineFormat(line.slice(2))}</p></blockquote>`);
        continue;
      }

      // horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
        closeList();
        out.push('<hr>');
        continue;
      }

      // unordered list
      const ulMatch = line.match(/^[-*]\s+(.*)/);
      if (ulMatch) {
        if (inList !== 'ul') { closeList(); inList = 'ul'; out.push('<ul>'); }
        out.push(`<li>${inlineFormat(ulMatch[1])}</li>`);
        continue;
      }

      // ordered list
      const olMatch = line.match(/^\d+\.\s+(.*)/);
      if (olMatch) {
        if (inList !== 'ol') { closeList(); inList = 'ol'; out.push('<ol>'); }
        out.push(`<li>${inlineFormat(olMatch[1])}</li>`);
        continue;
      }

      // blank line
      if (!line.trim()) {
        closeList();
        out.push('');
        continue;
      }

      // paragraph
      closeList();
      out.push(`<p>${inlineFormat(line)}</p>`);
    }

    closeList();
    if (inCodeBlock && codeLines.length) {
      out.push(`<pre><code>${codeLines.map(l => this.esc(l)).join('\n')}</code></pre>`);
    }

    return out.join('\n');
  }

  private esc(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  private safeUrl(url: string): string {
    return /^(https?:\/\/|mailto:|#|\/(?![\/\\]))/i.test(url) ? url : '';
  }
}
