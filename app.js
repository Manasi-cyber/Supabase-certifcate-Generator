// Application State
const state = {
    template: null,
    templateImage: null,
    fields: [],
    csvData: null,
    csvHeaders: [],
    mappings: {},
    selectedField: null,
    zoomLevel: 1,
    generatedCertificates: [],
    canvasScale: 1, // Scale factor for canvas display
    staticValues: {} // Store static values for fields
};

// DOM Elements
const elements = {
    templateUploadArea: document.getElementById('templateUploadArea'),
    templateInput: document.getElementById('templateInput'),
    templateInfo: document.getElementById('templateInfo'),
    templateName: document.getElementById('templateName'),
    removeTemplate: document.getElementById('removeTemplate'),
    arrayFieldInput: document.getElementById('arrayFieldInput'),
    addFieldsBtn: document.getElementById('addFieldsBtn'),
    singleFieldInput: document.getElementById('singleFieldInput'),
    addSingleFieldBtn: document.getElementById('addSingleFieldBtn'),
    sentenceFieldInput: document.getElementById('sentenceFieldInput'),
    addSentenceBtn: document.getElementById('addSentenceBtn'),
    fieldsList: document.getElementById('fieldsList'),
    mappingSection: document.getElementById('mappingSection'),
    csvUploadArea: document.getElementById('csvUploadArea'),
    csvInput: document.getElementById('csvInput'),
    csvInfo: document.getElementById('csvInfo'),
    csvName: document.getElementById('csvName'),
    removeCsv: document.getElementById('removeCsv'),
    mappingControls: document.getElementById('mappingControls'),
    autoMapBtn: document.getElementById('autoMapBtn'),
    clearMapBtn: document.getElementById('clearMapBtn'),
    mappingList: document.getElementById('mappingList'),
    mappingPreview: document.getElementById('mappingPreview'),
    previewRows: document.getElementById('previewRows'),
    fieldProperties: document.getElementById('fieldProperties'),
    fontFamily: document.getElementById('fontFamily'),
    fontSize: document.getElementById('fontSize'),
    fontSizeValue: document.getElementById('fontSizeValue'),
    fontColor: document.getElementById('fontColor'),
    posX: document.getElementById('posX'),
    posY: document.getElementById('posY'),
    width: document.getElementById('width'),
    height: document.getElementById('height'),
    generateBtn: document.getElementById('generateBtn'),
    progressContainer: document.getElementById('progressContainer'),
    progressFill: document.getElementById('progressFill'),
    progressText: document.getElementById('progressText'),
    previewContainer: document.getElementById('previewContainer'),
    previewCanvas: document.getElementById('previewCanvas'),
    fieldOverlay: document.getElementById('fieldOverlay'),
    zoomIn: document.getElementById('zoomIn'),
    zoomOut: document.getElementById('zoomOut'),
    zoomLevel: document.getElementById('zoomLevel'),
    resetZoom: document.getElementById('resetZoom'),
    downloadModal: document.getElementById('downloadModal'),
    closeModal: document.getElementById('closeModal'),
    downloadZip: document.getElementById('downloadZip'),
    downloadSinglePdf: document.getElementById('downloadSinglePdf')
};

// Initialize
function init() {
    setupEventListeners();
    loadSavedState();
}

