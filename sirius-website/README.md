# Sirius Financial Solutions website

## Put it online
You need a free Cloudflare account and Node.js 22 or newer (nodejs.org). Open a terminal in this folder:

    npm install
    npx wrangler login
    npm run deploy
    npx wrangler secret put ADMIN_PASSWORD

`login` opens your browser. `deploy` creates the site and its private database, then prints your web address.
The last command asks you to choose the password for your inbox. Use a long, unique one.

Do not drag only the `public` folder into Cloudflare: the pages would show, but the forms would not work.

## Your inbox
Go to `your-address/admin` and enter that password. Service requests, messages and testimonials arrive here.
Testimonials and comments appear on the site only after you press Approve. There are no email alerts yet, so check it regularly.

## Change the words
Edit `content.mjs`, then run `npm run deploy`. Set `draft: false` (or `contactDraft: false`) to remove a "Draft" tag.
The privacy page text is in `build.mjs`. Review it, and change `head('Privacy','',true)` to `false` to remove its tag.
For your photo, put the picture in `public` and write its file name after `photo:`.
To use a screenshot for a project, put it in `public` and change that project's `image` and `alt`.

## Use your own domain
In Cloudflare: Workers & Pages > sirius-financial-solutions > Settings > Domains & Routes > Add > Custom domain.

## Try it on your computer
Create a file named `.dev.vars` containing `ADMIN_PASSWORD=anything`, then run `npm run dev`.
