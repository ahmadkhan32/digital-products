<?php
defined('ABSPATH') || exit;
the_post();
$p=wc_get_product(get_the_ID());
$x=wdh_info($p);
$images=array_filter(array_merge([$p->get_image_id()],$p->get_gallery_image_ids()));
$block=wp_is_block_theme();
if($block){
    $header=do_blocks('<!-- wp:template-part {"slug":"header","tagName":"header"} /-->');
    $footer=do_blocks('<!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->');
    ?><!doctype html><html <?php language_attributes(); ?>><head><meta charset="<?php bloginfo('charset'); ?>"><meta name="viewport" content="width=device-width, initial-scale=1"><?php wp_head(); ?></head><body <?php body_class(); ?>><?php wp_body_open(); ?><div class="wp-site-blocks"><?php echo $header;
}else get_header('shop');
?>
<main class="wdh wh-product" id="main">
    <?php wc_print_notices(); ?>
    <nav aria-label="Breadcrumb"><a href="<?php echo esc_url(wdh_page('library')?:wc_get_page_permalink('shop')); ?>">Products</a> <span aria-hidden="true"> / </span> <?php echo esc_html($x['category']); ?></nav>
    <div class="wh-split">
        <div class="wh-pictures">
            <?php if($images): ?>
                <figure class="wh-stage"><?php echo wp_get_attachment_image(reset($images),'large',false,['loading'=>'eager','fetchpriority'=>'high']); ?></figure>
                <?php if(count($images)>1): ?><div class="wh-strip" role="group" aria-label="Product screenshots">
                <?php foreach(array_values($images) as $i=>$pic): ?>
                    <a href="<?php echo esc_url(wp_get_attachment_image_url($pic,'large')); ?>" aria-label="View image <?php echo $i+1; ?>" aria-current="<?php echo $i?'false':'true'; ?>"><?php echo wp_get_attachment_image($pic,'medium'); ?></a>
                <?php endforeach; ?></div><?php endif; ?>
            <?php else: echo wc_placeholder_img('large'); endif; ?>
            <?php if($x['demo']): ?><a class="wh-demo" rel="noopener noreferrer" target="_blank" href="<?php echo esc_url($x['demo']); ?>">Open interactive demo ↗</a><?php endif; ?>
        </div>
        <div class="wh-intro">
            <span class="wdh-kicker"><?php echo esc_html($x['category']); ?></span>
            <h1><?php echo esc_html($x['title']); ?></h1>
            <p><?php echo esc_html($x['description']); ?></p>
            <?php echo wdh_purchase_box($p,$x); ?>
        </div>
        <section class="wh-copy">
        <?php
        $body=str_replace(['<!-- wp:shortcode -->[waris_actions]<!-- /wp:shortcode -->','[waris_actions]'],'',$p->get_description());
        if(trim($body))echo '<h2>Product details</h2>'.apply_filters('the_content',$body);
        ?>
        </section>
    </div>
</main>
<?php if($block){echo $footer.'</div>';wp_footer();echo '</body></html>';}else get_footer('shop');