// Event Listeners
function setupEventListeners() {
    // Template Upload
    elements.templateUploadArea.addEventListener('click', () => elements.templateInput.click());
    elements.templateInput.addEventListener('change', handleTemplateUpload);
    elements.removeTemplate.addEventListener('click', removeTemplate);

    // Field Creation
    elements.addFieldsBtn.addEventListener('click', addFieldsFromArray);
    elements.addSingleFieldBtn.addEventListener('click', addSingleField);
    elements.addSentenceBtn.addEventListener('click', addSentenceField);
    elements.arrayFieldInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            addFieldsFromArray();
        }
    });

    // CSV Upload
    elements.csvUploadArea.addEventListener('click', () => elements.csvInput.click());
    elements.csvInput.addEventListener('change', handleCsvUpload);
    elements.removeCsv.addEventListener('click', removeCsv);

    // Mapping
    elements.autoMapBtn.addEventListener('click', autoMapFields);
    elements.clearMapBtn.addEventListener('click', clearMappings);

    // Field Properties
    elements.fontFamily.addEventListener('change', updateFieldProperty);
    elements.fontSize.addEventListener('input', updateFieldProperty);
    elements.fontColor.addEventListener('change', updateFieldProperty);
    elements.posX.addEventListener('change', updateFieldProperty);
    elements.posY.addEventListener('change', updateFieldProperty);
    elements.width.addEventListener('change', updateFieldProperty);
    elements.height.addEventListener('change', updateFieldProperty);

    // Alignment buttons
    document.querySelectorAll('.align-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.align-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            updateFieldProperty();
        });
    });

    // Style buttons
    document.getElementById('boldBtn').addEventListener('click', toggleStyle);
    document.getElementById('italicBtn').addEventListener('click', toggleStyle);

    // Keyboard shortcuts for nudging fields
    document.addEventListener('keydown', (e) => {
        if (!state.selectedField) return;
        
        const nudgeAmount = e.shiftKey ? 10 : 1;
        let moved = false;

        if (e.key === 'ArrowLeft') {
            state.selectedField.x -= nudgeAmount;
            moved = true;
        } else if (e.key === 'ArrowRight') {
            state.selectedField.x += nudgeAmount;
            moved = true;
        } else if (e.key === 'ArrowUp') {
            state.selectedField.y -= nudgeAmount;
            moved = true;
        } else if (e.key === 'ArrowDown') {
            state.selectedField.y += nudgeAmount;
            moved = true;
        }

        if (moved && !e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            updatePreview();
            updateFieldPropertiesUI();
        }
    });

    // Handle window resize to reposition overlay
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            if (state.templateImage) {
                renderPreview();
            }
        }, 250);
    });

    // Generate
    elements.generateBtn.addEventListener('click', generateCertificates);

    // Zoom
    elements.zoomIn.addEventListener('click', () => adjustZoom(0.1));
    elements.zoomOut.addEventListener('click', () => adjustZoom(-0.1));
    elements.resetZoom.addEventListener('click', () => setZoom(1));

    // Modal
    elements.closeModal.addEventListener('click', () => {
        elements.downloadModal.style.display = 'none';
    });
    elements.downloadZip.addEventListener('click', () => downloadAsZip(false));
    elements.downloadSinglePdf.addEventListener('click', downloadSinglePdfPreview);
    
    // Supabase save button
    const saveToSupabaseBtn = document.getElementById('saveToSupabase');
    if (saveToSupabaseBtn) {
        saveToSupabaseBtn.addEventListener('click', async () => {
            const statusDiv = document.getElementById('supabaseStatus');
            const statusText = document.getElementById('supabaseStatusText');
            
            statusDiv.style.display = 'block';
            statusDiv.className = 'supabase-status';
            statusText.textContent = 'Saving certificates to Supabase...';
            saveToSupabaseBtn.disabled = true;
            
            const success = await saveCertificatesToSupabase();
            
            if (success) {
                statusDiv.className = 'supabase-status success';
                statusText.textContent = '✓ Certificates saved to Supabase successfully!';
            } else {
                statusDiv.className = 'supabase-status error';
                statusText.textContent = '✗ Error saving to Supabase. Check console for details.';
            }
            
            saveToSupabaseBtn.disabled = false;
        });
    }
    
    // Check Supabase connection status
    checkSupabaseConnection();

    // Click outside modal to close
    elements.downloadModal.addEventListener('click', (e) => {
        if (e.target === elements.downloadModal) {
            elements.downloadModal.style.display = 'none';
        }
    });
}

// Template Upload
function handleTemplateUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
    }

    state.template = file;
    elements.templateName.textContent = file.name;
    elements.templateInfo.style.display = 'flex';

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            state.templateImage = img;
            renderPreview();
        };
        img.src = event.target.result;
    };

    if (file.type === 'application/pdf') {
        // For PDF, we'll need a PDF.js library or convert to image
        alert('PDF support requires additional library. Please use PNG or JPG for now.');
        return;
    }

    reader.readAsDataURL(file);
}

function removeTemplate() {
    state.template = null;
    state.templateImage = null;
    elements.templateInfo.style.display = 'none';
    elements.templateInput.value = '';
    renderPreview();
}

// Field Creation
function addFieldsFromArray() {
    const input = elements.arrayFieldInput.value.trim();
    if (!input) return;

    const fieldNames = input
        .split(/[,\n]/)
        .map(name => name.trim())
        .filter(name => name.length > 0);

    fieldNames.forEach(name => {
        if (!state.fields.find(f => f.name === name)) {
            addField(name, false);
        }
    });

    elements.arrayFieldInput.value = '';
    renderFieldsList();
    updateGenerateButton();
}

function addSingleField() {
    const name = elements.singleFieldInput.value.trim();
    if (!name) return;

    if (!state.fields.find(f => f.name === name)) {
        addField(name, false);
        elements.singleFieldInput.value = '';
        renderFieldsList();
        updateGenerateButton();
    }
}

