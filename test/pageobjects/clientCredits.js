import { $, $$ } from '@wdio/globals'
import Common from './common.js'

// Clients > edit a client > "Credits" tab, and the "Add Party Credit" dialog.
// The spec makes its own client to test on, so these also cover creating
// and deleting a client.
class ClientCredits {
    // ---------- Clients list ----------

    // Left menu button that opens the Clients list
    get clientsNav () {
        return $('[data-testid="vert-nav-clients-parties"]')
    }

    get searchBox () {
        return $('input[placeholder="Search Clients/3rd Parties..."]')
    }

    // "Create" button above the clients list, and the fields in its dialog
    get createClientButton () {
        return $('button=Create')
    }

    get newClientNameInput () {
        return $('[data-testid="party-dialog-name-input"]')
    }

    get newClientSaveButton () {
        return $('[data-testid="party-dialog-create-button"]')
    }

    // The "Clients/Parties" link at the top of the edit page (goes back to the list)
    get backToClientsLink () {
        return $('button=Clients/Parties')
    }

    // Items in a row's "More items" menu
    get menuEdit () {
        return $('[data-testid="custom-data-table-context-menu-item-Edit"]')
    }

    get menuDelete () {
        return $('[data-testid="custom-data-table-context-menu-item-Delete"]')
    }

    // "Yes" in the "Are you sure?" dialog
    get confirmYesButton () {
        return $('[data-testid="confirmation-dialog-confirm-button"]')
    }

    // A client's name in the list
    clientName (name) {
        return $(`span[title="${name}"]`)
    }

    // ---------- Credits tab ----------

    get creditsTab () {
        return $('[data-testid="edit-party-tab-credits"]')
    }

    get addCreditButton () {
        return $('[data-testid="party-credits-add-button"]')
    }

    // The totals at the top of the Credits tab
    get totalIssued () {
        return $('span=Total Issued').parentElement().nextElement()
    }

    get totalRedeemed () {
        return $('span=Total Redeemed').nextElement()
    }

    get availableBalance () {
        return $('span=Available Balance').nextElement()
    }

    // Every row in the credits table (the header row is not included)
    get creditRows () {
        return $$('[role=grid] [role=row]:has([role=gridcell])')
    }

    // ---------- "Add Party Credit" dialog ----------

    get dialog () {
        return $('[role=dialog]')
    }

    get dateInput () {
        return $('[data-testid="add-party-credit-date-picker"]')
    }

    get amountInput () {
        return $('[data-testid="add-party-credit-amount-input"]')
    }

    get descriptionInput () {
        return $('[data-testid="add-party-credit-description-input"]')
    }

    get saveCreditButton () {
        return $('[data-testid="add-party-credit-submit-button"]')
    }

    get cancelButton () {
        return $('[data-testid="add-party-credit-cancel-button"]')
    }

    // The red error message under the Amount box
    get amountError () {
        return $('[role=dialog] [role=alert]')
    }

    // ---------- Actions ----------

    // Find a client's row in the list by searching for its name
    async findClientRow (name) {
        await this.clientsNav.click()
        await this.searchBox.setValue(name)
        await this.clientName(name).waitForDisplayed()
        return $$('[role=row]').find(async (row) => (await row.getText()).includes(name))
    }

    // Make a new client with only a name
    async createClient (name) {
        await this.clientsNav.click()
        await this.createClientButton.click()
        await this.newClientNameInput.setValue(name)
        await this.newClientSaveButton.click()
    }

    // Open the client's edit page, then its Credits tab
    async openCredits (name) {
        const row = await this.findClientRow(name)
        await row.$('button[aria-label="More items"]').click()
        await this.menuEdit.click()
        await this.creditsTab.click()
    }

    // Delete the client (answers "Yes" to the confirm dialog)
    async deleteClient (name) {
        const row = await this.findClientRow(name)
        await row.$('button[aria-label="More items"]').click()
        await this.menuDelete.click()
        await this.confirmYesButton.click()
    }

    // Replace what's in the Amount box, then click away so it validates
    async typeAmount (amount) {
        await Common.clearTypeAndLeave(this.amountInput, amount)
    }

    // Fill in the dialog and save it. date and description are optional.
    async addCredit ({ amount, description, date }) {
        await this.addCreditButton.click()
        if (date) {
            await this.dateInput.click()
            await date.click() // a day button from Common.calendarDay()
        }
        await this.amountInput.setValue(amount)
        if (description) {
            await this.descriptionInput.setValue(description)
        }
        await this.saveCreditButton.click()
    }
}

export default new ClientCredits()
