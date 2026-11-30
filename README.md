# Design comparison study (hosted version)

A single study page plus two small server functions. Participants' answers are
sent to the server automatically when they finish, so nobody copies a code.

## What's here

- `index.html` – the study page (the screenshots are embedded in it)
- `api/submit.js` – receives one participant's answers and stores them
- `api/results.js` – returns all answers to the results view, behind a key
- `api/_http.js` – shared helper for the two functions
- `package.json` – one dependency, `@vercel/blob`

## Two terms

- **Blob store** – Vercel's file storage. Each participant's answers are saved there as one
  small file. "Private" means only this site's own code can read the files.
- **Results key** – a password you make up. Anyone who has it can open the results page.
  It lives in Vercel's settings as `RESULTS_KEY`, not in the code. Use 12 characters or more.

## Launch steps

### A. GitHub
1. Unzip this folder.
2. Go to github.com/new. Name the repository, choose **Private**, create it.
3. On the empty repository page choose "uploading an existing file". Drag in everything
   inside this folder, including the `api` folder. Commit.

### B. Vercel
4. Go to vercel.com/new. Import the repository (grant Vercel access to it if asked).
   Leave the framework preset as **Other**. Deploy.
5. Open the project's **Storage** tab. Select **Create Storage**, choose **Blob**,
   select **Continue**, set access to **Private**, and connect it to this project.
6. Open **Settings**, then **Environment Variables**. Add `RESULTS_KEY` with your password
   as the value. Save.
7. Open **Deployments**, find the latest one and **Redeploy** it, so the storage and key take effect.

### C. Check it
8. Open `https://<your-site>/#preview` and run through once. Nothing is recorded.
9. Open `https://<your-site>/` and complete a real run. The last screen should say
   "Your answers have been recorded".
10. Open `https://<your-site>/#results`, enter the results key, and confirm that run appears.
    Remove it with the "Remove" button.

Use the production address (the short `.vercel.app` one), not a preview deployment address,
because preview deployments can sit behind a Vercel login.

If step 9 says the answers couldn't be sent, the usual causes are: the Blob store isn't
connected to the project, it was created as public (then add `BLOB_ACCESS` = `public`),
or the project wasn't redeployed after step 5.

## Changing the study

Everything a researcher may want to change is in the `STUDY` block near the top of the
script in `index.html`: the screens, the questions, the pass margin, and `pairsPerPerson`
(set it to 5 to show each person a random five of the six screens). If you change the
screens or questions, raise `version` by one so old and new answers are never mixed.

## What is stored

One JSON file per participant under `responses/<study>/v<version>/`. It holds the slider
values, typed reasons, timings, screen size and a random participant ID. No name, email
or IP address is stored by this code.