function addSentenceField() {
    const text = elements.sentenceFieldInput.value.trim();
    if (!text) return;

    const name = `Sentence_${Date.now()}`;
    addField(name, true, text);
    elements.sentenceFieldInput.value = '';
    renderFieldsList();
    updateGenerateButton();
}

function addField(name, isSentence = false, sentenceText = '') {
    // Calculate default position (center of template if available, otherwise default)
    let defaultX = 100;
    let defaultY = 100;
    
    if (state.templateImage) {
        // Position in center of template (in original scale)
        defaultX = state.templateImage.width / 2 - 100;
        defaultY = state.templateImage.height / 2 + (state.fields.length * 40);
    }

    const field = {
        id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: name,
        isSentence: isSentence,
        sentenceText: sentenceText,
        visible: true,
        x: defaultX,
        y: defaultY,
        width: isSentence ? 400 : 200,
        height: isSentence ? 50 : 30,
        fontSize: isSentence ? 14 : 16,
        fontFamily: 'Poppins',
        fontColor: '#333333',
        textAlign: 'center',
        bold: false,
        italic: false,
        mapping: null
    };

    state.fields.push(field);
    elements.mappingSection.style.display = 'block';
    updatePreview();
}

function renderFieldsList() {
    if (state.fields.length === 0) {
        elements.fieldsList.innerHTML = '<p class="empty-state">No fields added yet</p>';
        return;
    }

    elements.fieldsList.innerHTML = '';
    state.fields.forEach(field => {
        const item = document.createElement('div');
        item.className = 'field-item';
        item.dataset.fieldId = field.id;

        const sampleValue = getSampleValue(field);

        item.innerHTML = `
            <span class="field-drag-handle">☰</span>
            <input type="text" class="field-name-input" value="${escapeHtml(field.name)}" data-field-id="${field.id}">
            ${sampleValue ? `<span class="field-badge">${escapeHtml(sampleValue)}</span>` : ''}
            <div class="field-actions">
                <button class="field-toggle" title="Toggle visibility" data-field-id="${field.id}">
                    ${field.visible ? '👁' : '👁‍🗨'}
                </button>
                <button class="field-delete" title="Delete" data-field-id="${field.id}">×</button>
            </div>
        `;

        // Event listeners
        item.querySelector('.field-name-input').addEventListener('blur', (e) => {
            field.name = e.target.value;
            updateMappingList();
        });

        item.querySelector('.field-toggle').addEventListener('click', (e) => {
            field.visible = !field.visible;
            e.target.textContent = field.visible ? '👁' : '👁‍🗨';
            const fieldEl = document.querySelector(`[data-field-id="${field.id}"].field-element`);
            if (fieldEl) {
                fieldEl.style.display = field.visible ? 'block' : 'none';
            }
        });

        item.querySelector('.field-delete').addEventListener('click', () => {
            deleteField(field.id);
        });

        item.addEventListener('click', (e) => {
            if (!e.target.classList.contains('field-delete') && !e.target.classList.contains('field-toggle')) {
                selectField(field.id);
            }
        });

        elements.fieldsList.appendChild(item);
    });

    updateMappingList();
}

function deleteField(fieldId) {
    state.fields = state.fields.filter(f => f.id !== fieldId);
    delete state.mappings[fieldId];
    const fieldEl = document.querySelector(`[data-field-id="${fieldId}"].field-element`);
    if (fieldEl) fieldEl.remove();
    renderFieldsList();
    updateGenerateButton();
    if (state.selectedField?.id === fieldId) {
        state.selectedField = null;
        elements.fieldProperties.style.display = 'none';
    }
}

// CSV Upload
function handleCsvUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
            state.csvData = results.data;
            state.csvHeaders = results.meta.fields || [];
            elements.csvName.textContent = file.name;
            elements.csvInfo.style.display = 'flex';
            elements.mappingControls.style.display = 'block';
            updateMappingList();
            autoMapFields();
        },
        error: (error) => {
            alert('Error parsing CSV: ' + error.message);
        }
    });
}

function removeCsv() {
    state.csvData = null;
    state.csvHeaders = [];
    state.mappings = {};
    elements.csvInfo.style.display = 'none';
    elements.mappingControls.style.display = 'none';
    elements.csvInput.value = '';
    updateMappingList();
    updateGenerateButton();
}

