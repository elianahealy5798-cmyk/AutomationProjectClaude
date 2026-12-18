import { $, $$, browser } from '@wdio/globals'
import path from 'node:path'
import Common from './common.js'

// A case > "Time Tracking" tab > "Expenses", and the "Add Case Expense" dialog.
class CaseExpenses {
    // ---------- Getting there ----------

    get casesNav () {
        return $('[data-testid="vert-nav-cases"]')
    }

    get caseLinks () {
        return $$('button.fui-Link')
    }

    get timeTrackingTab () {
        return $('aria/Time Tracking')
    }

    get expensesTab () {
        return $('[data-testid="tab-templates-expenses"]')
    }

    // ---------- Expenses list ----------

    get addExpenseButton () {
        return $('[data-testid="case-expenses-add-expense-button"]')
    }

    // The "Total Expenses: $15.00" text above the table
    get totalExpenses () {
        return $('span*=Total Expenses:')
    }

    // Items in a row's "More items" menu, and "Yes" in the confirm dialog
    get menuDelete () {
        return $('[data-testid="custom-data-table-context-menu-item-Delete"]')
    }

    get confirmYesButton () {
        return $('[data-testid="confirmation-dialog-confirm-button"]')
    }

    // ---------- "Add Case Expense" dialog ----------

    get dialog () {
        return $('[role=dialog]')
    }

    get dateInput () {
        return $('[data-testid="expense-dialog-date-picker"]')
    }

    get typeDropdown () {
        return $('[data-testid="expense-dialog-expense-type-combobox"]')
    }

    // The choices shown when the Expense Type dropdown is open
    get typeOptions () {
        return $$('[role=option]')
    }

    // Holds at most 200 characters
    get descriptionInput () {
        return $('[data-testid="expense-dialog-description-input"]')
    }

    // The character counter under Description, e.g. "5 / 200"
    get descriptionCounter () {
        return $('div*=/ 200')
    }

    get recoverableCheckbox () {
        return $('[data-testid="expense-dialog-recoverable-checkbox"]')
    }

    // The hidden file picker, and the box that shows the chosen file's name
    get fileInput () {
        return $('[role=dialog] input[type=file]')
    }

    get attachmentName () {
        return $('[data-testid="expense-dialog-attachment-input"]')
    }

    get amountInput () {
        return $('[data-testid="expense-dialog-amount-input"]')
    }

    get saveExpenseButton () {
        return $('[data-testid="expense-dialog-add-button"]')
    }

    get cancelButton () {
        return $('[data-testid="expense-dialog-cancel-button"]')
    }

    // ---------- Reading the table ----------

    // The table row for an expense, found by its description
    async rowFor (description) {
        return $$('[role=grid] [role=row]').find(async (row) => (await row.getText()).includes(description))
    }

    // Same as rowFor, but waits for the row to show up first (right after adding)
    async waitForRow (description) {
        await browser.waitUntil(async () => Boolean(await this.rowFor(description)),
            { timeoutMsg: `No expense row for "${description}"` })
        return this.rowFor(description)
    }

    // The cells of that row as text:
    // [checkbox, date, type, description, user, recoverable, amount, invoiced, buttons]
    async rowCells (description) {
        const row = await this.waitForRow(description)
        return row.$$('[role=gridcell]').map((cell) => cell.getText())
    }

    // Is the "Recoverable?" box ticked in that row?
    async rowIsRecoverable (description) {
        const row = await this.waitForRow(description)
        const boxes = await row.$$('input[type=checkbox]') // [0] = row select box, [1] = recoverable
        return boxes[1].isSelected()
    }

    // Every red error message in the dialog, as text
    async errorMessages () {
        await browser.waitUntil(async () => (await $$('[role=dialog] [role=alert]').length) > 0)
        return $$('[role=dialog] [role=alert]').map((el) => el.getText())
    }

    // ---------- Actions ----------

    // Open the first case in the list, then Time Tracking > Expenses
    async openFirstCaseExpenses () {
        await this.casesNav.click()
        await this.caseLinks[0].click()
        await this.timeTrackingTab.click()
        await this.expensesTab.click()
    }

    // Reload and go back to Time Tracking > Expenses
    async reload () {
        await browser.refresh()
        await this.timeTrackingTab.click()
        await this.expensesTab.click()
    }

    // Open the Expense Type dropdown and pick one by name
    async pickType (name) {
        await this.typeDropdown.click()
        const option = await this.typeOptions.find(async (o) => (await o.getText()) === name)
        await option.click()
    }

    // The names in the Expense Type dropdown (opens it, reads it, closes it)
    async typeNames () {
        await this.typeDropdown.click()
        const names = await this.typeOptions.map((o) => o.getText())
        await browser.keys('Escape')
        return names
    }

    // Attach a file from test/fixtures
    async attach (fileName) {
        await this.fileInput.addValue(path.resolve('test/fixtures', fileName))
    }

    // Replace what's in a box, then click away so it validates
    async typeAndLeave (input, text) {
        await Common.clearTypeAndLeave(input, text)
    }

    // Fill in the whole dialog and save it.
    // date, recoverable and attachment are optional.
    async addExpense ({ type, description, amount, date, recoverable = true, attachment }) {
        await this.addExpenseButton.click()
        if (date) {
            await this.dateInput.click()
            await date.click() // a day button from Common.calendarDay()
        }
        await this.pickType(type)
        await this.descriptionInput.setValue(description)
        if (!recoverable) {
            await this.recoverableCheckbox.click() // it starts ticked
        }
        if (attachment) {
            await this.attach(attachment)
        }
        await this.amountInput.setValue(amount)
        await this.saveExpenseButton.click()
    }

    // Delete an expense through its "More items" menu
    async deleteExpense (description) {
        const row = await this.rowFor(description)
        await row.$('button[aria-label="More items"]').click()
        await this.menuDelete.click()
        await this.confirmYesButton.click()
    }
}

export default new CaseExpenses()
