<?php
// Run with wp eval-file on staging after all Waris import options have been applied.
if(!defined('WP_CLI')||!WP_CLI)exit;
$check=static function($condition,$description){
    if(!$condition) WP_CLI::error($description);
    WP_CLI::success($description);
};
$check(function_exists('wdh_active') && wdh_active(),'Waris and WooCommerce available');
$check(get_stylesheet()==='wp-foundation','Foundation theme active');
$check(get_woocommerce_currency()==='PKR','Store currency is PKR');
foreach(['cart','checkout','myaccount'] as $key) $check(wc_get_page_id($key)>0 && get_post_status(wc_get_page_id($key))==='publish',$key.' is published');
foreach(wdh_data('pages') as $key=>$row){
    $id=get_option('wdh_pages',[])[$key]??0;
    $check($id && get_post_status($id)==='publish' && has_blocks(get_post_field('post_content',$id)),'Block page '.$key);
}
foreach(wdh_data('catalog') as $item){
    $p=wc_get_product(get_option('wdh_seed_'.$item['slug']));
    $check($p && $p->get_status()==='publish' && $p->get_image_id() && !$p->is_purchasable(),$item['title'].' image and initial sale lock');
}
foreach(wdh_data('guides') as $g)$check(get_post_status(get_option('wdh_guide_'.$g['slug']))==='publish','Guide '.$g['slug']);
$req=new WP_REST_Request('GET','/waris/v1/catalog');
$resp=rest_do_request($req);
$check($resp->get_status()===200,'Public catalogue endpoint');
$d=$resp->get_data();$check(count($d['items'])>=16,'At least 16 published products on first page');
foreach($d['items'] as $i) $check($i['state']==='free' || $i['download']==='','No paid download exposed for '.$i['slug']);
$check(get_role('waris_seller')->has_cap('waris_sell') && !get_role('waris_seller')->has_cap('manage_woocommerce'),'Seller permissions');
WP_CLI::log('Continue with two-user, image upload, keyboard, payment and fulfilment checks in the SRS.');