// Mapping
function updateMappingList() {
    if (state.fields.length === 0) {
        elements.mappingList.innerHTML = '';
        return;
    }

    elements.mappingList.innerHTML = '';
    state.fields.forEach(field => {
        const item = document.createElement('div');
        item.className = 'mapping-item';

        const select = document.createElement('select');
        select.className = 'mapping-select';
        select.dataset.fieldId = field.id;

        // Add Static option
        const staticOption = document.createElement('option');
        staticOption.value = '__STATIC__';
        staticOption.textContent = 'Static Value';
        if (state.mappings[field.id] === '__STATIC__' || (!state.mappings[field.id] && field.isSentence)) {
            staticOption.selected = true;
        }
        select.appendChild(staticOption);

        // Add CSV headers
        state.csvHeaders.forEach(header => {
            const option = document.createElement('option');
            option.value = header;
            option.textContent = header;
            if (state.mappings[field.id] === header) {
                option.selected = true;
            }
            select.appendChild(option);
        });

        // Add static value input if selected
        let staticInput = null;
        if (state.mappings[field.id] === '__STATIC__' || (!state.mappings[field.id] && field.isSentence)) {
            staticInput = document.createElement('input');
            staticInput.type = 'text';
            staticInput.className = 'mapping-select';
            staticInput.placeholder = 'Enter static value';
            staticInput.value = field.isSentence ? field.sentenceText : (state.staticValues?.[field.id] || '');
            staticInput.style.marginTop = '8px';
            staticInput.dataset.fieldId = field.id;
            staticInput.addEventListener('change', (e) => {
                if (!state.staticValues) state.staticValues = {};
                state.staticValues[field.id] = e.target.value;
                if (field.isSentence) {
                    field.sentenceText = e.target.value;
                }
                updatePreview();
            });
        }

        select.addEventListener('change', (e) => {
            const value = e.target.value;
            if (value === '__STATIC__') {
                state.mappings[field.id] = '__STATIC__';
                if (!state.staticValues) state.staticValues = {};
                if (!state.staticValues[field.id]) {
                    state.staticValues[field.id] = field.isSentence ? field.sentenceText : '';
                }
            } else {
                state.mappings[field.id] = value;
                delete state.staticValues?.[field.id];
            }
            updateMappingList();
            updatePreview();
        });

        item.innerHTML = `<label>${escapeHtml(field.name)}</label>`;
        item.appendChild(select);
        if (staticInput) {
            item.appendChild(staticInput);
        }

        elements.mappingList.appendChild(item);
    });

    updateMappingPreview();
}

function autoMapFields() {
    if (!state.csvHeaders.length) return;

    state.fields.forEach(field => {
        if (field.isSentence) {
            state.mappings[field.id] = '__STATIC__';
            return;
        }

        // Try to find matching header (case-insensitive, fuzzy)
        const match = state.csvHeaders.find(header => {
            const fieldLower = field.name.toLowerCase();
            const headerLower = header.toLowerCase();
            return fieldLower === headerLower || 
                   headerLower.includes(fieldLower) || 
                   fieldLower.includes(headerLower);
        });

        if (match) {
            state.mappings[field.id] = match;
        }
    });

    updateMappingList();
}

function clearMappings() {
    state.mappings = {};
    state.staticValues = {};
    updateMappingList();
}

function updateMappingPreview() {
    if (!state.csvData || state.csvData.length === 0) {
        elements.mappingPreview.style.display = 'none';
        return;
    }

    elements.mappingPreview.style.display = 'block';
    elements.previewRows.innerHTML = '';

    const previewCount = Math.min(3, state.csvData.length);
    for (let i = 0; i < previewCount; i++) {
        const row = document.createElement('div');
        row.className = 'preview-row';

        const values = state.fields.map(field => {
            const mapping = state.mappings[field.id];
            if (mapping === '__STATIC__') {
                return state.staticValues?.[field.id] || field.sentenceText || '';
            } else if (mapping && state.csvData[i][mapping]) {
                return state.csvData[i][mapping];
            }
            return `{${field.name}}`;
        });

        row.textContent = values.join(' | ');
        elements.previewRows.appendChild(row);
    }
}

function getSampleValue(field) {
    if (!state.csvData || state.csvData.length === 0) return null;
    const mapping = state.mappings[field.id];
    if (mapping === '__STATIC__') {
        return state.staticValues?.[field.id] || field.sentenceText || 'Static';
    } else if (mapping && state.csvData[0][mapping]) {
        return state.csvData[0][mapping];
    }
    return null;
}

