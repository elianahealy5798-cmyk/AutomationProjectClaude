import { expect } from '@wdio/globals'
import Common from '../pageobjects/common.js'
import CaseNotes from '../pageobjects/notes.js'

// Test IDs (NT-01 ...) match the test case table in the test plan.
// Notes can't be deleted in the app, so each run leaves one note on the first case.
describe('Case notes tab', () => {
    // Unique every run, so we can find it again
    const noteId = `Test note ${Common.uniqueId()}`
    // The full note, with special characters to check they show exactly as typed
    const noteText = `${noteId} & <b>not bold</b> #1!`
    // How the note card shows today's date, e.g. "Dec 18, 2026"
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

    before(async () => {
        await Common.logIn()
        await CaseNotes.openFirstCaseNotes()
    })

    it('NT-01 Add Note button is disabled when the box is empty', async () => {
        await expect(CaseNotes.noteInput).toHaveValue('')
        await expect(CaseNotes.charCounter).toHaveText('0 / 2000')
        await expect(CaseNotes.addNoteButton).toBeDisabled()
    })

    it('NT-02 character counter counts what you type', async () => {
        await CaseNotes.typeNote('hello')
        await expect(CaseNotes.charCounter).toHaveText('5 / 2000')
        await expect(CaseNotes.addNoteButton).toBeEnabled()
    })

    it('NT-03 box stops at 2000 characters', async () => {
        await CaseNotes.typeNote('a'.repeat(2010))
        await expect(CaseNotes.noteInput).toHaveValue('a'.repeat(2000))
        await expect(CaseNotes.charCounter).toHaveText('2000 / 2000')
    })

    it('NT-04 adds a note and shows it in Discussion', async () => {
        await CaseNotes.addNote(noteText)
        await expect(Common.toast('Case Note Created')).toBeDisplayed()
        await expect(CaseNotes.noteWithText(noteId)).toBeDisplayed()
        await Common.dismissToasts()
    })

    it('NT-05 note shows the author and today\'s date', async () => {
        await expect(CaseNotes.noteCard(noteId)).toHaveText(expect.stringContaining(today))
        // the card holds the author's name, the date/time and the note: 3 lines at least
        const lines = (await CaseNotes.noteCard(noteId).getText()).split('\n').filter(Boolean)
        expect(lines.length).toBeGreaterThanOrEqual(3)
    })

    it('NT-06 special characters show exactly as typed', async () => {
        // if the app treated <b> as HTML, the text would not match exactly
        await expect(CaseNotes.noteWithText(noteId)).toHaveText(noteText)
    })

    it('NT-07 clears the box after the note is added', async () => {
        await expect(CaseNotes.noteInput).toHaveValue('')
        await expect(CaseNotes.charCounter).toHaveText('0 / 2000')
        await expect(CaseNotes.addNoteButton).toBeDisabled()
    })

    it('NT-08 note is still there after reloading the page', async () => {
        await CaseNotes.reload()
        await expect(CaseNotes.noteWithText(noteId)).toBeDisplayed()
    })

    // These fail on purpose until the app is fixed. See "Known issues" in the test plan.
    describe('Known bugs', () => {
        it('NT-09 Add Note button stays disabled for a note of only spaces', async () => {
            await CaseNotes.typeNote('     ')
            await expect(CaseNotes.addNoteButton).toBeDisabled()
        })
    })
})
