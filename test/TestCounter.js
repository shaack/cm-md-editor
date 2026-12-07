/**
 * Author and copyright: Stefan Haack (https://shaack.com)
 * Repository: https://github.com/shaack/cm-md-editor
 * License: MIT, see file 'LICENSE'
 */

import {describe, it, assert} from "../node_modules/teevi/src/teevi.js"
import {makeEditor as makeHarnessEditor} from "./EditorHarness.js"

// The harness seeds the value after construction, in real use the textarea holds it before;
// repaint once so the counter starts from the seed value.
function makeEditor(value, selStart, selEnd, props) {
    const result = makeHarnessEditor(value, selStart, selEnd, props)
    result.editor.updateHighlight()
    return result
}

function typeText(textarea, value) {
    textarea.value = value
    textarea.dispatchEvent(new Event("input", {bubbles: true}))
}

describe("TestCounter", () => {

    it("should show no counter without maxLength", () => {
        const {editor, container} = makeEditor("abc")
        assert.equal(editor.counterElement, undefined)
        assert.equal(container.querySelector(".mde-counter"), null)
    })

    it("should show used and maximum characters", () => {
        const {editor} = makeEditor("hello", 0, 0, {maxLength: 10, counterLocale: "en"})
        assert.equal(editor.counterElement.textContent, "5 / 10")
    })

    it("should format the numbers with the locale", () => {
        const {editor} = makeEditor("x".repeat(12345), 0, 0, {maxLength: 50000, counterLocale: "de"})
        assert.equal(editor.counterElement.textContent, "12.345 / 50.000")
    })

    it("should count a line break as one character", () => {
        const {editor} = makeEditor("a\nb", 0, 0, {maxLength: 10, counterLocale: "en"})
        assert.equal(editor.counterElement.textContent, "3 / 10")
    })

    it("should update on input", () => {
        const {editor, textarea} = makeEditor("", 0, 0, {maxLength: 10, counterLocale: "en"})
        typeText(textarea, "abcd")
        assert.equal(editor.counterElement.textContent, "4 / 10")
    })

    it("should update after a programmatic change and updateHighlight", () => {
        const {editor, textarea} = makeEditor("", 0, 0, {maxLength: 10, counterLocale: "en"})
        textarea.value = "abcdef"
        editor.updateHighlight()
        assert.equal(editor.counterElement.textContent, "6 / 10")
    })

    it("should not mark a text of exactly maxLength", () => {
        const {editor} = makeEditor("x".repeat(10), 0, 0, {maxLength: 10, counterLocale: "en"})
        assert.false(editor.counterElement.classList.contains("mde-counter-exceeded"))
        assert.equal(editor.counterAnnouncer.textContent, "")
    })

    it("should mark and announce a text longer than maxLength", () => {
        const {editor, textarea} = makeEditor("x".repeat(10), 0, 0, {
            maxLength: 10, counterLocale: "en", counterExceededText: "Over {max}."
        })
        typeText(textarea, "x".repeat(11))
        assert.true(editor.counterElement.classList.contains("mde-counter-exceeded"))
        assert.equal(editor.counterElement.style.color, "rgb(220, 53, 69)")
        assert.equal(editor.counterAnnouncer.textContent, "Over 10.")
    })

    it("should clear the mark when the text gets short enough again", () => {
        const {editor, textarea} = makeEditor("x".repeat(11), 0, 0, {maxLength: 10, counterLocale: "en"})
        assert.true(editor.counterElement.classList.contains("mde-counter-exceeded"))
        typeText(textarea, "x".repeat(9))
        assert.false(editor.counterElement.classList.contains("mde-counter-exceeded"))
        assert.equal(editor.counterElement.style.color, "")
        assert.equal(editor.counterAnnouncer.textContent, "")
    })

    it("should link the counter to the textarea with aria-describedby", () => {
        const {editor, textarea} = makeEditor("", 0, 0, {maxLength: 10})
        const describedBy = textarea.getAttribute("aria-describedby").split(" ")
        assert.true(describedBy.includes(editor.counterElement.id))
        assert.equal(editor.counterAnnouncer.getAttribute("role"), "status")
    })

    it("should not cut off text over the limit", () => {
        const {textarea} = makeEditor("", 0, 0, {maxLength: 5})
        typeText(textarea, "abcdefgh")
        assert.equal(textarea.value, "abcdefgh")
        assert.equal(textarea.getAttribute("maxlength"), null)
    })
})