// Preview Rendering
function renderPreview() {
    const placeholder = elements.previewContainer.querySelector('.preview-placeholder');
    
    if (!state.templateImage) {
        elements.previewCanvas.style.display = 'none';
        elements.fieldOverlay.style.display = 'none';
        if (placeholder) placeholder.style.display = 'flex';
        return;
    }

    // Hide placeholder
    if (placeholder) placeholder.style.display = 'none';

    const canvas = elements.previewCanvas;
    const ctx = canvas.getContext('2d');
    const maxWidth = elements.previewContainer.clientWidth - 48;
    const maxHeight = elements.previewContainer.clientHeight - 48;

    const originalWidth = state.templateImage.width;
    const originalHeight = state.templateImage.height;

    // Scale to fit
    const baseScale = Math.min(maxWidth / originalWidth, maxHeight / originalHeight, 1);
    state.canvasScale = baseScale * state.zoomLevel;
    
    const displayWidth = originalWidth * state.canvasScale;
    const displayHeight = originalHeight * state.canvasScale;

    canvas.width = displayWidth;
    canvas.height = displayHeight;
    canvas.style.display = 'block';

    // Clear and redraw
    ctx.clearRect(0, 0, displayWidth, displayHeight);
    ctx.drawImage(state.templateImage, 0, 0, displayWidth, displayHeight);

    // Position overlay exactly over canvas
    // Use setTimeout to ensure canvas is rendered first
    setTimeout(() => {
        const canvasRect = canvas.getBoundingClientRect();
        const containerRect = elements.previewContainer.getBoundingClientRect();
        
        // Calculate offset from container (centered)
        const offsetX = (containerRect.width - displayWidth) / 2;
        const offsetY = Math.max(0, (containerRect.height - displayHeight) / 2);
        
        // Update overlay position and size to match canvas exactly
        elements.fieldOverlay.style.display = 'block';
        elements.fieldOverlay.style.left = offsetX + 'px';
        elements.fieldOverlay.style.top = offsetY + 'px';
        elements.fieldOverlay.style.width = displayWidth + 'px';
        elements.fieldOverlay.style.height = displayHeight + 'px';
        elements.fieldOverlay.style.right = 'auto';
        elements.fieldOverlay.style.bottom = 'auto';
        
        updatePreview();
    }, 0);
}

function updatePreview() {
    if (!state.templateImage) return;

    // Clear existing field elements
    const existingFields = elements.fieldOverlay.querySelectorAll('.field-element');
    existingFields.forEach(el => el.remove());

    // Create field elements
    state.fields.forEach(field => {
        if (!field.visible) return;

        const fieldEl = createFieldElement(field);
        elements.fieldOverlay.appendChild(fieldEl);
    });
}

function createFieldElement(field) {
    // Remove existing element if present
    const existing = elements.fieldOverlay.querySelector(`[data-field-id="${field.id}"].field-element`);
    if (existing) existing.remove();

    const fieldEl = document.createElement('div');
    fieldEl.className = 'field-element';
    fieldEl.dataset.fieldId = field.id;

    // Scale positions for display
    const scaledX = field.x * state.canvasScale;
    const scaledY = field.y * state.canvasScale;
    const scaledWidth = field.width * state.canvasScale;
    const scaledHeight = field.height * state.canvasScale;
    const scaledFontSize = field.fontSize * state.canvasScale;

    // Apply styles
    fieldEl.style.left = scaledX + 'px';
    fieldEl.style.top = scaledY + 'px';
    fieldEl.style.width = scaledWidth + 'px';
    fieldEl.style.height = scaledHeight + 'px';
    fieldEl.style.fontSize = scaledFontSize + 'px';
    fieldEl.style.fontFamily = field.fontFamily;
    fieldEl.style.color = field.fontColor;
    fieldEl.style.textAlign = field.textAlign;
    fieldEl.style.fontWeight = field.bold ? 'bold' : 'normal';
    fieldEl.style.fontStyle = field.italic ? 'italic' : 'normal';

    // Get display value
    const displayValue = getFieldDisplayValue(field);
    fieldEl.textContent = displayValue;

    // Mapping chip
    const chip = document.createElement('div');
    chip.className = 'field-mapping-chip';
    const mapping = state.mappings[field.id];
    chip.textContent = mapping === '__STATIC__' ? 'Static' : (mapping || 'Not mapped');
    fieldEl.appendChild(chip);

    // Resize handle
    const resizeHandle = document.createElement('div');
    resizeHandle.className = 'field-resize-handle';
    fieldEl.appendChild(resizeHandle);

    // Drag functionality
    makeDraggable(fieldEl, field);
    makeResizable(fieldEl, field);

    // Click to select
    fieldEl.addEventListener('click', (e) => {
        e.stopPropagation();
        selectField(field.id);
    });

    return fieldEl;
}

