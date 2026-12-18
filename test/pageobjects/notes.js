import { $, $$, browser } from '@wdio/globals'
import Common from './common.js'

// The "Notes" tab inside a case.
class CaseNotes {
    // ---------- Selectors ----------

    // Left menu button that opens the cases list
    get casesNav () {
        return $('[data-testid="vert-nav-cases"]')
    }

    // Every case name link in the cases list
    get caseLinks () {
        return $$('button.fui-Link')
    }

    // The "Notes" tab at the top of a case
    get notesTab () {
        return $('[data-testid="view-edit-case-tab-caseNotes"]')
    }

    // The "Add Note" text box
    get noteInput () {
        return $('[data-testid="case-note-input"]')
    }

    // The "Add Note" button (disabled while the box is empty)
    get addNoteButton () {
        return $('[data-testid="case-note-add-button"]')
    }

    // The character counter under the box, e.g. "5 / 2000"
    get charCounter () {
        return $('div*=/ 2000')
    }

    // A note in the Discussion list, found by text it contains
    // (pass something unique, like "Test note 1797..."; partial match)
    noteWithText (text) {
        return $(`span*=${text}`)
    }

    // The whole note card (author name, date and time, and the note text)
    noteCard (text) {
        return this.noteWithText(text).parentElement().parentElement()
    }

    // ---------- Actions ----------

    // Go to the cases list, open the first case, then open its Notes tab
    async openFirstCaseNotes () {
        await this.casesNav.click()
        await this.caseLinks[0].click()
        await this.notesTab.click()
    }

    // Replace what's in the box with this text (does not save it).
    // setValue adds to what's already there in this box, so we clear it ourselves.
    async typeNote (text) {
        await Common.clearTypeAndLeave(this.noteInput, text)
    }

    // Type a note and click "Add Note"
    async addNote (text) {
        await this.typeNote(text)
        await this.addNoteButton.click()
    }

    // Reload the page and go back to the Notes tab
    async reload () {
        await browser.refresh()
        await this.notesTab.click()
    }
}

export default new CaseNotes()
