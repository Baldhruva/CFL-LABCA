/**
 * dashvuln.js (Demo Vulnerable Dashboard)
 * - DEMO_XSS = true will store plaintext notes and render them with innerHTML
 * - Use only for local demo/recording. Revert afterwards.
 */

/* demo flag — enable only for recording */
const DEMO_XSS = true;

// Check authentication on page load
if (!isAuthenticated()) {
    window.location.href = 'login.html';
}

const username = getCurrentUsername();
let notes = [];
const decryptedNotes = new Map();

// Display username
document.getElementById('username').textContent = username;

// Load notes on initialization
loadNotes();

/**
 * Load and "decrypt" all notes
 * In DEMO_XSS mode: load plaintext from note.plainText if present (no decryption)
 */
async function loadNotes() {
    if (!username) return;

    const storedNotes = localStorage.getItem(`notes_${username}`);
    if (storedNotes) {
        notes = JSON.parse(storedNotes);

        // Decrypt or load plain text for demo
        for (const note of notes) {
            try {
                if (DEMO_XSS && note.plainText) {
                    // Demo: use stored plaintext (no decryption)
                    decryptedNotes.set(note.id, note.plainText);
                } else if (DEMO_XSS && note.encryptedContent && !note.plainText) {
                    // If previously encrypted note exists but no plainText, show encryptedContent (for visibility)
                    decryptedNotes.set(note.id, note.encryptedContent);
                } else {
                    // Normal flow: decrypt with session token
                    const sessionToken = sessionStorage.getItem('sessionToken') || '';
                    const content = await decryptData(note.encryptedContent, sessionToken);
                    decryptedNotes.set(note.id, content);
                }
            } catch (error) {
                console.error('Failed to decrypt note:', error);
                decryptedNotes.set(note.id, 'Failed to decrypt note');
            }
        }
    }

    renderNotes();
}

/**
 * Render all notes to the DOM
 * Note: uses innerHTML so injected HTML will be parsed/executed (vulnerable)
 */
function renderNotes() {
    const container = document.getElementById('notesContainer');
    const noteCount = document.getElementById('noteCount');
    
    noteCount.textContent = notes.length;

    if (notes.length === 0) {
        container.innerHTML = `
            <div class="card empty-notes">
                <p>No notes yet. Add your first encrypted note above.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = notes.map(note => `
        <div class="note-card">
            <div class="note-content">
                <p class="note-text">${decryptedNotes.get(note.id) || 'Decrypting...'}</p>
                <p class="note-date">Created: ${new Date(note.createdAt).toLocaleString()}</p>
            </div>
            <button class="note-delete" onclick="deleteNote('${note.id}')">
                <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>
        </div>
    `).join('');
}

/**
 * Add a new note (demo-aware)
 */
document.getElementById('addNoteBtn').addEventListener('click', async () => {
    const newNoteInput = document.getElementById('newNote');
    const noteText = newNoteInput.value.trim();
    
    if (!noteText) return;

    const addBtn = document.getElementById('addNoteBtn');
    addBtn.disabled = true;
    addBtn.textContent = 'Encrypting...';

    try {
        if (DEMO_XSS) {
            // DEMO: store plaintext (UNSAFE) so XSS demo works
            const note = {
                id: generateUUID(),
                plainText: noteText, // raw text stored for demo
                createdAt: new Date().toISOString(),
            };
            notes.push(note);
            localStorage.setItem(`notes_${username}`, JSON.stringify(notes));
            decryptedNotes.set(note.id, noteText);
        } else {
            // Safe-ish flow: sanitize then encrypt
            const sanitizedNote = sanitizeInput(noteText);
            const sessionToken = sessionStorage.getItem('sessionToken') || '';
            const encryptedContent = await encryptData(sanitizedNote, sessionToken);
            const note = {
                id: generateUUID(),
                encryptedContent,
                createdAt: new Date().toISOString(),
            };
            notes.push(note);
            localStorage.setItem(`notes_${username}`, JSON.stringify(notes));
            decryptedNotes.set(note.id, sanitizedNote);
        }

        newNoteInput.value = '';
        renderNotes();
        
        showToast(
            'Note Saved',
            'Your note has been saved',
            'success'
        );
    } catch (error) {
        showToast(
            'Error',
            'Failed to save note',
            'error'
        );
    } finally {
        addBtn.disabled = false;
        addBtn.textContent = 'Add Encrypted Note';
    }
});

/**
 * Delete a note
 * @param {string} id - Note ID to delete
 */
function deleteNote(id) {
    notes = notes.filter(note => note.id !== id);
    localStorage.setItem(`notes_${username}`, JSON.stringify(notes));
    decryptedNotes.delete(id);
    renderNotes();
    
    showToast(
        'Note Deleted',
        'Note has been removed from secure storage',
        'success'
    );
}

/**
 * Logout handler
 */
document.getElementById('logoutBtn').addEventListener('click', () => {
    logout();
    showToast(
        'Logged Out',
        'Session cleared successfully',
        'success'
    );
});

/**
 * Generate a UUID v4
 * @returns {string} UUID string
 */
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}
