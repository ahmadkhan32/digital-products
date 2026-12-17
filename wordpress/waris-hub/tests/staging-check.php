<?php
// Read-only WP-CLI checks. Run from a staging site's WordPress root.
if(!defined('WP_CLI') || !WP_CLI)exit;
if(!function_exists('wdh_active') || !wdh_active())WP_CLI::error('Activate WooCommerce and Waris Digital Hub.');
$miss=0;
$check=static function($ok,$label)use(&$miss){
    if($ok){WP_CLI::success($label);return;}
    WP_CLI::warning($label);$miss++;
};
$check(get_woocommerce_currency()==='PKR','PKR store currency');
foreach(['cart','checkout','myaccount'] as $k)$check(wc_get_page_id($k)>0 && get_post_status(wc_get_page_id($k))==='publish','Published '.$k.' page');
$check(wdh_proof_ready(),'GD, OpenSSL and Waris storage installed');
$check((bool)wp_next_scheduled('wdh_purge_proofs'),'Proof retention task scheduled');
$check(wdh_page('library') && wdh_page('studio'),'Catalogue and Seller Studio pages');
$check(get_role('waris_seller') && get_role('waris_seller')->has_cap('waris_sell') && !get_role('waris_seller')->has_cap('manage_woocommerce'),'Seller permissions');
$check(!empty(wdh_methods()),'At least one configured payment method');
WP_CLI::log('Available methods: '.implode(', ',wdh_methods()));
$feed=rest_do_request(new WP_REST_Request('GET','/waris/v1/catalog'));
$check($feed->get_status()===200,'Catalogue feed responds');
foreach($feed->get_data()['items']??[] as $item){
    if($item['state']!=='free')$check($item['download']==='','No public download for '.$item['slug']);
}
$check(get_option('woocommerce_file_download_method')!=='redirect','Direct redirect delivery disabled');
if($miss)WP_CLI::error('Review the warnings above.');
WP_CLI::success('Basic checks passed. Confirm gateway payment, direct file protection, email and refunds separately.');
