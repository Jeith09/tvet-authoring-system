# TVET Learning Resource Authoring System - User Guide

## Table of Contents

1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [Creating a New Project](#creating-a-new-project)
4. [Understanding the Interface](#understanding-the-interface)
5. [Working with Document Structure](#working-with-document-structure)
6. [Using the Editor](#using-the-editor)
7. [AI Writing Assistant](#ai-writing-assistant)
8. [Managing References](#managing-references)
9. [Adding Images](#adding-images)
10. [Exporting Your CBLM](#exporting-your-cblm)
11. [Keyboard Shortcuts](#keyboard-shortcuts)
12. [Tips for BTLEd and BTVTEd Programs](#tips-for-btled-and-btvted-programs)
13. [Troubleshooting](#troubleshooting)

---

## Introduction

The **TVET Learning Resource Authoring System** is a specialized tool for creating TESDA-compliant Competency-Based Learning Materials (CBLM). It supports:

- **BTLEd** (Bachelor of Technology and Livelihood Education) - CMO 78 s. 2017
- **BTVTEd** (Bachelor of Technical-Vocational Teacher Education) - CMO 79 s. 2017
- **TVET Tertiary** programs
- Custom formats

### Key Features

- 📝 Three-panel Scrivener-style interface
- 📖 Pre-built CBLM structure templates
- 🤖 AI-powered writing assistance
- 📚 Reference management (APA 7th edition)
- 📷 Image embedding
- 📄 Export to Microsoft Word (.docx)
- 💾 Offline support - works without internet
- 🔄 Auto-save functionality

---

## Getting Started

### Opening the Application

1. Open `index.html` in a modern web browser (Chrome, Firefox, Edge, or Safari)
2. The welcome screen will appear with options to:
   - Create New Project
   - Open Existing Project
   - Import from JSON

### System Requirements

- Modern web browser (Chrome 80+, Firefox 75+, Edge 80+, Safari 14+)
- JavaScript enabled
- Recommended: 1280x720 minimum screen resolution

---

## Creating a New Project

1. Click **"Create New Project"** on the welcome screen or header
2. Fill in the project details:

### Required Fields

| Field | Description | Example |
|-------|-------------|---------|
| Project Title | The main title of your CBLM | "Food and Beverage Services NC II" |
| Program Type | BTLEd, BTVTEd, TVET-Tertiary, or Custom | "BTVTEd" |
| Specialization | Your area of specialization | "Home Economics" |
| TESDA Qualification | The qualification name | "Food and Beverage Services NC II" |
| NC Level | National Certificate level | "NC II" |

### Optional Fields

| Field | Description |
|-------|-------------|
| Total Hours | Nominal duration in hours |
| Total Units | Number of units/credits |
| Author Name | Your name |
| Institution | Your school/institution |

### BTVTEd-Specific Options

When "BTVTEd" is selected:
- **TM Integration**: Check if including Teaching Methodology I/II integration
- **NTTC Level**: Select if working toward NTTC certification

3. Click **"Create Project"**

---

## Understanding the Interface

The interface has three main panels:

```
┌─────────────────────────────────────────────────────────────────┐
│                        Header Bar                                │
│  [Logo] TVET Authoring System    [Undo][Redo][Save][Export]     │
├──────────────┬────────────────────────────┬─────────────────────┤
│              │                            │                     │
│   Document   │                            │    Properties       │
│    Tree      │        Editor              │      Panel          │
│   (280px)    │       (flexible)           │     (320px)         │
│              │                            │                     │
│  - Units     │   [Toolbar]                │  - Properties       │
│  - Sections  │   ┌─────────────────┐      │  - AI Assistant     │
│  - Sheets    │   │                 │      │  - References       │
│              │   │  Content Area   │      │                     │
│              │   │                 │      │                     │
│              │   └─────────────────┘      │                     │
├──────────────┴────────────────────────────┴─────────────────────┤
│                        Status Bar                                │
└─────────────────────────────────────────────────────────────────┘
```

### Left Panel: Document Tree

- Shows the hierarchical structure of your CBLM
- Click on any section to edit it
- Drag and drop to reorder sections
- Use the **[+]** button to add new units
- Use **[▼▼]** to expand all, **[▲▲]** to collapse all

### Center Panel: Editor

- Rich text editor for content
- Toolbar with formatting options
- Page-like view with proper margins

### Right Panel: Properties

Three tabs:
1. **Properties** - Section title, type, status, learning objectives
2. **AI Assistant** - Generate content with AI prompts
3. **References** - Manage bibliographic references

---

## Working with Document Structure

### Pre-built Structures

Each program type comes with a pre-built CBLM structure:

#### BTLEd Structure
- Preliminary Pages (Front Page, TOC, Trainee's Guide, etc.)
- Units of Competency
- Teaching Excellence Application
- References

#### BTVTEd Structure
- Preliminary Pages (including TESDA Competency Standards)
- Units of Competency
- Teaching Methodology Integration (if selected)
- Lifelong Skills Application
- TVL Curriculum Alignment
- References

### Adding Units

1. Click the **[+]** button in the sidebar header
2. A new unit is created with default sections:
   - Information Sheet
   - Self-Check
   - Answer Key
   - Task Sheet
   - Operation Sheet (BTVTEd/TVET only)
   - Job Sheet (BTVTEd/TVET only)
   - Performance Criteria Checklist

### Section Types

| Type | Icon | Purpose |
|------|------|---------|
| Information Sheet | 📄 | Theory and knowledge content |
| Self-Check | ✓ | Review questions for learners |
| Answer Key | ✓ | Answers to self-check questions |
| Task Sheet | 📋 | Hands-on activities |
| Operation Sheet | 🔧 | Step-by-step procedures |
| Job Sheet | 💼 | Complete work tasks |
| Performance Criteria | 🏆 | Assessment checklists |

### Managing Sections

- **Rename**: Double-click the section name
- **Delete**: Select section, press Delete key or use context menu
- **Reorder**: Drag and drop within the tree
- **Duplicate**: Right-click and select "Duplicate"

### Section Status

Track your progress with status badges:
- 🔘 **Draft** - Initial content
- 🟡 **In Progress** - Being worked on
- 🟠 **Review** - Ready for review
- 🟢 **Complete** - Finished

---

## Using the Editor

### Toolbar Functions

| Button | Function | Shortcut |
|--------|----------|----------|
| **B** | Bold | Ctrl+B |
| *I* | Italic | Ctrl+I |
| <u>U</u> | Underline | Ctrl+U |
| • | Bullet List | - |
| 1. | Numbered List | - |
| ⊞ | Insert Table | - |
| 🖼 | Insert Image | - |
| 📚 | Insert Reference | - |

### Block Types

Use the dropdown to change paragraph style:
- Paragraph
- Heading 1 (Unit titles)
- Heading 2 (Section titles)
- Heading 3 (Sub-sections)
- Heading 4 (Minor headings)

### Inserting Tables

1. Click the table icon
2. Enter number of rows and columns
3. Table appears with header row highlighted
4. Click cells to edit content

### Content Templates

When you first open a section, default template content appears based on the section type. This includes:
- Standard headings
- Placeholder text
- Formatting guidelines

---

## AI Writing Assistant

The AI Assistant helps generate content by creating prompts for external AI tools.

### Available Prompt Templates

1. **Expand Content** - Add more details to existing content
2. **Simplify Language** - Make content easier to understand
3. **Generate Objectives** - Create SMART learning objectives
4. **Create Assessment Items** - Generate quiz questions
5. **Write Procedure Steps** - Create step-by-step instructions
6. **Write Information Sheet** - Full information sheet content
7. **Create Self-Check** - Generate self-check questions
8. **Create Task Sheet** - Complete task sheet with procedure
9. **Create Performance Checklist** - Assessment checklist

### How to Use

1. Go to the **AI Assistant** tab in the Properties panel
2. Select a prompt template from the dropdown
3. (Optional) Add custom instructions
4. Click **"Generate with AI"**
5. Click **"Copy to Clipboard"**
6. Paste the prompt into ChatGPT, Claude, or your preferred AI tool
7. Copy the AI's response back into the editor

### Tips for Better AI Results

- Include specific context in custom instructions
- Specify Philippine industry examples
- Mention safety considerations for technical content
- Request APA-formatted citations if needed

---

## Managing References

### Adding References

1. Go to the **References** tab
2. Click **"+ Add Reference"**
3. Select the reference type:
   - Book
   - Journal Article
   - Website
   - Training Manual/Regulation
   - Other
4. Fill in the required fields
5. Click **"Add Reference"**

### Reference Format (APA 7th Edition)

The system automatically formats references in APA 7th edition style:

**Book:**
```
Author, A. A. (Year). Title of work. Publisher.
```

**Journal Article:**
```
Author, A. A. (Year). Title of article. Journal Name, Volume(Issue), pages. https://doi.org/xxx
```

**Website:**
```
Author, A. A. (Year, Month Day). Title of page. Site Name. URL
```

### Inserting Citations

1. Place cursor where you want the citation
2. Click the reference icon (📚) in the toolbar
3. Select the reference number
4. Citation appears as: (Author, Year)

---

## Adding Images

### Supported Formats

- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)

### How to Add Images

**Method 1: Through Toolbar**
1. Click the image icon (🖼) in the editor toolbar
2. Select an image file
3. Image is inserted at cursor position

**Method 2: Through Properties Panel**
1. Go to the **References** tab
2. Click **"+ Add Image"**
3. Select an image file
4. Image is added to project library

### Image Best Practices

- Use images under 2MB for best performance
- Optimize images before uploading
- Provide descriptive alt text
- Use PNG for diagrams, JPEG for photos

---

## Exporting Your CBLM

### Export to Microsoft Word (.docx)

1. Click the **Export** button in the header
2. Select **"Microsoft Word (.docx)"**
3. Choose options:
   - ☑ Include embedded images
   - ☑ Include references section
4. Click **"Export"**
5. Save the downloaded file

### Export to JSON (Backup)

1. Click the **Export** button
2. Select **"JSON (.json)"**
3. Click **"Export"**

The JSON file can be imported later to continue editing.

### Post-Export Steps

After exporting to Word:
1. Open in Microsoft Word
2. Update Table of Contents (right-click > Update Field)
3. Review formatting and make adjustments
4. Add institution logo/letterhead
5. Print or save as PDF

---

## Keyboard Shortcuts

### General

| Shortcut | Action |
|----------|--------|
| Ctrl+S | Save project |
| Ctrl+Shift+N | New project |
| Ctrl+O | Open project |
| Ctrl+Shift+E | Export |
| Ctrl+Z | Undo |
| Ctrl+Y / Ctrl+Shift+Z | Redo |
| Escape | Close modal |

### Editor

| Shortcut | Action |
|----------|--------|
| Ctrl+B | Bold |
| Ctrl+I | Italic |
| Ctrl+U | Underline |
| Tab | Indent |
| Shift+Tab | Outdent |

### Document Tree

| Shortcut | Action |
|----------|--------|
| ↑/↓ | Navigate sections |
| ←/→ | Collapse/Expand |
| Enter | Rename section |
| Delete | Delete section |

---

## Tips for BTLEd and BTVTEd Programs

### BTLEd Focus (CMO 78 s. 2017)

- Emphasis on Grades 4-8 EPP/TLE instruction
- Include K-12 curriculum connections
- Align with PPST standards
- Focus on basic technology and livelihood skills

### BTVTEd Focus (CMO 79 s. 2017)

- Emphasis on Grades 9-12 TVL Track + TVET
- Include TESDA competency standards alignment
- Address community extension applications
- Connect to industry partnerships
- Consider NTTC certification requirements

### Teaching Methodology Integration

For BTVTEd with TM Integration:
- Include lesson planning examples
- Add micro-teaching suggestions
- Reference classroom management strategies
- Include assessment rubric development

---

## Troubleshooting

### Common Issues

**Project won't save**
- Check if browser allows IndexedDB storage
- Clear browser cache and reload
- Export to JSON as backup

**Images not displaying**
- Check image file size (under 5MB recommended)
- Ensure supported format (JPEG, PNG, GIF, WebP)
- Try re-adding the image

**Export fails**
- Ensure JSZip library loads (requires internet first time)
- Try exporting to JSON first
- Check browser console for errors

**Application won't load**
- Clear browser cache
- Disable browser extensions
- Try a different browser

### Getting Help

If you encounter issues:
1. Check the browser console (F12) for error messages
2. Export your project as JSON for backup
3. Contact your institution's IT support

---

## Version History

- **1.0.0** - Initial release
  - Full CBLM authoring functionality
  - BTLEd and BTVTEd support
  - AI assistant integration
  - DOCX export

---

*TVET Learning Resource Authoring System*
*Designed for Philippine TVET Education*