function getFieldDisplayValue(field) {
    if (field.isSentence) {
        let text = state.staticValues?.[field.id] || field.sentenceText || '';
        // Replace placeholders
        if (state.csvData && state.csvData.length > 0) {
            const firstRow = state.csvData[0];
            Object.keys(firstRow).forEach(key => {
                text = text.replace(new RegExp(`\\{${key}\\}`, 'gi'), firstRow[key]);
            });
        }
        return text;
    }

    const mapping = state.mappings[field.id];
    if (mapping === '__STATIC__') {
        return state.staticValues?.[field.id] || `{${field.name}}`;
    } else if (mapping && state.csvData && state.csvData.length > 0) {
        return state.csvData[0][mapping] || `{${field.name}}`;
    }
    return `{${field.name}}`;
}

function makeDraggable(element, field) {
    let isDragging = false;
    let startX, startY, initialX, initialY;

    element.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('field-resize-handle') || e.target.classList.contains('field-mapping-chip')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        initialX = field.x;
        initialY = field.y;
        element.style.cursor = 'grabbing';
        e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = (e.clientX - startX) / state.canvasScale;
        const deltaY = (e.clientY - startY) / state.canvasScale;
        field.x = initialX + deltaX;
        field.y = initialY + deltaY;
        element.style.left = (field.x * state.canvasScale) + 'px';
        element.style.top = (field.y * state.canvasScale) + 'px';
        updateFieldPropertiesUI();
    });

    document.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            element.style.cursor = 'move';
        }
    });
}

function makeResizable(element, field) {
    const handle = element.querySelector('.field-resize-handle');
    if (!handle) return;
    
    let isResizing = false;
    let startX, startY, initialWidth, initialHeight;

    handle.addEventListener('mousedown', (e) => {
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        initialWidth = field.width;
        initialHeight = field.height;
        e.stopPropagation();
        e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
        if (!isResizing) return;
        const deltaX = (e.clientX - startX) / state.canvasScale;
        const deltaY = (e.clientY - startY) / state.canvasScale;
        field.width = Math.max(50, initialWidth + deltaX);
        field.height = Math.max(20, initialHeight + deltaY);
        element.style.width = (field.width * state.canvasScale) + 'px';
        element.style.height = (field.height * state.canvasScale) + 'px';
        updateFieldPropertiesUI();
    });

    document.addEventListener('mouseup', () => {
        isResizing = false;
    });
}

function selectField(fieldId) {
    state.selectedField = state.fields.find(f => f.id === fieldId);
    
    // Update UI
    document.querySelectorAll('.field-item').forEach(item => {
        item.classList.remove('selected');
    });
    document.querySelectorAll('.field-element').forEach(el => {
        el.classList.remove('selected');
    });

    const item = document.querySelector(`[data-field-id="${fieldId}"].field-item`);
    const element = document.querySelector(`[data-field-id="${fieldId}"].field-element`);
    if (item) item.classList.add('selected');
    if (element) element.classList.add('selected');

    elements.fieldProperties.style.display = 'block';
    updateFieldPropertiesUI();
}

function updateFieldPropertiesUI() {
    if (!state.selectedField) return;

    const field = state.selectedField;
    elements.fontFamily.value = field.fontFamily;
    elements.fontSize.value = field.fontSize;
    elements.fontSizeValue.textContent = field.fontSize;
    elements.fontColor.value = field.fontColor;
    elements.posX.value = Math.round(field.x);
    elements.posY.value = Math.round(field.y);
    elements.width.value = Math.round(field.width);
    elements.height.value = Math.round(field.height);

    // Update alignment buttons
    document.querySelectorAll('.align-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.align === field.textAlign);
    });

    // Update style buttons
    document.getElementById('boldBtn').classList.toggle('active', field.bold);
    document.getElementById('italicBtn').classList.toggle('active', field.italic);
}

function updateFieldProperty() {
    if (!state.selectedField) return;

    const field = state.selectedField;
    field.fontFamily = elements.fontFamily.value;
    field.fontSize = parseInt(elements.fontSize.value);
    elements.fontSizeValue.textContent = field.fontSize;
    field.fontColor = elements.fontColor.value;
    field.x = parseFloat(elements.posX.value) || field.x;
    field.y = parseFloat(elements.posY.value) || field.y;
    field.width = parseFloat(elements.width.value) || field.width;
    field.height = parseFloat(elements.height.value) || field.height;

    const activeAlign = document.querySelector('.align-btn.active');
    if (activeAlign) {
        field.textAlign = activeAlign.dataset.align;
    }

    updatePreview();
}

