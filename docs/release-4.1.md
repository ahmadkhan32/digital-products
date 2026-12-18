# Urbannexcart 4.1 integration

This release brings the responsive sidebar, password recovery, private quote selection, and AdSense ownership metadata into the newer Urbannexcart repository. It uses the existing registration and database model.

- Explore Marketplace, Demo library, requests, tools, blog, orders, saved items, and account pages from the sidebar. The mobile drawer supports keyboard dismissal.
- Verified email and password accounts can request a recovery code when the existing Resend sender is configured. Password resets invalidate the current session.
- Request authors can select a proposal. The public request board shows the proposal count, and proposal details are available to the requester, the seller who submitted the proposal, and authorized administrators.
- Set ADSENSE_CLIENT in Vercel to publish the AdSense ownership tag and ads.txt. Follow the existing article ad setup instructions in the README.

The existing Supabase migration is [db/supabase.sql](../db/supabase.sql). The [README](../README.md) describes import, reconciliation, and cutover. The release does not run a hosted migration or change the deployment's database settings.

Local PHP defaults to port 8081. Use WARIS_PHP_LOCAL_PORT with LOCAL_PHP=1 for another loopback port.
