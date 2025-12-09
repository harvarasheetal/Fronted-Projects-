class CodeEditor {
    constructor() {
        this.editors = {};
        this.currentTab = 'html';
        this.settings = this.loadSettings();
        
        this.initializeEditors();
        this.setupEventListeners();
        this.loadLastSession();
        this.updatePreview();
    }

    initializeEditors() {
        // Initialize HTML Editor
        this.editors.html = CodeMirror(document.getElementById('htmlEditor'), {
            mode: 'xml',
            theme: this.settings.theme,
            lineNumbers: true,
            autoCloseTags: true,
            tabSize: this.settings.tabSize,
            lineWrapping: true,
            indentUnit: this.settings.tabSize
        });

        // Initialize CSS Editor
        this.editors.css = CodeMirror(document.getElementById('cssEditor'), {
            mode: 'css',
            theme: this.settings.theme,
            lineNumbers: true,
            tabSize: this.settings.tabSize,
            lineWrapping: true,
            indentUnit: this.settings.tabSize
        });

        // Initialize JavaScript Editor
        this.editors.js = CodeMirror(document.getElementById('jsEditor'), {
            mode: 'javascript',
            theme: this.settings.theme,
            lineNumbers: true,
            tabSize: this.settings.tabSize,
            lineWrapping: true,
            indentUnit: this.settings.tabSize
        });

        // Set initial content
        Object.values(this.editors).forEach(editor => {
            editor.setOption('fontSize', this.settings.fontSize);
            editor.refresh();
        });
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // Run button
        document.getElementById('runBtn').addEventListener('click', () => this.updatePreview());

        // Save button
        document.getElementById('saveBtn').addEventListener('click', () => this.saveSession());

        // Layout toggle
        document.getElementById('layoutToggle').addEventListener('change', (e) => {
            document.querySelector('.editor-container').className = 
                `editor-container ${e.target.value}-split`;
            this.refreshEditors();
        });

        // Viewport size
        document.getElementById('viewportSize').addEventListener('change', (e) => {
            const frame = document.getElementById('previewFrame');
            frame.style.width = e.target.value === '100%' ? '100%' : `${e.target.value}px`;
        });

        // Settings modal
        document.getElementById('settingsBtn').addEventListener('click', () => {
            document.getElementById('settingsModal').classList.add('active');
        });

        document.getElementById('closeSettings').addEventListener('click', () => {
            document.getElementById('settingsModal').classList.remove('active');
        });

        document.getElementById('saveSettings').addEventListener('click', () => this.saveSettings());

        // Auto-update preview
        Object.values(this.editors).forEach(editor => {
            editor.on('change', () => {
                if (this.settings.autoSave) {
                    this.saveSession();
                }
                this.debounce(() => this.updatePreview(), 1000);
            });
        });
    }

    switchTab(tab) {
        // Update active tab button
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });

        // Update active editor
        document.querySelectorAll('.editor').forEach(editor => {
            editor.classList.remove('active');
        });
        document.getElementById(`${tab}Editor`).classList.add('active');

        this.currentTab = tab;
        this.editors[tab].refresh();
    }

    updatePreview() {
        const frame = document.getElementById('previewFrame');
        const content = `
            <!DOCTYPE html>
            <html>
                <head>
                    <style>${this.editors.css.getValue()}</style>
                </head><body>
                    ${this.editors.html.getValue()}
                    <script>${this.editors.js.getValue()}</script>
                </body>
            </html>
        `;
        frame.srcdoc = content;
    }

    loadSettings() {
        const defaultSettings = {
            theme: 'dracula',
            fontSize: 14,
            tabSize: 4,
            autoSave: true
        };

        const savedSettings = JSON.parse(localStorage.getItem('editorSettings'));
        return { ...defaultSettings, ...savedSettings };
    }

    saveSettings() {
        const newSettings = {
            theme: document.getElementById('themeSelect').value,
            fontSize: parseInt(document.getElementById('fontSize').value),
            tabSize: parseInt(document.getElementById('tabSize').value),
            autoSave: document.getElementById('autoSave').checked
        };

        localStorage.setItem('editorSettings', JSON.stringify(newSettings));
        this.settings = newSettings;

        // Apply new settings to editors
        Object.values(this.editors).forEach(editor => {
            editor.setOption('theme', this.settings.theme);
            editor.setOption('tabSize', this.settings.tabSize);
            editor.setOption('fontSize', this.settings.fontSize);
            editor.refresh();
        });

        document.getElementById('settingsModal').classList.remove('active');
    }

    saveSession() {
        const session = {
            html: this.editors.html.getValue(),
            css: this.editors.css.getValue(),
            js: this.editors.js.getValue()
        };
        localStorage.setItem('editorSession', JSON.stringify(session));
    }

    loadLastSession() {
        const session = JSON.parse(localStorage.getItem('editorSession'));
        if (session) {
            this.editors.html.setValue(session.html || '');
            this.editors.css.setValue(session.css || '');
            this.editors.js.setValue(session.js || '');
        } else {
            // Set default content
            this.editors.html.setValue('<!DOCTYPE html>\n<html>\n  <body>\n    <h1>Hello World!</h1>\n  </body>\n</html>');
            this.editors.css.setValue('h1 {\n  color: blue;\n}');
            this.editors.js.setValue('// Your JavaScript code here');
        }
    }

    refreshEditors() {
        Object.values(this.editors).forEach(editor => editor.refresh());
    }

    debounce(func, wait) {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(func, wait);
    }
}

// Initialize the editor when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const editor = new CodeEditor();

    // Handle window resize
    window.addEventListener('resize', () => {
        editor.refreshEditors();
    });

    // Prevent accidental navigation
    window.addEventListener('beforeunload', (e) => {
        if (editor.settings.autoSave) {
            editor.saveSession();
        } else {
            e.preventDefault();
            e.returnValue = '';
        }
    });
});