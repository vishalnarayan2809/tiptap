// Export Utilities - Document output functionality for the TipTap editor
// Handles conversion of paginated documents to various formats while preserving layout

/**
 * extractPageHtml - Extracts individual page HTML from a paginated document
 * 
 * Purpose:
 * - Parses document HTML to find page nodes
 * - Returns array of individual page HTML strings
 * - Maintains page structure for export operations
 * 
 * @param {string} html - Complete document HTML
 * @returns {Array<string>} - Array of page HTML strings
 */
export function extractPageHtml(html) {
	if (!html) return []
	const div = document.createElement('div')
	div.innerHTML = html
	return Array.from(div.querySelectorAll('div[data-type="page"]')).map(p => p.outerHTML)
}

/**
 * concatenatePages - Joins pages with delimiter for processing
 * 
 * Used for export operations that need to process pages sequentially
 * while maintaining page boundaries.
 */
export function concatenatePages(html) {
	return extractPageHtml(html).join('\n<!--PAGE_DELIM-->\n')
}

export function exportPlainText(html) {
	const pages = extractPageHtml(html)
	return pages.map((p, i) => {
		const tmp = document.createElement('div')
		tmp.innerHTML = p
		// Remove header/footer wrappers for plain text
		tmp.querySelectorAll('.doc-page-header,.doc-page-footer').forEach(el => el.remove())
		return `--- Page ${i + 1} ---\n` + tmp.textContent.trim()
	}).join('\n\n')
}

