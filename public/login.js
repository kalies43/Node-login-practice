const FORM = document.getElementById("login-form")
const MSG = document.getElementById("message")


FORM.addEventListener('submit', async (event) => {
	event.preventDefault()

	const formData = new FormData(FORM)
	const jsonPayload = JSON.stringify(Object.fromEntries(formData.entries()))
	const submitButton = document.getElementById('submit-btn')

	submitButton.disabled = true

	try {
		const response = await fetch('/api/login', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Accept': 'application/json'
			},
			body: jsonPayload
		})

		const result = await response.json()
		if (!response.ok) {
			throw new Error(result.message || `Request failed (${response.status})`)
		}

		MSG.textContent = result.message
		MSG.classList.remove('error', 'success')
		MSG.classList.add('success')
		console.log('Success:', result)
	} catch (error) {
		MSG.textContent = error.message
		MSG.classList.remove('error', 'success')
		MSG.classList.add('error')
		console.error('Error:', error)
	} finally {
		submitButton.disabled = false
	}
})

// TODO(Phase 6): login.js  (state: sends the request and logs the result; nothing shown in the page yet)
//
// [x] 1. Add try / catch / finally back around the fetch (with the closing catch this time).
//        catch handles: server down (fetch rejects) and a body that isn't JSON.
// [x] 2. Check the status BEFORE parsing the body, or guard response.json() so a
//        non-JSON reply can't throw. Decide what the page shows if parsing fails.
// [x] 3. Show messages in #message instead of console only:
//        - textContent, not innerHTML
//        - remove the old "error"/"success" class before adding the new one
// [ ] 4. Make every server branch reply with res.json({ message: ... }): login and
//        register routes, both 415 guards, every 500 catch, and decide about the 404
//        handler. Make the login and register 500 messages match.
// [x] 5. Disable the submit button while the request runs; re-enable it in finally.
// [ ] 6. After success: show a message or go to a placeholder page (not protected
//        until Phase 7. Note that in the Learning Log).
// [ ] 7. Never log jsonPayload or the password. Remove leftover console.logs.
//
// TODO(Phase 6): register.js
// [ ] 8. Create public/register.js, link it with defer from register.html.
// [ ] 9. Same flow as login. Messages for 201, 409, 422, 415, 500.
// [ ] 10. Test server rules with curl; the browser's minlength/maxlength/pattern block
//         most bad input before it is sent.
//
// TEST (write the expected result first):
// [ ] Right credentials -> success message, button comes back
// [ ] Wrong password -> error message in the error style
// [ ] Stop the server, submit -> friendly message, button comes back
// [ ] Double-click submit -> only one request in the Network tab
// [ ] Register: new user (201), taken username (409)
//
// DONE
// [ ] Phase 6 reflection: if the frontend validation is removed, is the app still safe?
// [ ] Update README tracker + Learning Log, commit