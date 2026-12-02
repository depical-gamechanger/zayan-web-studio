# ZAYAN WEB STUDIO — Simple Client Chat

A small frontend-only customer messaging demo built with HTML, CSS and vanilla JavaScript.

## Run it
1. Extract `zayan-web-studio.zip`.
2. Open the `zayan-web-studio` folder.
3. Double-click `index.html` to open it in a browser.
4. Select **Start a Conversation** to create a customer account.

## Admin login
On the shared login screen, enter any email address and use this exact password:

`zayanking`

The admin inbox opens. Keep the password lowercase.

## How to test the chat
- Create a normal customer account and send a message.
- Log out.
- Login again using the admin password to view the inbox and reply.
- Log out and login as the customer to see the reply.

## Important limitations
This is a local demo. Accounts and messages are saved in the browser's LocalStorage on the current device/browser only. They do **not** sync between a customer's phone and your laptop, and another person cannot message your local copy over the internet. To receive real messages from customers remotely, the site needs a shared online database or messaging service.

The admin password and customer passwords are stored in browser-side code/storage for demonstration. This is **not secure authentication** and must not be used for real private customer data or deployed as a production messaging service.

## Files
- `index.html` — page structure
- `style.css` — design and responsive layout
- `app.js` — login, signup and chat behavior
- `storage.js` — LocalStorage helpers
- `README.md` — these instructions
