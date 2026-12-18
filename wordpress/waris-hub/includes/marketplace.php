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
    return '<div class="wp-block-site-title uc-wp-brand"><a href="'.esc_url(home_url('/')).'" aria-label="Urbannexcart home"><img loading="eager" src="'.esc_url(WDH_URL.'art/urbannexcart.webp').'" alt="Urbannexcart" width="1536" height="1024"></a></div>';
},50);
