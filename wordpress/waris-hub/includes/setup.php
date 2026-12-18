<?php
defined('ABSPATH') || exit;
add_action('admin_menu',function(){
    add_menu_page('Urbannexcart','Urbannexcart','manage_options','waris-hub','wdh_admin','dashicons-store');
});
function wdh_admin(){
    if(!current_user_can('manage_options')) return;
    $pages=get_option('wdh_pages',[]);
    echo '<div class="wrap"><h1>Urbannexcart</h1><p><a class="button button-primary" href="admin.php?page=wdh-payments">Set up payments</a> <a class="button" href="admin.php?page=wdh-slips">Review payment slips</a></p>';
    if(!wdh_active()){echo '<p>Install and activate WooCommerce first.</p></div>';return;}
    if(wdh_query('done')) echo '<div class="notice notice-success"><p>Settings saved. Check your page links and review the products below.</p></div>';
    echo '<h2>1. Prepare the store</h2><p>Start on staging. Use the UrbanNexCart theme and choose PKR in WooCommerce. Set up the cart, checkout and customer account in WooCommerce → Settings → Advanced.</p>';
    if(!wp_get_theme('wp-foundation')->exists()){
        echo '<form method="post" action="'.esc_url(admin_url('admin-post.php')).'">';
        wp_nonce_field('wdh_install');
        echo '<input type="hidden" name="action" value="wdh_install">';
        submit_button('Install the included UrbanNexCart theme','secondary');
        echo '</form>';
    } else {
        echo '<p>UrbanNexCart is installed. <a href="'.esc_url(admin_url('themes.php')).'">Check the active theme</a></p>';
    }
    echo '<h2>2. Choose content</h2><form method="post" action="'.esc_url(admin_url('admin-post.php')).'"><input type="hidden" name="action" value="wdh_setup">';
    wp_nonce_field('wdh_setup');
    echo '<p><label><input type="checkbox" name="unc_join" '.checked(get_option('unc_allow_join'),'yes',false).'> Enable verified signup in Seller Studio. Set up mail, privacy and terms pages first. Use only one public registration form.</label></p>';
    echo '<p><label>Public WhatsApp number including country code, digits only<br><input name="number" type="tel" pattern="[1-9][0-9]{7,14}" value="'.esc_attr(wdh_phone()).'"></label> Leave blank to hide WhatsApp.</p>';
    echo '<p><label>Public support email (optional)<br><input type="email" name="support_email" value="'.esc_attr(get_option('wdh_support_email','')).'"></label></p>';
    foreach(['pages'=>'Create the Urbannexcart pages. Matching existing slugs are preserved.','home'=>'Use the generated Urbannexcart home as the site homepage.','products'=>'Publish sixteen demo products with payment disabled.','guides'=>'Publish the twelve supplied blog guides.'] as $key=>$label) echo '<p><label><input type="checkbox" name="'.$key.'" value="1"> '.esc_html($label).'</label></p>';
    submit_button('Save and apply selected changes');
    echo '</form><p>Review local page links below. If a slug was occupied, WordPress gives the new page a unique address. Existing shop data and payment settings are retained.</p><ul>';
    foreach($pages as $key=>$id) echo '<li><a href="'.esc_url(get_edit_post_link($id)).'">'.esc_html(get_the_title($id)).'</a> · <a href="'.esc_url(get_permalink($id)).'">Open</a></li>';
    echo '</ul><h2>3. Review sales before launch</h2><p>Assign trusted accounts the Urbannexcart Seller role under Users. Review pending products, screenshots, permissions, price and licence. Mark the item Virtual and Downloadable. Upload the final file through the WooCommerce product editor and confirm approval under Urbannexcart release. Publish only after testing.</p>';
    echo '<p><a href="'.esc_url(admin_url('edit.php?post_type=product&post_status=pending')).'">Pending products</a> · <a href="'.esc_url(admin_url('admin.php?page=wc-settings&tab=checkout')).'">Payment methods</a> · <a href="https://wordpress.org/plugins/woo-safepay-gateway/">Safepay Checkout for WooCommerce</a></p>';
    echo '<p>Check the actual currency ('.esc_html(get_woocommerce_currency()).'). Register the gateway webhook and test a sandbox purchase before enabling live transactions. Configure store policies separately.</p></div>';
}
add_action('admin_post_wdh_install',function(){
    if(!current_user_can('install_themes') || !current_user_can('manage_options')) wp_die('Administrator access required.');
    check_admin_referer('wdh_install');
    if(wp_get_theme('wp-foundation')->exists()) wp_die('A theme with this folder already exists. No files changed.');
    require_once ABSPATH.'wp-admin/includes/file.php';
    require_once ABSPATH.'wp-admin/includes/class-wp-upgrader.php';
    $installer=new Theme_Upgrader(new Automatic_Upgrader_Skin());
    $scratch=wp_tempnam('wp-foundation.zip');
    if(!$scratch || !copy(WDH_DIR.'package/wp-foundation.zip',$scratch)) wp_die('Use Appearance → Themes → Upload Theme to install the included package/wp-foundation.zip.');
    $result=$installer->install($scratch,['overwrite_package'=>false]);
    if(file_exists($scratch)) wp_delete_file($scratch);
    if(!$result || is_wp_error($result)) wp_die('Automatic installation could not finish. Upload package/wp-foundation.zip under Appearance → Themes.');
    wp_safe_redirect(admin_url('themes.php')); exit;
});
function wdh_plain($s){return str_replace(['[',']'],['&#91;','&#93;'],esc_html($s));}
function wdh_p($s){return '<!-- wp:paragraph --><p>'.wdh_plain($s).'</p><!-- /wp:paragraph -->';}
function wdh_h($s,$n=2){return '<!-- wp:heading {"level":'.$n.'} --><h'.$n.' class="wp-block-heading">'.esc_html($s).'</h'.$n.'><!-- /wp:heading -->';}
function wdh_sc($s){return '<!-- wp:shortcode -->['.$s.']<!-- /wp:shortcode -->';}
function wdh_make_pages(){
    require_once ABSPATH.'wp-admin/includes/file.php';
    require_once ABSPATH.'wp-admin/includes/media.php';
    require_once ABSPATH.'wp-admin/includes/image.php';
    $pages=get_option('wdh_pages',[]);
    foreach(wdh_data('pages') as $slug=>$item){
        if(!empty($pages[$slug]) && get_post($pages[$slug])) continue;
        $data=['post_type'=>'page','post_title'=>$item['title'],'post_content'=>$item['blocks'],'post_name'=>$slug,'post_status'=>'publish','comment_status'=>'closed'];
        if($slug==='waris-home'){
            $image=wdh_art('hero');
            $visual=$image?'<!-- wp:image {"id":'.$image.',"sizeSlug":"full","linkDestination":"none"} --><figure class="wp-block-image size-full"><img src="'.esc_url(wp_get_attachment_url($image)).'" alt="" class="wp-image-'.$image.'"/></figure><!-- /wp:image -->':wdh_sc('waris_links to="library,studio"');
            $data['post_content']=str_replace('<!-- wp:image /-->',$visual,$data['post_content']);
        }
        $id=wp_insert_post(wp_slash($data),true);
        if(is_wp_error($id)) wp_die(esc_html($id->get_error_message()));
        if($slug==='waris-home')update_post_meta($id,'_wp_page_template','landing');
        $pages[$slug]=$id; update_option('wdh_pages',$pages);
    }
}
function wdh_guides(){
    foreach(wdh_data('guides') as $g){
        $key='wdh_guide_'.$g['slug'];
        if(get_option($key)) continue;
        if(get_page_by_path($g['slug'],OBJECT,'post'))continue;
        $body=wdh_p($g['description']);
        foreach($g['sections'] as $s){
            $body.=wdh_h($s['title']);
            if(!empty($s['body'])) $body.=wdh_p($s['body']);
            foreach($s['list']??[] as $row) $body.=wdh_p('• '.$row);
            if(!empty($s['example'])) $body.=wdh_p($s['example']);
        }
        $id=wp_insert_post(wp_slash(['post_type'=>'post','post_status'=>'publish','post_title'=>$g['title'],'post_name'=>$g['slug'],'post_excerpt'=>$g['description'],'post_content'=>$body]),true);
        if(is_wp_error($id)) wp_die(esc_html($id->get_error_message()));
        update_option($key,$id,false);
    }
}
function wdh_term($name){
    $t=term_exists($name,'product_cat');
    if(!$t) $t=wp_insert_term($name,'product_cat');
    if(is_wp_error($t)) wp_die(esc_html($t->get_error_message()));
    return (int)$t['term_id'];
}
function wdh_art($name){
    $key='wdh_art_'.$name;
    if(get_option($key) && wp_attachment_is_image(get_option($key))) return (int)get_option($key);
    $file=$name.(file_exists(WDH_DIR.'art/'.$name.'.png')?'.png':'.webp');
    $tmp=wp_tempnam($file);
    if(!$tmp || !copy(WDH_DIR.'art/'.$file,$tmp))return 0;
    $id=media_handle_sideload(['name'=>$file,'tmp_name'=>$tmp],0);
    if(is_wp_error($id)){if(file_exists($tmp))wp_delete_file($tmp);return 0;}
    update_option($key,$id,false);
    return $id;
}
function wdh_products(){
    require_once ABSPATH.'wp-admin/includes/file.php';
    require_once ABSPATH.'wp-admin/includes/media.php';
    require_once ABSPATH.'wp-admin/includes/image.php';
    foreach(wdh_data('catalog') as $d){
        $key='wdh_seed_'.$d['slug'];
        if(get_option($key))continue;
        $p=new WC_Product_Simple();
        $p->set_name($d['title']);$p->set_slug($d['slug']);$p->set_status('draft');
        $p->set_virtual(true);$p->set_sold_individually(true);
        $p->set_category_ids([wdh_term($d['category'])]);
        $p->set_short_description($d['description']);
        $p->set_image_id(wdh_art($d['art']));
        $p->update_meta_data('_wdh_source',$d['slug']);
        $p->update_meta_data('_wdh_category',$d['category']);
        $body=wdh_sc('waris_actions').wdh_h('What you get',3);
        foreach($d['contents'] as $row)$body.=wdh_p('• '.$row);
        $body.=wdh_h('How to use it',3).wdh_p($d['use']);
        if(!empty($d['sample']))$body.=wdh_p($d['sample']);
        $body.=wdh_p($d['format'].(empty($d['version'])?'':' · Version '.$d['version']));
        $p->set_description($body);
        $id=$p->save();
        if(!$id)wp_die('Unable to create a product.');
        update_option($key,$id,false);
        $p->set_status('publish');$p->save();
    }
}
add_action('admin_post_wdh_setup',function(){
    if(!current_user_can('manage_options') || !current_user_can('manage_woocommerce') || !wdh_active()) wp_die('WooCommerce administrator required.');
    check_admin_referer('wdh_setup');
    $n=wdh_text('number');
    if($n!=='' && !preg_match('/^[1-9][0-9]{7,14}$/D',$n))wp_die('Use 8 to 15 digits, including the country code.');
    $email=wdh_text('support_email');
    if($email!=='' && !is_email($email))wp_die('Enter a valid support email.');
    update_option('wdh_support_email',$email);
    update_option('wdh_number',$n);
    update_option('unc_allow_join',isset($_POST['unc_join'])?'yes':'no');
    if(isset($_POST['pages']))wdh_make_pages();
    if(isset($_POST['products']))wdh_products();
    if(isset($_POST['guides']))wdh_guides();
    if(isset($_POST['home']) && wdh_page('waris-home')){
        update_option('page_on_front',get_option('wdh_pages')['waris-home']);
        update_option('show_on_front','page');
    }
    wp_safe_redirect(admin_url('admin.php?page=waris-hub&done=1'));exit;
});
add_filter('render_block_data',function($block){
    if($block['blockName']!=='core/navigation'|| !empty($block['attrs']['ref']) || !empty($block['innerBlocks']))return $block;
    $menus=['foundation-header'=>['library'=>'Products','ai-tools'=>'AI Tools','tools'=>'Tools','blog'=>'Tech blog','studio'=>'Seller Studio','account'=>'My account','cart'=>'Cart'],
        'foundation-footer'=>['tools'=>'Free tools','services'=>'Services','requests'=>'Requests','blog'=>'Guides','saved'=>'Saved','about'=>'About','contact'=>'Contact','orders'=>'Orders','search'=>'Search','privacy'=>'Privacy','terms'=>'Terms']];
    $chosen=$menus[$block['attrs']['className']??'']??[];
    foreach($chosen as $key=>$label){
        $url=wdh_destination($key);
        if(!$url)continue;
        $block['innerBlocks'][]=['blockName'=>'core/navigation-link','attrs'=>['kind'=>'custom','url'=>$url,'label'=>$label],'innerBlocks'=>[],'innerHTML'=>'','innerContent'=>[]];
        $block['innerContent'][]=null;
    }
    return $block;
},10);
function wdh_destination($key){
    if($key==='privacy')return get_privacy_policy_url();
    if(!wdh_active())return '';
    if($key==='account')return wc_get_page_permalink('myaccount');
    if($key==='orders')return wc_get_account_endpoint_url('orders');
    if($key==='cart')return wc_get_cart_url();
    if($key==='terms')return wc_get_page_id('terms')>0?get_permalink(wc_get_page_id('terms')):'';
    return wdh_page($key);
}