function toggleStyle(e) {
    if (!state.selectedField) return;
    const isBold = e.target.id === 'boldBtn';
    if (isBold) {
        state.selectedField.bold = !state.selectedField.bold;
    } else {
        state.selectedField.italic = !state.selectedField.italic;
    }
    e.target.classList.toggle('active');
    updatePreview();
}

// Zoom
function adjustZoom(delta) {
    setZoom(state.zoomLevel + delta);
}

function setZoom(level) {
    state.zoomLevel = Math.max(0.5, Math.min(2, level));
    elements.zoomLevel.textContent = Math.round(state.zoomLevel * 100) + '%';
    renderPreview();
}

// Generate Certificates
async function generateCertificates() {
    if (!state.templateImage || state.fields.length === 0) {
        alert('Please upload a template and add fields');
        return;
    }

    if (!state.csvData || state.csvData.length === 0) {
        alert('Please upload a CSV file with data');
        return;
    }

    elements.generateBtn.disabled = true;
    elements.progressContainer.style.display = 'block';
    state.generatedCertificates = [];

    const total = state.csvData.length;

    for (let i = 0; i < total; i++) {
        const certificate = await generateSingleCertificate(state.csvData[i], i);
        state.generatedCertificates.push(certificate);

        const progress = ((i + 1) / total) * 100;
        elements.progressFill.style.width = progress + '%';
        elements.progressText.textContent = Math.round(progress) + '%';
        
        // Allow UI to update
        await new Promise(resolve => setTimeout(resolve, 10));
    }

    elements.generateBtn.disabled = false;
    elements.downloadModal.style.display = 'flex';
    
    // Optionally save to Supabase
    if (isSupabaseReady()) {
        console.log('Certificates generated. Ready to save to Supabase if needed.');
    }
}

async function generateSingleCertificate(rowData, index) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set canvas size to match template (use original dimensions)
        const originalWidth = state.templateImage.width;
        const originalHeight = state.templateImage.height;
        canvas.width = originalWidth;
        canvas.height = originalHeight;

        // Draw template
        ctx.drawImage(state.templateImage, 0, 0, originalWidth, originalHeight);

        // Draw fields
        state.fields.forEach(field => {
            if (!field.visible) return;

            const value = getFieldValue(field, rowData);
            if (!value) return;

            // Apply styles
            ctx.font = `${field.bold ? 'bold ' : ''}${field.italic ? 'italic ' : ''}${field.fontSize}px ${field.fontFamily}`;
            ctx.fillStyle = field.fontColor;
            ctx.textAlign = field.textAlign;
            ctx.textBaseline = 'middle';

            // Calculate position (use original scale, not display scale)
            let x = field.x;
            if (field.textAlign === 'center') {
                x = field.x + field.width / 2;
            } else if (field.textAlign === 'right') {
                x = field.x + field.width;
            }

            const y = field.y + field.height / 2;

            // Draw text
            ctx.fillText(value, x, y);
        });

        resolve(canvas.toDataURL('image/png'));
    });
}

function getFieldValue(field, rowData) {
    if (field.isSentence) {
        let text = state.staticValues?.[field.id] || field.sentenceText || '';
        // Replace placeholders
        Object.keys(rowData).forEach(key => {
            text = text.replace(new RegExp(`\\{${key}\\}`, 'gi'), rowData[key]);
        });
        return text;
    }

    const mapping = state.mappings[field.id];
    if (mapping === '__STATIC__') {
        return state.staticValues?.[field.id] || '';
    } else if (mapping && rowData[mapping]) {
        return rowData[mapping];
    }
    return '';
}

// Download
async function downloadAsZip(saveToSupabase = false) {
    if (state.generatedCertificates.length === 0) return;

    const zip = new JSZip();
    const { jsPDF } = window.jspdf;
    const originalWidth = state.templateImage.width;
    const originalHeight = state.templateImage.height;

    // Convert all certificates to PDFs
    const pdfPromises = state.generatedCertificates.map((certData, index) => {
        return new Promise((resolve) => {
            const pdf = new jsPDF({
                orientation: originalWidth > originalHeight ? 'landscape' : 'portrait',
                unit: 'px',
                format: [originalWidth, originalHeight]
            });

            const img = new Image();
            img.onload = () => {
                pdf.addImage(certData, 'PNG', 0, 0, originalWidth, originalHeight);
                const pdfBlob = pdf.output('blob');
                zip.file(`certificate_${index + 1}.pdf`, pdfBlob);
                resolve();
            };
            img.onerror = () => resolve(); // Skip on error
            img.src = certData;
        });
    });

    // Wait for all PDFs to be created
    await Promise.all(pdfPromises);

    // Generate and download ZIP
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'certificates.zip';
    a.click();
    URL.revokeObjectURL(url);

    // Optionally save to Supabase
    if (saveToSupabase && isSupabaseReady()) {
        const zipFileName = `certificates_${Date.now()}.zip`;
        const uploadResult = await uploadCertificate(zipBlob, zipFileName, {
            type: 'zip',
            generatedAt: new Date().toISOString(),
            certificateCount: state.generatedCertificates.length
        });
        
        if (uploadResult) {
            console.log('ZIP file saved to Supabase:', zipFileName);
        }
    }
}

