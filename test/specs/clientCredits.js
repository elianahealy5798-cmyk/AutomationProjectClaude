import { expect } from '@wdio/globals'
import Common from '../pageobjects/common.js'
import ClientCredits from '../pageobjects/clientCredits.js'

// Test IDs (CR-01 ...) match the test case table in the test plan.
// Credits can't be deleted, so this spec makes its own client and deletes it
// (with its credits) at the end.
describe('Client credits', () => {
    const clientName = `Test client ${Common.uniqueId()}`
    const firstDescription = `Test credit ${Common.uniqueId()}`
    const firstOfMonth = Common.firstOfThisMonth()

    before(async () => {
        await Common.logIn()
        await ClientCredits.createClient(clientName)
        await expect(Common.toast('Party Created')).toBeDisplayed()
        await Common.dismissToasts()
        await ClientCredits.openCredits(clientName)
    })

    after(async () => {
        await Common.dismissToasts()
        await ClientCredits.deleteClient(clientName)
        await expect(Common.toast('Party Deleted')).toBeDisplayed()
    })

    it('CR-01 a new client starts with $0.00 everywhere and no credits', async () => {
        await expect(ClientCredits.totalIssued).toHaveText('$0.00')
        await expect(ClientCredits.totalRedeemed).toHaveText('$0.00')
        await expect(ClientCredits.availableBalance).toHaveText('$0.00')
        await expect(ClientCredits.creditRows).toBeElementsArrayOfSize(0)
    })

    it('CR-02 Add Credit opens the dialog with today\'s date and empty fields', async () => {
        await ClientCredits.addCreditButton.click()
        await expect(ClientCredits.dialog).toBeDisplayed()
        await expect(ClientCredits.dateInput).toHaveValue(Common.asInputDate(new Date()))
        await expect(ClientCredits.amountInput).toHaveValue('0.00')
        await expect(ClientCredits.descriptionInput).toHaveValue('')
        await expect(ClientCredits.saveCreditButton).toBeDisabled()
    })

    // Amounts that must be rejected with an error message
    for (const badAmount of ['0', '-5', 'abc', ' ']) {
        it(`CR-03 rejects the amount "${badAmount}"`, async () => {
            await ClientCredits.typeAmount(badAmount)
            await expect(ClientCredits.amountError).toHaveText('Amount must be greater than 0.')
            await expect(ClientCredits.saveCreditButton).toBeDisabled()
        })
    }

    it('CR-04 rounds an amount to 2 decimal places', async () => {
        await ClientCredits.typeAmount('12.345')
        await expect(ClientCredits.amountInput).toHaveValue('12.35')
        await expect(ClientCredits.saveCreditButton).toBeEnabled()
    })

    it('CR-05 formats a large amount with commas', async () => {
        await ClientCredits.typeAmount('99999999999')
        await expect(ClientCredits.amountInput).toHaveValue('99,999,999,999.00')
    })

    it('CR-06 Cancel closes the dialog without adding a credit', async () => {
        await ClientCredits.cancelButton.click()
        await expect(ClientCredits.dialog).not.toBeExisting()
        await expect(ClientCredits.creditRows).toBeElementsArrayOfSize(0)
        await expect(ClientCredits.availableBalance).toHaveText('$0.00')
    })

    it('CR-07 adds a credit with a description', async () => {
        await ClientCredits.addCredit({ amount: '25.50', description: firstDescription })
        await expect(Common.toast('Credit Added')).toHaveText(
            expect.stringContaining(`A credit of $25.50 was added to ${clientName}.`))
        await expect(ClientCredits.dialog).not.toBeExisting()
        await Common.dismissToasts()
    })

    it('CR-08 the new credit shows in the table with the right values', async () => {
        await expect(ClientCredits.creditRows).toBeElementsArrayOfSize(1)
        const row = ClientCredits.creditRows[0]
        await expect(row).toHaveText(expect.stringContaining(Common.asTableDate(new Date())))
        await expect(row).toHaveText(expect.stringContaining(firstDescription))
        await expect(row).toHaveText(expect.stringContaining('$25.50'))
    })

    it('CR-09 totals go up by the credit amount', async () => {
        await expect(ClientCredits.totalIssued).toHaveText('$25.50')
        await expect(ClientCredits.totalRedeemed).toHaveText('$0.00')
        await expect(ClientCredits.availableBalance).toHaveText('$25.50')
    })

    it('CR-10 adds a second credit with a picked date and no description', async () => {
        await ClientCredits.addCredit({ amount: '10', date: Common.calendarDay(firstOfMonth) })
        await expect(Common.toast('Credit Added')).toHaveText(expect.stringContaining('$10.00'))
        await Common.dismissToasts()
        await expect(ClientCredits.creditRows).toBeElementsArrayOfSize(2)
        const dates = await ClientCredits.creditRows.map((row) => row.getText())
        expect(dates.join('\n')).toContain(Common.asTableDate(firstOfMonth))
    })

    it('CR-11 totals add up both credits', async () => {
        await expect(ClientCredits.totalIssued).toHaveText('$35.50')
        await expect(ClientCredits.availableBalance).toHaveText('$35.50')
    })

    it('CR-12 credits are still there after leaving and reopening the client', async () => {
        await ClientCredits.backToClientsLink.click()
        await ClientCredits.openCredits(clientName)
        await expect(ClientCredits.creditRows).toBeElementsArrayOfSize(2)
        await expect(ClientCredits.availableBalance).toHaveText('$35.50')
    })
})
