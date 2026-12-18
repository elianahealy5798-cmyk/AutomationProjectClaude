import { $, $$, browser } from '@wdio/globals'
import LoginPage from './login.js'
import MyLogin from './mylogin.js'

// Helpers that every spec uses: logging in, pop-up messages (toasts) and the date picker.
class Common {
    // ---------- Login ----------

    // Log in and wait until the app has loaded.
    // The app sometimes gets stuck on a loading spinner after login;
    // refreshing the page fixes it, so we try that once.
    async logIn () {
        await LoginPage.go()
        await LoginPage.login(MyLogin.username, MyLogin.password)
        try {
            await LoginPage.logoutLink.waitForDisplayed({ timeout: 15000 })
        } catch {
            await browser.refresh()
            await LoginPage.logoutLink.waitForDisplayed({ timeout: 15000 })
        }
    }

    // ---------- Toasts (the pop-up messages in the corner) ----------

    // The whole toast whose title matches, e.g. toast('Credit Added').
    // Its text includes the title and the message under it.
    toast (title) {
        return $(`.fui-ToastTitle=${title}`).parentElement()
    }

    // Wait for a toast to show up and return its title ('' if none shows in 5 seconds).
    // Used to check the app did NOT show the wrong message.
    async newestToastTitle () {
        const title = $('.fui-ToastTitle')
        const shown = await title.waitForDisplayed({ timeout: 5000 }).then(() => true, () => false)
        return shown ? title.getText() : ''
    }

    // Close every open toast. Toasts can cover buttons and stack up,
    // so specs call this after checking one.
    async dismissToasts () {
        for (const button of await $$('button=Dismiss')) {
            await button.click().catch(() => {}) // it may have closed by itself already
        }
        await browser.waitUntil(async () => (await $$('.fui-ToastTitle').length) === 0)
    }

    // ---------- Typing ----------

    // Empty a box, type new text, then press Tab so the app checks the value.
    // (setValue doesn't fully clear the app's money boxes, so we select all and delete.)
    async clearTypeAndLeave (input, text) {
        await input.click()
        await browser.keys([process.platform === 'darwin' ? 'Meta' : 'Control', 'a'])
        await browser.keys('Backspace')
        if (text) await input.addValue(text)
        await browser.keys('Tab')
    }

    // ---------- Dates ----------

    // A different number every run, used to make names unique
    uniqueId () {
        return Date.now()
    }

    // The 1st day of the current month (always in the past or today, and
    // always visible when the date picker opens)
    firstOfThisMonth () {
        const now = new Date()
        return new Date(now.getFullYear(), now.getMonth(), 1)
    }

    // A day button inside the open date picker, e.g. "1, December, 2026"
    calendarDay (date) {
        const month = date.toLocaleString('en-US', { month: 'long' })
        return $(`button[aria-label="${date.getDate()}, ${month}, ${date.getFullYear()}"]`)
    }

    // How date boxes show a date: "Tue Dec 01 2026"
    asInputDate (date) {
        return date.toDateString()
    }

    // How tables show a date: "12/1/2026" (no leading zeros)
    asTableDate (date) {
        return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`
    }
}

export default new Common()
