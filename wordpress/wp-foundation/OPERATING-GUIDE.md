# WP Foundation · Waris edition

This implementation follows the supplied operating guide. No existing theme files accompanied it. Treat theme.json as the implemented source for colour, scale, type, radius and widths. The files under patterns, templates and parts define available compositions.

## SYSTEM

Use the seven public colour presets and two automatic custom roles. Reading text, links and focus must work on both surfaces. Never rely on colour alone. Keep normal text at 4.5 to 1 or more and essential boundaries at 3 to 1. Keep visible keyboard focus and 44 px standalone controls. Keep headings semantic. Choose display once for a short opening, heading-large for strong sections, heading-medium for normal sections, heading-small for compact headings, lead for an introduction, body for reading and small for secondary details.

Use space-1 through space-6 for tight inline gaps, control gaps, flow, container padding, composition gaps and major section padding. Sections own outer padding and layouts own gaps. Keep constrained text at 48rem and wide relationships at 80rem. Use foundation-reading for a text-only group at 65ch. Maintain DOM order and natural wrapping. Test zoom, RTL, long names and keyboard controls.

Use native Fill, Outline and Low emphasis buttons. Pick one main action per decision. Use grouped-surface when a group needs emphasis. Use native Group, Columns, Navigation, Query, Quote, Details and media blocks. Choose an existing pattern, then core blocks and styles before introducing a new treatment. Preserve all public slugs and request a shared extension proposal for any gap. Never publish placeholder images, unverified endorsements, empty links or duplicate title headings.

## BRAND

This copy uses DM Sans and Manrope in 400 and 700, a teal action, light surfaces and one shared radius. Font licences are in fonts/. The first three spaces and body/small sizes are fixed. Larger values interpolate from 20rem to 80rem. Recheck text metrics and colour contrast when replacing brand values. The original guide supplied no numeric spacing, radius or colour files, so those are implementation choices.

## Transfer and extension

The landing template omits the post title so its content can contain one H1. Other singular templates provide the title. Home orients with a split search introduction, demonstrates with product UI, explains with free resources and guides, and converts through a custom request. All eleven patterns use the wp-foundation namespace and are editable insertion copies. An image or button in an inserter pattern is an editing prompt.

The companion plugin handles catalogue queries, public product actions, review, store forms and optional navigation destinations. Those require product state and user permissions unavailable to core patterns. They belong to application functionality. No density, shadow, breakpoint or brand switcher has been added. The plugin adapts its form controls to the shared variables. Named empty navigation blocks receive store links until the editor supplies custom content. Review global styles, navigation and saved template overrides after transfer.

Test clean WordPress independently of the source database. Install the single theme root as a ZIP. The theme declares WordPress 6.6 and PHP 7.4. Meet the higher requirements of your actual WooCommerce and gateway releases for the store.
