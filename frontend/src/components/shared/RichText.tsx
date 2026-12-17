import { Fragment } from 'react'
import { cn } from '@/lib/utils'

interface RichTextProps {
  content: string
  className?: string
}

type Block =
  | { type: 'heading'; level: 3 | 4; text: string }
  | { type: 'paragraph'; lines: string[] }
  | { type: 'list'; items: string[] }

/**
 * Interprète un texte brut simple : paragraphes séparés par des lignes vides,
 * listes à puces (`- `, `* ` ou `• `) et titres `##` / `###`.
 * Aucun HTML n'est interprété : tout est rendu comme texte React échappé.
 */
function parseContent(content: string): Block[] {
  const blocks: Block[] = []
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  let paragraph: string[] = []
  let list: string[] = []

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: 'paragraph', lines: paragraph })
      paragraph = []
    }
  }

  const flushList = () => {
    if (list.length > 0) {
      blocks.push({ type: 'list', items: list })
      list = []
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()

    if (line === '') {
      flushParagraph()
      flushList()
      continue
    }

    const listMatch = /^[-*•]\s+(.+)$/.exec(line)

    if (listMatch) {
      flushParagraph()
      list.push(listMatch[1] ?? '')
      continue
    }

    flushList()

    const headingMatch = /^(#{2,3})\s+(.+)$/.exec(line)

    if (headingMatch) {
      flushParagraph()
      blocks.push({
        type: 'heading',
        level: headingMatch[1] === '##' ? 3 : 4,
        text: headingMatch[2] ?? '',
      })
      continue
    }

    paragraph.push(line)
  }

  flushParagraph()
  flushList()

  return blocks
}

/** Rendu typographique sûr d'un contenu texte (biographie, description de projet). */
export function RichText({ content, className }: RichTextProps) {
  const blocks = parseContent(content)

  return (
    <div className={cn('space-y-4 text-base leading-relaxed text-foreground/85', className)}>
      {blocks.map((block, blockIndex) => {
        if (block.type === 'heading') {
          const HeadingTag = block.level === 3 ? 'h3' : 'h4'

          return (
            <HeadingTag
              key={blockIndex}
              className={cn(
                'pt-2 text-foreground',
                block.level === 3 ? 'text-lg font-semibold' : 'text-base font-semibold',
              )}
            >
              {block.text}
            </HeadingTag>
          )
        }

        if (block.type === 'list') {
          return (
            <ul key={blockIndex} className="list-disc space-y-1.5 pl-5 marker:text-muted-foreground">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="pl-1">
                  {item}
                </li>
              ))}
            </ul>
          )
        }

        return (
          <p key={blockIndex}>
            {block.lines.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 ? <br /> : null}
                {line}
              </Fragment>
            ))}
          </p>
        )
      })}
    </div>
  )
}