// Print functionality that preserves exact layout and pagination
export function printDocument(html) {
	if (!html) {
		alert('No content to print')
		return
	}

	// Extract page HTML
	const pages = extractPageHtml(html)
	if (pages.length === 0) {
		alert('No pages found to print')
		return
	}

	// Create a new window for printing
	const printWindow = window.open('', '_blank', 'width=800,height=600')
	if (!printWindow) {
		alert('Please allow popups to enable printing')
		return
	}

	// Build the complete HTML document for printing
	const printHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Document Print</title>
	<link rel="stylesheet" href="/print.css">
	<style>
		/* Inline critical print styles */
		@media print {
			@page {
				size: A4;
				margin: 0;
			}
			body { margin: 0; padding: 0; background: white; }
			.print-content { width: 100%; }
			.doc-page {
				width: 210mm;
				min-height: 297mm;
				page-break-after: always;
				page-break-inside: avoid;
				margin: 0;
				display: flex;
				flex-direction: column;
				background: white;
			}
			.doc-page:last-child { page-break-after: auto; }
			.doc-page-header, .doc-page-footer {
				flex-shrink: 0;
				font-size: 12px;
				padding: 4px 16px;
				background: #f8f9fa;
			}
			.doc-page-header { 
				height: 50px; 
				border-bottom: 1px solid #e5e7eb;
				display: flex;
				justify-content: space-between;
				align-items: center;
			}
			.doc-page-footer { 
				height: 40px; 
				border-top: 1px solid #e5e7eb;
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-top: auto;
			}
			.doc-page-body {
				flex: 1 1 auto;
				padding: 8px 20px;
				font-size: 12pt;
				line-height: 1.5;
				font-family: 'Times New Roman', serif;
				overflow: visible;
				min-height: calc(297mm - 90px); /* A4 height minus header/footer */
				height: auto;
				width: calc(100% - 40px); /* Account for padding */
				box-sizing: border-box;
			}
		}
		/* Screen styles for preview */
		body { 
			font-family: 'Times New Roman', serif; 
			margin: 20px;
			background: #f5f5f5;
		}
		.print-content {
			max-width: 210mm;
			margin: 0 auto;
			background: white;
			box-shadow: 0 0 10px rgba(0,0,0,0.1);
		}
		.doc-page {
			width: 210mm;
			min-height: 297mm;
			background: white;
			margin-bottom: 20px;
			display: flex;
			flex-direction: column;
			box-shadow: 0 2px 5px rgba(0,0,0,0.1);
			overflow: visible;
		}
		.doc-page-header, .doc-page-footer {
			background: #f8f9fa;
			padding: 4px 16px;
			font-size: 12px;
			border: 1px solid #e5e7eb;
			display: flex;
			justify-content: space-between;
			align-items: center;
		}
		.doc-page-header { height: 50px; }
		.doc-page-footer { height: 40px; margin-top: auto; }
		.doc-page-body {
			flex: 1;
			padding: 8px 20px;
			font-size: 12pt;
			line-height: 1.5;
			width: calc(100% - 40px); /* 20px padding on each side */
			height: calc(297mm - 90px); /* A4 height minus header/footer */
		}
		.print-button {
			position: fixed;
			top: 20px;
			right: 20px;
			background: #2563eb;
			color: white;
			border: none;
			padding: 10px 20px;
			border-radius: 5px;
			cursor: pointer;
			font-weight: bold;
			z-index: 1000;
		}
		.print-button:hover {
			background: #1d4ed8;
		}
		@media print {
			.print-button { display: none; }
		}
	</style>
</head>
<body>
	<button class="print-button" onclick="window.print()">🖨️ Print Document</button>
	<div class="print-content">
		${pages.join('\n')}
	</div>
	<script>
		// Auto-focus for immediate printing
		window.addEventListener('load', function() {
			// Small delay to ensure content is rendered
			setTimeout(function() {
				// Optional: Auto-trigger print dialog
				// window.print();
			}, 500);
		});
	</script>
</body>
</html>`

	try {
		printWindow.document.write(printHTML)
		printWindow.document.close()
		
		// Focus the new window
		printWindow.focus()
		
		// Return the window reference in case caller wants to do something with it
		return printWindow
	} catch (error) {
		console.error('Error creating print window:', error)
		alert('Error preparing document for print: ' + error.message)
		printWindow.close()
		return null
	}
}

// Export as PDF functionality (requires browser support)
export function exportToPDF(html, filename = 'document.pdf') {
	// For modern browsers that support the Print API
	if ('showSaveFilePicker' in window) {
		printDocument(html)
		alert('Please use your browser\'s print dialog and select "Save as PDF" as the destination.')
	} else {
		// Fallback for older browsers
		printDocument(html)
		alert('To save as PDF: Use Ctrl+P (Cmd+P on Mac) and select "Save as PDF" in the print dialog.')
	}
}

// Export as HTML file
export function exportToHTML(html, filename = 'document.html') {
	if (!html) {
		alert('No content to export')
		return
	}

	const pages = extractPageHtml(html)
	const fullHTML = `<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Exported Document</title>
	<style>
		body { 
			font-family: 'Times New Roman', serif; 
			margin: 20px;
			background: #f5f5f5;
		}
		.document-container {
			max-width: 210mm;
			width: 210mm;
			margin: 0 auto;
		}
		.doc-page {
			width: 210mm;
			min-height: 297mm;
			height: auto;
			background: white;
			margin-bottom: 20px;
			display: flex;
			flex-direction: column;
			box-shadow: 0 2px 5px rgba(0,0,0,0.1);
			page-break-after: always;
			margin-left: auto;
			margin-right: auto;
			overflow: visible;
		}
		.doc-page-header, .doc-page-footer {
			background: #f8f9fa;
			padding: 4px 16px;
			font-size: 12px;
			border: 1px solid #e5e7eb;
			display: flex;
			justify-content: space-between;
			align-items: center;
		}
		.doc-page-header { height: 50px; }
		.doc-page-footer { height: 40px; margin-top: auto; }
		.doc-page-body {
			flex: 1 1 auto;
			padding: 8px 20px;
			font-size: 12pt;
			line-height: 1.5;
			width: 100%;
			min-height: calc(297mm - 90px); /* A4 height minus header/footer */
			height: auto;
			box-sizing: border-box;
		}
		@media print {
			body { background: white; margin: 0; }
			.document-container { max-width: none; }
			.doc-page { 
				box-shadow: none; 
				margin: 0;
				width: 210mm;
				min-height: 297mm;
				height: auto;
			}
		}
	</style>
</head>
<body>
	<div class="document-container">
		${pages.join('\n')}
	</div>
</body>
</html>`

	// Create blob and download
	const blob = new Blob([fullHTML], { type: 'text/html' })
	const url = URL.createObjectURL(blob)
	const a = document.createElement('a')
	a.href = url
	a.download = filename
	document.body.appendChild(a)
	a.click()
	document.body.removeChild(a)
	URL.revokeObjectURL(url)
}

export default { 
	extractPageHtml, 
	concatenatePages, 
	exportPlainText, 
	printDocument, 
	exportToPDF, 
	exportToHTML 
}
