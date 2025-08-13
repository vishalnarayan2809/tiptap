# TipTap Pagination Demo

This project demonstrates advanced document pagination with React and TipTap, showing how to implement print-ready documents with multiple pages, page breaks, and dynamic headers/footers.

## Features & Implementation

### Visual Page Boundaries for A4
The project implements visual A4 page boundaries through the custom `PageExtension.js` that creates a structure with:
- Pages represented as persistent DOM nodes
- Properly sized A4 dimensions (595×842px at 72dpi)
- Visual styling to represent page boundaries with proper margins

### Page Breaks
Two types of pagination are supported:
- **Automatic Pagination**: Content automatically flows to the next page when it exceeds the available space. This is handled by the `PageExtension.js` through DOM measurement and node relocation.
- **Manual Page Breaks**: Users can insert explicit page breaks via the `ManualPageBreak.js` extension, which adds a spacer element that pushes subsequent content to the next page.

### Headers & Footers with Dynamic Page Numbers
The implementation includes:
- Customizable header and footer text with dynamic content
- Page number tokens that get replaced with actual page numbers (`{page}`)
- Headers and footers that persist during printing/export via the `exportUtils.js` functions

### Print & Export
The document can be exported in various formats while preserving pagination:
- Print to physical paper with page breaks preserved
- Export to PDF with headers/footers intact
- Export to HTML that maintains the multi-page structure

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

## Note for Future Developers

While this project demonstrates a custom implementation of pagination with TipTap, consider using TipTap Pro for production applications. TipTap Pro provides official support for:
- Built-in pagination
- Page breaks
- Headers and footers with dynamic content

These official features will likely be more stable and better maintained than custom implementations.

For more information, visit [tiptap.dev](https://tiptap.dev/).
