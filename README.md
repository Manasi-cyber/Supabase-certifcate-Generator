# Certificate Generator

A clean, intuitive web application for automating digital certificate generation using templates, predefined fields, and CSV data.

## Features

- **Template Upload**: Upload PNG, JPG, or PDF certificate templates
- **Flexible Field Creation**: 
  - Quick add multiple fields at once (comma or newline separated)
  - Add single fields individually
  - Create custom sentence fields with placeholders
- **CSV Data Binding**: Upload CSV files and automatically map columns to fields
- **Visual Field Placement**: Drag and drop fields on the certificate preview
- **Field Styling**: Customize font family, size, color, alignment, and style (bold/italic)
- **Real-time Preview**: See your certificate design as you work
- **Batch Generation**: Generate multiple certificates from CSV data
- **Export Options**: Download as ZIP (all certificates) or single PDF preview

## Getting Started

1. Open `index.html` in a modern web browser
2. Upload a certificate template (PNG, JPG, or PDF)
3. Add fields using one of the three methods:
   - **Quick Add**: Enter multiple field names separated by commas or newlines
   - **Single Field**: Add one field at a time
   - **Custom Sentence**: Add static text with optional placeholders (e.g., "This certifies that {Name}...")
4. Position fields on the certificate by dragging them
5. Customize field properties (font, size, color, alignment)
6. Upload a CSV file with your data
7. Map CSV columns to fields (auto-mapping available)
8. Generate certificates and download

## Usage Tips

### Field Positioning
- **Drag**: Click and drag fields to reposition
- **Resize**: Use the corner handle to resize fields
- **Nudge**: Select a field and use arrow keys to nudge by 1px (Shift+Arrow for 10px)
- **Zoom**: Use zoom controls to see details or get an overview

### CSV Format
Your CSV should have headers matching your field names (case-insensitive). Example:

```csv
Name,USN,Course,Score
John Doe,12345,Computer Science,95
Jane Smith,12346,Mathematics,98
```

### Custom Sentences
Custom sentence fields support placeholders in the format `{ColumnName}`. For example:
- "This is to certify that {Name} has completed {Course}"
- "Awarded on {Date}"

### Keyboard Shortcuts
- **Arrow Keys**: Nudge selected field (1px)
- **Shift + Arrow Keys**: Nudge selected field (10px)
- **Ctrl/Cmd + Enter**: Submit array field input

## Technical Details

### Dependencies
- [PapaParse](https://www.papaparse.com/) - CSV parsing
- [jsPDF](https://github.com/parallax/jsPDF) - PDF generation
- [JSZip](https://stuk.github.io/jszip/) - ZIP file creation

All dependencies are loaded via CDN in the HTML file.

### Browser Support
Modern browsers with ES6+ support:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## File Structure

```
Certificate generator/
├── index.html      # Main HTML structure
├── styles.css      # Styling and layout
├── app.js          # Application logic
└── README.md       # This file
```

## Design System

- **Primary Background**: #F9FAFB
- **Panel Background**: #FFFFFF
- **Accent Color**: #0078D4
- **Font**: Inter (with fallbacks)

## Limitations

- PDF template upload requires additional library support (currently supports PNG/JPG)
- Large CSV files may take time to process
- Generated certificates are saved in memory until download

## Future Enhancements

- Save/load field configurations
- Template library
- More font options
- Text wrapping for long content
- Grid snapping options
- Undo/redo functionality

