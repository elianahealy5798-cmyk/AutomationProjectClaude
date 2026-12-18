import { $, $$, browser } from '@wdio/globals'

// The "Expense Types" box in Account Settings > Case Data Types.
class ExpenseTypes {
    // ---------- Selectors ----------

    // Left menu button that opens Account Settings
    get settingsNav () {
        return $('[data-testid="vert-nav-account-settings"]')
    }

    // The "Case Data Types" tab in Account Settings
    get caseDataTab () {
        return $('[data-testid="account-settings-case-data-tab"]')
    }

    // The "New Expense Type" text box (holds at most 50 characters)
    get input () {
        return $('[data-testid="expense-type-panel-input"]')
    }

    // The "Add" button next to it (disabled while the box is empty)
    get addButton () {
        return $('[data-testid="expense-type-panel-add-button"]')
    }

    // An expense type in the list, found by its name
    rowWithName (name) {
        return $(`span[title="${name}"]`)
    }

    // Every row with that name (to check for duplicates)
    rowsWithName (name) {
        return $$(`span[title="${name}"]`)
    }

    // The X button that removes that expense type
    removeButtonFor (name) {
        return $(`[data-testid="case-data-type-${name}"]`)
    }

    // ---------- Actions ----------

    // Go to Account Settings > Case Data Types
    async open () {
        await this.settingsNav.click()
        await this.caseDataTab.click()
    }

    // Type a name and click "Add"
    async add (name) {
        await this.input.setValue(name)
        await this.addButton.click()
    }

    // The X button only shows when the mouse is over the row,
    // so hover first, then click it
    async remove (name) {
        await this.rowWithName(name).moveTo()
        await this.removeButtonFor(name).click()
    }

    // Reload the page and go back to the Case Data Types tab
    async reload () {
        await browser.refresh()
        await this.caseDataTab.click()
    }
}

export default new ExpenseTypes()
