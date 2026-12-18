import { expect } from '@wdio/globals'
import Common from '../pageobjects/common.js'
import ExpenseTypes from '../pageobjects/expenseTypes.js'
import CaseExpenses from '../pageobjects/caseExpenses.js'

// Test IDs (EX-01 ...) match the test case table in the test plan.
// An expense needs an expense type, so this spec makes one first (in Account
// Settings) and removes it, and the expenses it adds, at the end.
describe('Case expenses (Time Tracking > Expenses > Add Expense)', () => {
    const id = Common.uniqueId()
    const typeName = `Test type ${id}`
    const firstDescription = `Test expense A ${id}`
    const secondDescription = `Test expense B ${id}`
    const firstOfMonth = Common.firstOfThisMonth()
    let startingTotal // the case may already have expenses, so remember the total

    // "$1,234.50" -> 1234.5
    const money = (text) => Number(text.replace(/[^0-9.]/g, ''))

    before(async () => {
        await Common.logIn()
        await ExpenseTypes.open()
        await ExpenseTypes.add(typeName)
        await expect(ExpenseTypes.rowWithName(typeName)).toBeDisplayed()
        await Common.dismissToasts()
        await CaseExpenses.openFirstCaseExpenses()
        startingTotal = money(await CaseExpenses.totalExpenses.getText())
    })

    // Clean up anything this spec made, even if a test failed
    after(async () => {
        await Common.dismissToasts()
        for (const description of [firstDescription, secondDescription]) {
            if (await CaseExpenses.rowFor(description)) {
                await CaseExpenses.deleteExpense(description)
                await Common.dismissToasts()
            }
        }
        await ExpenseTypes.open()
        await ExpenseTypes.remove(typeName)
    })

    it('EX-01 Add Expense opens the dialog with the right starting values', async () => {
        await CaseExpenses.addExpenseButton.click()
        await expect(CaseExpenses.dialog).toBeDisplayed()
        await expect(CaseExpenses.dateInput).toHaveValue(Common.asInputDate(new Date()))
        await expect(CaseExpenses.typeDropdown).toHaveValue('')
        await expect(CaseExpenses.descriptionInput).toHaveValue('')
        await expect(CaseExpenses.descriptionCounter).toHaveText('0 / 200')
        await expect(CaseExpenses.recoverableCheckbox).toBeSelected()
        await expect(CaseExpenses.attachmentName).toHaveValue('')
        await expect(CaseExpenses.amountInput).toHaveValue('')
        await expect(CaseExpenses.saveExpenseButton).toBeDisabled()
    })

    it('EX-02 Expense Type list includes the type made in Account Settings', async () => {
        expect(await CaseExpenses.typeNames()).toContain(typeName)
    })

    it('EX-03 shows "required" errors when Description and Amount are emptied', async () => {
        // the errors only show once you've typed in a box and cleared it
        await CaseExpenses.typeAndLeave(CaseExpenses.descriptionInput, 'x')
        await CaseExpenses.typeAndLeave(CaseExpenses.descriptionInput, '')
        await CaseExpenses.typeAndLeave(CaseExpenses.amountInput, '1')
        await CaseExpenses.typeAndLeave(CaseExpenses.amountInput, '')
        const errors = await CaseExpenses.errorMessages()
        expect(errors).toContain('Description is a required field.')
        expect(errors).toContain('Amount is a required field.')
    })

    it('EX-04 Add stays disabled until type, description and amount are all filled', async () => {
        await CaseExpenses.pickType(typeName)
        await expect(CaseExpenses.saveExpenseButton).toBeDisabled()
        await CaseExpenses.typeAndLeave(CaseExpenses.descriptionInput, 'Some description')
        await expect(CaseExpenses.saveExpenseButton).toBeDisabled()
        await CaseExpenses.typeAndLeave(CaseExpenses.amountInput, '5')
        await expect(CaseExpenses.saveExpenseButton).toBeEnabled()
    })

    it('EX-05 Description stops at 200 characters and counts them', async () => {
        await CaseExpenses.typeAndLeave(CaseExpenses.descriptionInput, 'd'.repeat(210))
        await expect(CaseExpenses.descriptionInput).toHaveValue('d'.repeat(200))
        await expect(CaseExpenses.descriptionCounter).toHaveText('200 / 200')
    })

    it('EX-06 rejects a negative amount', async () => {
        await CaseExpenses.typeAndLeave(CaseExpenses.amountInput, '-3')
        expect(await CaseExpenses.errorMessages()).toContain('Contains invalid characters')
        await expect(CaseExpenses.saveExpenseButton).toBeDisabled()
    })

    it('EX-07 rejects letters in the amount', async () => {
        await CaseExpenses.typeAndLeave(CaseExpenses.amountInput, 'abc')
        await expect(CaseExpenses.amountInput).toHaveValue('')
        expect(await CaseExpenses.errorMessages()).toContain('Amount is a required field.')
        await expect(CaseExpenses.saveExpenseButton).toBeDisabled()
    })

    it('EX-08 rounds an amount to 2 decimal places', async () => {
        await CaseExpenses.typeAndLeave(CaseExpenses.amountInput, '12.345')
        await expect(CaseExpenses.amountInput).toHaveValue('12.35')
    })

    it('EX-09 shows the name of an attached file', async () => {
        await CaseExpenses.attach('receipt.txt')
        await expect(CaseExpenses.attachmentName).toHaveValue('receipt.txt')
    })

    it('EX-10 Cancel closes the dialog without adding an expense', async () => {
        await CaseExpenses.cancelButton.click()
        await expect(CaseExpenses.dialog).not.toBeExisting()
        expect(money(await CaseExpenses.totalExpenses.getText())).toBe(startingTotal)
    })

    it('EX-11 adds an expense with every field filled in', async () => {
        await CaseExpenses.addExpense({
            type: typeName,
            description: firstDescription,
            amount: '15',
            date: Common.calendarDay(firstOfMonth),
            recoverable: false,
            attachment: 'receipt.txt',
        })
        await expect(CaseExpenses.dialog).not.toBeExisting()
        await Common.dismissToasts()
    })

    it('EX-12 the new expense shows in the table with the right values', async () => {
        const cells = await CaseExpenses.rowCells(firstDescription)
        // [checkbox, date, type, description, user, recoverable, amount, invoiced, buttons]
        expect(cells[1]).toBe(Common.asTableDate(firstOfMonth))
        expect(cells[2]).toBe(typeName)
        expect(cells[3]).toBe(firstDescription)
        expect(cells[6]).toBe('$15.00')
        expect(await CaseExpenses.rowIsRecoverable(firstDescription)).toBe(false)
    })

    it('EX-13 Total Expenses goes up by the amount', async () => {
        await expect(CaseExpenses.totalExpenses).toHaveText(
            expect.stringContaining((startingTotal + 15).toFixed(2)))
    })

    it('EX-14 adds a second expense using the defaults (today, recoverable)', async () => {
        await CaseExpenses.addExpense({ type: typeName, description: secondDescription, amount: '4.50' })
        await expect(CaseExpenses.dialog).not.toBeExisting()
        await Common.dismissToasts()
        const cells = await CaseExpenses.rowCells(secondDescription)
        expect(cells[1]).toBe(Common.asTableDate(new Date()))
        expect(await CaseExpenses.rowIsRecoverable(secondDescription)).toBe(true)
        await expect(CaseExpenses.totalExpenses).toHaveText(
            expect.stringContaining((startingTotal + 19.5).toFixed(2)))
    })

    it('EX-15 expenses are still there after reloading', async () => {
        await CaseExpenses.reload()
        expect(await CaseExpenses.rowFor(firstDescription)).toBeTruthy()
        expect(await CaseExpenses.rowFor(secondDescription)).toBeTruthy()
    })

    it('EX-16 deleting an expense removes it and lowers the total', async () => {
        await CaseExpenses.deleteExpense(secondDescription)
        await expect(Common.toast('Case Expense Deleted')).toBeDisplayed()
        await Common.dismissToasts()
        expect(await CaseExpenses.rowFor(secondDescription)).toBeFalsy()
        await expect(CaseExpenses.totalExpenses).toHaveText(
            expect.stringContaining((startingTotal + 15).toFixed(2)))
    })

    // These fail on purpose until the app is fixed. See "Known issues" in the test plan.
    describe('Known bugs', () => {
        it('EX-17 adding an expense does not say "Expense Updated"', async () => {
            await CaseExpenses.addExpense({ type: typeName, description: secondDescription, amount: '1' })
            expect(await Common.newestToastTitle()).not.toBe('Expense Updated')
        })
    })
})
