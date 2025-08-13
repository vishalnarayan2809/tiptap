import { Extension } from '@tiptap/core'

// Minimal font size mark helper that works for both v2/v3 style textStyle usage
const FontSizeCompat = Extension.create({
  name: 'fontSizeCompat',

  addGlobalAttributes() {
    return [
      {
        types: ['textStyle'],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: element => element.style.fontSize?.replace(/;/g,'') || null,
            renderHTML: attributes => {
              if (!attributes.fontSize) return {}
              return { style: `font-size: ${attributes.fontSize}` }
            }
          }
        }
      }
    ]
  },

  addCommands() {
    return {
      setFontSize: fontSize => ({ chain }) => {
        if (!fontSize) return chain().setMark('textStyle', { fontSize: null }).run()
        return chain().setMark('textStyle', { fontSize: /px$/.test(fontSize) ? fontSize : fontSize + 'px' }).run()
      },
      unsetFontSize: () => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run()
      }
    }
  }
})

export default FontSizeCompat
