<?php
defined('ABSPATH') || exit;

function wdh_bank_configured(){
    if((get_option('woocommerce_bacs_settings',[])['enabled']??'no')!=='yes')return false;
    foreach((array)get_option('woocommerce_bacs_accounts',[]) as $row)
        if(!empty($row['account_name']) && !empty($row['bank_name']) && (!empty($row['account_number']) || !empty($row['iban'])))return true;
    return false;
}
function wdh_safe_configured($accept_new=true){
    $cfg=get_option('woocommerce_safepay_gateway_settings',[]);
    return defined('SAFEPAY_WC_VERSION') && (!$accept_new || ($cfg['enabled']??'')==='yes')
        && in_array($cfg['app_env']??'',['sandbox','production'],true)
        && !empty($cfg['merchant_api_key']) && !empty($cfg['merchant_secret_key']) && !empty($cfg['merchant_webhook_secret']);
}
function wdh_methods(){
    $out=[];
    if(!wdh_active() || get_woocommerce_currency()!=='PKR')return [];
    if(wdh_bank_configured() && wdh_proof_ready())$out['bacs']='Bank transfer with slip';
    if(wdh_safe_configured())$out['safepay_gateway']=(get_option('woocommerce_safepay_gateway_settings')['app_env']==='sandbox')?'Safepay test card':'Safepay card';
    return $out;
}
function wdh_cart_managed(){
    if(!wdh_active())return false;
    if(function_exists('is_checkout_pay_page') && is_checkout_pay_page() && ($id=absint(get_query_var('order-pay'))))return wdh_is_order(wc_get_order($id));
    if(!WC()->cart)return false;
    foreach(WC()->cart->get_cart_contents() as $line)if(!empty($line['wdh_key']) || wdh_managed($line['data']??false))return true;
    return false;
}
add_filter('woocommerce_available_payment_gateways',function($gateways){
    if((is_admin() && !wp_doing_ajax()) || !wdh_cart_managed())return $gateways;
    return array_intersect_key($gateways,wdh_methods());
},90);
add_filter('woocommerce_bacs_process_payment_order_status',function($status,$order){
    return wdh_is_order($order)?'on-hold':$status;
},100,2);
// Leave signature verification to the official extension. Refuse unconfigured callbacks,
// mismatched order types and late duplicate status changes before its handler runs.
add_filter('rest_pre_dispatch',function($result,$server,$request){
    if($result!==null || rtrim($request->get_route(),'/')!=='/safepay/v1/order-webhook' || !defined('SAFEPAY_WC_VERSION'))return $result;
    if(!wdh_safe_configured(false))return new WP_Error('wdh_unconfigured','Webhook unavailable.',['status'=>503]);
    $payload=$request->get_json_params();
    $data=$payload['data']??[];
    $gw=WC()->payment_gateways()->payment_gateways()['safepay_gateway']??null;
    if(!$gw || !is_callable([$gw,'validate_webhook']) || !$gw->validate_webhook($payload))
        return new WP_Error('wdh_invalid','Invalid notification.',['status'=>403]);
    $id=absint($data['metadata']['order_id']??0);
    $order=$id?wc_get_order($id):false;
    if(!$order || $order->get_payment_method()!=='safepay_gateway' || empty($data['tracker']))
        return new WP_Error('wdh_bad_reference','Unmatched payment.',['status'=>400]);
    if($order->is_paid() || $order->has_status(['cancelled','refunded','trash']))return rest_ensure_response(['result'=>'ignored']);
    return $result;
},10,3);
add_action('admin_menu',function(){
    add_submenu_page('waris-hub','Payment setup','Payments','manage_options','wdh-payments','wdh_payment_setup');
});
function wdh_payment_setup(){
    if(!current_user_can('manage_options') || !wdh_active())return;
    $base=admin_url('admin.php?page=wc-settings&tab=checkout&section=');
    $safe='woo-safepay-gateway/safepay-woocommerce-plugin.php';
    $cfg=get_option('woocommerce_safepay_gateway_settings',[]);
    echo '<div class="wrap"><h1>Payment setup</h1><p>Use PKR, HTTPS and a published WooCommerce checkout. Verify each method on staging. These checks read settings only.</p>';
    echo '<p>Store currency <b>'.esc_html(get_woocommerce_currency()).'</b> · Checkout '.(wc_get_page_id('checkout')>0?'assigned':'missing').' · Private slip storage '.(wdh_proof_ready()?'ready':'unavailable. Check GD, OpenSSL and the database table').'</p>';
    echo '<div class="card"><h2>1. Direct bank transfer</h2><p>'.(wdh_bank_configured()?'Enabled with bank details.':'Bank setup required.').'</p><p>Enable Direct bank transfer. Enter the account holder, bank and account number or IBAN. Buyers see these instructions after placing the order. Use only an account you have verified.</p><p><a class="button button-primary" href="'.esc_url($base.'bacs').'">Set up bank transfer</a> <a class="button" href="'.esc_url(admin_url('admin.php?page=wdh-slips')).'">Review slips</a></p></div>';
    echo '<div class="card"><h2>2. Safepay card checkout</h2><p>'.(wdh_safe_configured()?'Settings present · '.esc_html($cfg['app_env']):'Not ready for card orders.').'</p>';
    if(!defined('SAFEPAY_WC_VERSION') && !file_exists(WP_PLUGIN_DIR.'/'.$safe) && current_user_can('install_plugins')){
        echo '<p>Install the included official Safepay Checkout for WooCommerce 2.3.1. Activate it in Plugins and check for updates. Skip if another Safepay copy is already installed.</p><form method="post" action="'.esc_url(admin_url('admin-post.php')).'"><input type="hidden" name="action" value="wdh_gateway">';
        wp_nonce_field('wdh_gateway');submit_button('Install Safepay','secondary');echo '</form>';
    }
    if(!defined('SAFEPAY_WC_VERSION'))echo '<p><a href="'.esc_url(admin_url('plugins.php')).'">Open installed plugins</a></p>';
    echo '<p>Select Sandbox. Enter the merchant API key and merchant secret. Register all events at the endpoint shown by the extension and enter its webhook secret. Test on a publicly reachable HTTPS staging site. Use production credentials only after testing.</p><p><code>'.esc_html(rest_url('safepay/v1/order-webhook')).'</code></p><p><a class="button" href="'.esc_url($base.'safepay_gateway').'">Safepay settings</a> <a href="https://wordpress.org/plugins/woo-safepay-gateway/">Official instructions</a></p></div>';
    echo '<div class="card"><h2>3. Publish a paid product</h2><p>Under Products choose a simple product. Set a price, Virtual and Downloadable. Attach a protected file and open Urbannexcart release and pricing. Enable the listing, confirm public contact, add plans and approve sales. Test downloads after payment.</p></div></div>';
}
add_action('admin_post_wdh_gateway',function(){
    if(!current_user_can('install_plugins')||!current_user_can('manage_options'))wp_die('Administrator required.','',['response'=>403]);
    check_admin_referer('wdh_gateway');
    if(defined('SAFEPAY_WC_VERSION') || file_exists(WP_PLUGIN_DIR.'/woo-safepay-gateway'))wp_die('Safepay already exists. Check Plugins.');
    require_once ABSPATH.'wp-admin/includes/file.php';
    require_once ABSPATH.'wp-admin/includes/class-wp-upgrader.php';
    $tmp=wp_tempnam('woo-safepay-gateway.zip');
    if(!$tmp || !copy(WDH_DIR.'package/woo-safepay-gateway.zip',$tmp))wp_die('Install Safepay Checkout for WooCommerce from Plugins.');
    $installer=new Plugin_Upgrader(new Automatic_Upgrader_Skin());
    $ok=$installer->install($tmp,['overwrite_package'=>false]);
    if(file_exists($tmp))wp_delete_file($tmp);
    if(!$ok || is_wp_error($ok))wp_die('Install Safepay Checkout for WooCommerce from Plugins.');
    add_option('woocommerce_safepay_gateway_settings',['enabled'=>'no','app_env'=>'sandbox']);
    wp_safe_redirect(admin_url('plugins.php'));exit;
});
add_filter('woocommerce_gateway_description',function($text,$id){
    if($id!=='bacs' || !wdh_cart_managed())return $text;
    $default='Make your payment directly into our bank account. Please use your Order ID as the payment reference. Your order will not be shipped until the funds have cleared in our account.';
    return trim(wp_strip_all_tags($text))===$default?'Use your order number for the bank transfer. Upload the slip after placing the order. Files are released after the deposit clears.':$text;
},20,2);
