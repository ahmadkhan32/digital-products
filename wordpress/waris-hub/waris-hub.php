<?php
/**
 * Plugin Name: Waris Digital Hub
 * Description: Editable marketplace pages, seller studio, product previews and WooCommerce checkout.
 * Version: 1.0.0
 * Requires at least: 6.6
 * Requires PHP: 8.1
 * Requires Plugins: woocommerce
 * License: GPL-2.0-or-later
 */
defined('ABSPATH') || exit;
define('WDH_DIR',plugin_dir_path(__FILE__));
define('WDH_URL',plugin_dir_url(__FILE__));
register_activation_hook(__FILE__,static function(){
    add_role('waris_seller','Waris Seller',['read'=>true,'waris_sell'=>true]);
    $role=get_role('administrator');
    if ($role) $role->add_cap('waris_sell');
});
add_action('before_woocommerce_init',static function(){
    if (class_exists('Automattic\WooCommerce\Utilities\FeaturesUtil')) {
        Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('custom_order_tables',__FILE__,true);
    }
});
function wdh_data($key){
    static $all=[];
    return $all[$key]??=json_decode(file_get_contents(WDH_DIR."data/$key.json"),true,512,JSON_THROW_ON_ERROR);
}
function wdh_page($key){
    $id=absint(get_option('wdh_pages',[])[$key]??0);
    return $id && get_post_status($id)==='publish' ? get_permalink($id) : '';
}
function wdh_text($key,$default=''){
    return isset($_POST[$key]) && is_string($_POST[$key]) ? sanitize_text_field(wp_unslash($_POST[$key])) : $default;
}
function wdh_query($key){
    return isset($_GET[$key]) && is_string($_GET[$key]) ? sanitize_text_field(wp_unslash($_GET[$key])) : '';
}
function wdh_btn($url,$text,$role='outline'){
    if (!$url) return '';
    return '<div class="wp-block-button is-style-'.esc_attr($role).'"><a class="wp-block-button__link wp-element-button" href="'.esc_url($url).'">'.esc_html($text).'</a></div>';
}
function wdh_tags(){
    return ['Templates','Software','AI Tools','AI Agents','AI Models','Automation','Prompt packs','UI/UX Design','Digital products'];
}
function wdh_phone(){
    $n=get_option('wdh_number','');
    return preg_match('/^[1-9][0-9]{7,14}$/D',$n)?$n:'';
}
function wdh_chat($name='',$url=''){
    return wdh_phone()?'https://wa.me/'.wdh_phone().'?text='.rawurlencode('Hello Waris, I have a question about '.($name?:'your products').'. '.$url):'';
}
function wdh_active(){
    return class_exists('WooCommerce') && function_exists('wc_get_product');
}
add_action('wp_enqueue_scripts',function(){
    wp_enqueue_style('waris-hub',WDH_URL.'store.css',[],'1.0.0');
});
require WDH_DIR.'includes/setup.php';
require WDH_DIR.'includes/store.php';
require WDH_DIR.'includes/studio.php';
