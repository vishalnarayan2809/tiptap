// FontSizeCompat Extension - Compatibility layer for font size functionality
// Provides font size control that works with current TipTap version and textStyle marks

import { Extension } from '@tiptap/core'

/**
 * FontSizeCompat Extension - Custom font size implementation
 * 
 * Purpose:
 * - Provides font size functionality compatible with current TipTap version
 * - Works seamlessly with textStyle marks for consistent formatting
 * - Handles both pixel values and automatic unit conversion
 * - Supports HTML parsing and rendering with proper CSS generation
 * 
 * Features:
 * - Automatic 'px' unit handling
 * - HTML attribute parsing for document loading
 * - Command interface for programmatic font size changes
 * - Integration with textStyle mark for unified text formatting
 * 
 * This extension was created to replace external font size packages
 * that may have compatibility issues with specific TipTap versions.
 */
const FontSizeCompat = Extension.create({
  name: 'fontSizeCompat',

  /**
   * Global Attributes - Extends textStyle marks with fontSize capability
   * 
   * Adds fontSize attribute to all textStyle marks:
   * - Parses HTML style attributes for document loading
   * - Renders CSS font-size property for proper display
   * - Handles null values for unsetting font sizes
   */
  addGlobalAttributes() {
    return [
      {
        types: ['textStyle'], // Apply to textStyle marks
        attributes: {
          fontSize: {
            default: null, // No font size applied by default
            // Parse font-size from inline CSS styles
            parseHTML: element => element.style.fontSize?.replace(/;/g,'') || null,
            // Render as inline CSS for proper browser display
            renderHTML: attributes => {
              if (!attributes.fontSize) return {}
              return { style: `font-size: ${attributes.fontSize}` }
            }
          }
        }
      }
    ]
  },

  /**
   * Commands - Provides programmatic font size control
   * 
   * setFontSize: Applies font size to selected text
   * unsetFontSize: Removes font size formatting
   */
  addCommands() {
    return {
      // Set font size with automatic unit handling
      setFontSize: fontSize => ({ chain }) => {
        if (!fontSize) return chain().setMark('textStyle', { fontSize: null }).run()
        // Ensure 'px' unit is appended if not present
        return chain().setMark('textStyle', { 
          fontSize: /px$/.test(fontSize) ? fontSize : fontSize + 'px' 
        }).run()
      },
      // Remove font size formatting and clean up empty textStyle marks
      unsetFontSize: () => ({ chain }) => {
        return chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run()
      }
    }
  }
})

export default FontSizeCompat
