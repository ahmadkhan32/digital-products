<?php
defined('ABSPATH') || exit;
// Marketplace registrations and purchases have one authority, the Node service.
// A WooCommerce site may continue to sell its own catalog under its own account.
function uc_web($path=''){
    return 'https://digital-products-website-teal.vercel.app'. $path;
}
function uc_market_product($p){
    if(!$p || !$p->get_meta('_wdh_seller') || $p->get_meta('_wdh_approved')!=='yes' || $p->get_status()!=='publish')return '';
    $id=$p->get_meta('_uc_product');
    return preg_match('/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/D',$id)?uc_web('/marketplace/'.$id):'';
}
function uc_account_actions(){
    return '<section class="wdh uc-access"><h2>Marketplace account</h2><p>Buy products or register as a seller. Choose your professional roles, verify your email and manage orders on Urbannexcart.</p><div class="wdh-row">'
      .wdh_btn(uc_web('/studio?mode=signup'),'Create account','fill').wdh_btn(uc_web('/studio'),'Sign in').wdh_btn(uc_web('/orders'),'Marketplace orders').'</div></section>';
}
add_shortcode('urbannexcart_account','uc_account_actions');
add_action('woocommerce_before_customer_login_form',static function(){
    if(function_exists('is_account_page') && is_account_page())echo uc_account_actions();
});
add_action('woocommerce_account_dashboard',static function(){echo uc_account_actions();});
add_filter('woocommerce_is_purchasable',static function($can,$p){
    if($p && $p->get_meta('_wdh_seller'))return false;
    return $can;
},99,2);
add_filter('render_block_core/site-title',static function($html){
    if(is_admin() || get_stylesheet()!=='wp-foundation')return $html;
    $logo=esc_url(WDH_URL.'art/urbannexcart.webp');
    $image='<img loading="eager" src="'.$logo.'" alt="" width="1536" height="1024">';
    return '<div class="wp-block-site-title uc-wp-brand"><a class="uc-wp-mark" href="'.esc_url(home_url('/')).'" aria-label="Urbannexcart home">'
        .'<span class="uc-wp-emblem">'.$image.'</span><span class="uc-wp-name">'.$image.'</span>'
        .'<small>Smarter tech. <strong>Better tomorrow.</strong></small></a><!--uc-brand-footer--></div>';
},50);

// Add the contact group only to the bundled theme's footer, never the header.
add_filter('render_block_core/template-part',static function($html,$block){
    if(!str_contains($html,'<!--uc-brand-footer-->'))return $html;
    $extra='';
    if(($block['attrs']['slug']??'')==='footer'){
        $extra='<p>Explore digital tools, try live demos, and buy directly from creators.</p><nav aria-label="WhatsApp and social media">';
        $links=[
            ['whatsapp','WhatsApp Ireland','IE','https://wa.me/353831290494'],
            ['whatsapp','WhatsApp Pakistan','PK','https://wa.me/923470838718'],
            ['instagram','Instagram','','https://www.instagram.com/jtcolections3/'],
            ['facebook','Facebook','','https://web.facebook.com/?_rdc=1&_rdr#'],
        ];
        foreach($links as [$type,$label,$region,$href]){
            $icon=function_exists('block_core_social_link_get_icon')?block_core_social_link_get_icon($type):'';
            $extra.='<a href="'.esc_url($href).'" title="'.esc_attr($label).'" aria-label="'.esc_attr($label).'" target="_blank" rel="noopener noreferrer">'
                .($icon?$icon.esc_html($region):esc_html($label)).'</a>';
        }
        $extra.='</nav><a class="uc-wp-contact" href="'.esc_url(uc_web('/contact')).'">Contact support</a>';
    }
    return str_replace('<!--uc-brand-footer-->',$extra,$html);
},50,2);
