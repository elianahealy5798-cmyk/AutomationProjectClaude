import { expect } from '@wdio/globals'
import Common from '../pageobjects/common.js'
import ExpenseTypes from '../pageobjects/expenseTypes.js'

// Test IDs (ET-01 ...) match the test case table in the test plan.
describe('Expense types in Account Settings', () => {
    // A different name every run, so it never clashes with an old one
    const expenseName = `Test expense ${Common.uniqueId()}`

    before(async () => {
        await Common.logIn()
        await ExpenseTypes.open()
    })

    // If a test fails halfway, still remove the test expense type
    after(async () => {
        if (await ExpenseTypes.rowWithName(expenseName).isExisting()) {
            await Common.dismissToasts()
            await ExpenseTypes.remove(expenseName)
        }
    })

    it('ET-01 Add button is disabled when the box is empty', async () => {
        await expect(ExpenseTypes.input).toHaveValue('')
        await expect(ExpenseTypes.addButton).toBeDisabled()
    })

    it('ET-02 Add button stays disabled for a name of only spaces', async () => {
        await ExpenseTypes.input.setValue('    ')
        await expect(ExpenseTypes.addButton).toBeDisabled()
    })

    it('ET-03 box stops at 50 characters', async () => {
        await ExpenseTypes.input.setValue('x'.repeat(60))
        await expect(ExpenseTypes.input).toHaveValue('x'.repeat(50))
    })

    it('ET-04 creates a new expense type', async () => {
        await ExpenseTypes.add(expenseName)
        await expect(Common.toast('Expense Type Added')).toHaveText(expect.stringContaining(expenseName))
        await expect(ExpenseTypes.rowWithName(expenseName)).toBeDisplayed()
        await expect(ExpenseTypes.input).toHaveValue('')
        await Common.dismissToasts()
    })

    it('ET-05 new expense type is still there after reloading', async () => {
        await ExpenseTypes.reload()
        await expect(ExpenseTypes.rowWithName(expenseName)).toBeDisplayed()
    })

    it('ET-06 adding the same name again does not make a second one', async () => {
        await ExpenseTypes.add(expenseName)
        await Common.dismissToasts()
        await ExpenseTypes.reload()
        await expect(ExpenseTypes.rowsWithName(expenseName)).toBeElementsArrayOfSize(1)
    })

    it('ET-07 removes the expense type', async () => {
        await ExpenseTypes.remove(expenseName)
        await expect(Common.toast('Expense Type Removed')).toHaveText(expect.stringContaining(expenseName))
        await expect(ExpenseTypes.rowWithName(expenseName)).not.toBeExisting()
        await Common.dismissToasts()
    })

    it('ET-08 removed expense type stays gone after reloading', async () => {
        await ExpenseTypes.reload()
        await expect(ExpenseTypes.rowWithName(expenseName)).not.toBeExisting()
    })

    // These fail on purpose until the app is fixed. See "Known issues" in the test plan.
    describe('Known bugs', () => {
        const dupName = `Test dup ${Common.uniqueId()}`

        after(async () => {
            await Common.dismissToasts()
            if (await ExpenseTypes.rowWithName(dupName).isExisting()) {
                await ExpenseTypes.remove(dupName)
            }
        })

        it('ET-09 adding a duplicate does not say "Expense Type Added"', async () => {
            await ExpenseTypes.add(dupName)
            await Common.dismissToasts()
            await ExpenseTypes.add(dupName)
            expect(await Common.newestToastTitle()).not.toBe('Expense Type Added')
        })
    })
})