function downloadSinglePdfPreview() {
    if (state.generatedCertificates.length === 0) return;

    const { jsPDF } = window.jspdf;
    const originalWidth = state.templateImage.width;
    const originalHeight = state.templateImage.height;
    
    const pdf = new jsPDF({
        orientation: originalWidth > originalHeight ? 'landscape' : 'portrait',
        unit: 'px',
        format: [originalWidth, originalHeight]
    });

    const img = new Image();
    img.onload = () => {
        pdf.addImage(state.generatedCertificates[0], 'PNG', 0, 0, originalWidth, originalHeight);
        pdf.save('certificate_preview.pdf');
    };
    img.src = state.generatedCertificates[0];
}

function updateGenerateButton() {
    const hasTemplate = state.templateImage !== null;
    const hasFields = state.fields.length > 0;
    const hasData = state.csvData && state.csvData.length > 0;
    elements.generateBtn.disabled = !(hasTemplate && hasFields && hasData);
}

// Utility
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function loadSavedState() {
    // Load from localStorage if needed
    const saved = localStorage.getItem('certificateGeneratorState');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            // Restore state if needed
        } catch (e) {
            console.error('Error loading saved state:', e);
        }
    }
}

// Supabase Integration
async function saveCertificatesToSupabase() {
    if (!isSupabaseReady()) {
        console.warn('Supabase not initialized');
        return false;
    }

    if (state.generatedCertificates.length === 0) {
        alert('No certificates to save');
        return false;
    }

    try {
        const uploadPromises = state.generatedCertificates.map(async (certData, index) => {
            const fileName = `certificate_${Date.now()}_${index + 1}.png`;
            const blob = base64ToBlob(certData);
            
            const metadata = {
                generatedAt: new Date().toISOString(),
                templateName: state.template?.name || 'unknown',
                fieldCount: state.fields.length,
                recordIndex: index + 1
            };

            return await uploadCertificate(blob, fileName, metadata);
        });

        const results = await Promise.all(uploadPromises);
        console.log('Certificates saved to Supabase:', results);
        return true;
    } catch (error) {
        console.error('Error saving certificates to Supabase:', error);
        alert('Error saving certificates to Supabase: ' + error.message);
        return false;
    }
}

async function saveUserConfiguration(userId, configName) {
    if (!isSupabaseReady()) {
        console.warn('Supabase not initialized');
        return false;
    }

    try {
        const config = {
            user_id: userId,
            name: configName,
            template_url: state.template ? URL.createObjectURL(state.template) : null,
            fields: state.fields,
            mappings: state.mappings,
            static_values: state.staticValues,
            created_at: new Date().toISOString()
        };

        // You might want to create a 'certificate_configs' table for this
        // For now, we'll just log it
        console.log('Configuration to save:', config);
        return true;
    } catch (error) {
        console.error('Error saving configuration:', error);
        return false;
    }
}

// Check Supabase connection status
function checkSupabaseConnection() {
    const statusContainer = document.getElementById('supabaseConnectionStatus');
    const statusIndicator = document.getElementById('supabaseStatusIndicator');
    const statusLabel = document.getElementById('supabaseStatusLabel');
    
    if (!statusContainer || !statusIndicator || !statusLabel) return;
    
    // Check if Supabase is ready
    setTimeout(() => {
        if (isSupabaseReady()) {
            statusContainer.style.display = 'flex';
            statusIndicator.classList.add('connected');
            statusLabel.textContent = 'Supabase Connected';
            
            // Show save button in modal
            const saveBtn = document.getElementById('saveToSupabase');
            if (saveBtn) {
                saveBtn.style.display = 'block';
            }
        } else {
            statusContainer.style.display = 'flex';
            statusIndicator.classList.remove('connected');
            statusLabel.textContent = 'Supabase Not Connected';
        }
    }, 500);
}

// Initialize on load
init();

