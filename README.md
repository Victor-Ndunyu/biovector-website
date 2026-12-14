# Biovector Innovations
Run `node build.mjs` (Node 22+) to generate the 19 HTML pages, sitemap, robots file and one-page capability PDF under dist. Builds check page links and one H1 per page. No package installation required.

Cloudflare Workers Builds tracks main. Build command: node build.mjs. Deployment: npx wrangler deploy. The Worker configuration is in wrangler.jsonc. Preserve dashboard-managed domains and R2 asset URLs. Roll back through Deployments to a previously verified version if needed.

- build.mjs contains the shared site templates and routes. Edit content/*.json and content/*.html for articles, field photography, services and legal text.
- public/field.css and public/field.js are the active interface. Original root HTML, js and css are retained as migration references only and are not deployed. Do not publish the source directory.
- worker.mjs stores validated POST /api/enquiry requests privately in D1. Review via Cloudflare D1 > biovector-enquiries > Explore Data > enquiries. Cloudflare Email Sending alerts contact@biovectorafrica.com after a successful insert. Alerts include the reference and topic only. Check D1 even if notification delivery fails. Never commit enquiry data.
- Confirm image rights, author credits, organisational history, project outcomes and named partnerships with the business before adding claims.
