import { useEffect } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import './rich-text.css'

type EditorLabels = { bold: string; italic: string; bulletList: string; orderedList: string; quote: string }

const defaultLabels: EditorLabels = { bold: 'Gras', italic: 'Italique', bulletList: 'Liste à puces', orderedList: 'Liste numérotée', quote: 'Citation' }

export function RichTextEditor({ value, onChange, label = 'Contenu', labels = defaultLabels }: { value: string; onChange: (value: string) => void; label?: string; labels?: EditorLabels }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML()),
  })

  useEffect(() => {
    if (editor && editor.getHTML() !== value) editor.commands.setContent(value, { emitUpdate: false })
  }, [editor, value])

  const buttons = [
    { label: labels.bold, pressed: editor?.isActive('bold') ?? false, run: () => editor?.chain().focus().toggleBold().run(), text: 'B' },
    { label: labels.italic, pressed: editor?.isActive('italic') ?? false, run: () => editor?.chain().focus().toggleItalic().run(), text: 'I' },
    { label: labels.bulletList, pressed: editor?.isActive('bulletList') ?? false, run: () => editor?.chain().focus().toggleBulletList().run(), text: '•' },
    { label: labels.orderedList, pressed: editor?.isActive('orderedList') ?? false, run: () => editor?.chain().focus().toggleOrderedList().run(), text: '1.' },
    { label: labels.quote, pressed: editor?.isActive('blockquote') ?? false, run: () => editor?.chain().focus().toggleBlockquote().run(), text: '“' },
  ]

  return <div className="ui-rich-text">
    <div className="ui-rich-text-toolbar" role="toolbar" aria-label={label}>
      {buttons.map((button) => <button key={button.label} type="button" aria-label={button.label} aria-pressed={button.pressed} disabled={!editor} onMouseDown={(event) => event.preventDefault()} onClick={button.run}>{button.text}</button>)}
    </div>
    <EditorContent editor={editor} className="ui-rich-text-content" aria-label={label} />
  </div>
}
