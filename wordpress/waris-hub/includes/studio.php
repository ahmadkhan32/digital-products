<?php
defined('ABSPATH')||exit;
function wdh_owned($id){
    $p=$id?wc_get_product($id):false;
    return $p && $p->is_type('simple') && in_array($p->get_status(),['draft','pending','publish','private'],true)
      && current_user_can('waris_sell') && (int)$p->get_meta('_wdh_seller')===get_current_user_id() ? $p:false;
}
function wdh_fields(){
    return ['title'=>['Product name','text'],'category'=>['Category','select'],'price'=>['One-time price in PKR','number'],
        'summary'=>['Short description','textarea'],'details'=>['What is included and how it works','textarea'],
        'format'=>['File types and version','text'],'requirements'=>['Requirements and installation steps','textarea'],
        'licence'=>['Licence and usage rights','text'],'support'=>['Support and update policy','text'],
        'demo'=>['Public demo URL (optional, HTTPS)','url']];
}
function wdh_form_header($action,$id){
    return '<form class="wdh-form" method="post" enctype="multipart/form-data" action="'.esc_url(admin_url('admin-post.php')).'"><input type="hidden" name="action" value="wdh_seller"><input type="hidden" name="operation" value="'.$action.'"><input type="hidden" name="item" value="'.absint($id).'">'.wp_nonce_field('wdh_'.$action.'_'.$id,'_wdh',true,false);
}
add_action('template_redirect',function(){
    if(is_page() && (int)get_queried_object_id()===(int)(get_option('wdh_pages',[])['studio']??0)) nocache_headers();
});
add_shortcode('waris_studio',function(){
    if(!wdh_active())return '<p>WooCommerce is unavailable.</p>';
    $studio=wdh_page('studio')?:get_permalink();
    if(!is_user_logged_in())return '<p>Use your WordPress seller account. Ask the store manager for seller access.</p>'.wdh_btn(wp_login_url($studio),'Seller login','fill');
    if(!current_user_can('waris_sell'))return '<p>Seller access requires approval from the store manager.</p>'.wdh_btn(wdh_page('contact'),'Request access');
    $id=absint(wdh_query('edit_listing'));
    $item=$id?wdh_owned($id):null;
    if($id&&!$item)return '<p>Listing unavailable.</p>'.wdh_btn($studio,'Back to your listings');
    $s='<section class="wdh"><div class="wdh-row">'.wdh_btn($studio,'New listing').wdh_btn(wp_logout_url($studio),'Sign out','low-emphasis').'</div>';
    if(wdh_query('saved'))$s.='<p role="status">Listing submitted for review.</p>';
    if(wdh_query('removed'))$s.='<p role="status">Listing moved to Trash.</p>';
    $s.='<h2>Your products</h2>';
    $ids=get_posts(['post_type'=>'product','fields'=>'ids','post_status'=>['draft','publish','pending','private'],'meta_key'=>'_wdh_seller','meta_value'=>get_current_user_id(),'numberposts'=>-1]);
    if(!$ids)$s.='<p>Create your first listing below.</p>';
    foreach($ids as $pid){
        $p=wdh_owned($pid);if(!$p)continue;
        $s.='<div class="wdh-row"><strong>'.esc_html($p->get_name()).'</strong><span>'.esc_html(ucfirst($p->get_status())).' · PKR '.esc_html($p->get_regular_price()).'</span>';
        $s.=wdh_btn(add_query_arg('edit_listing',$pid,$studio),'Edit');
        if($p->get_status()==='publish')$s.=wdh_btn(get_permalink($pid),'View','low-emphasis');
        $s.='<details class="wp-block-details"><summary>Delete</summary>'.wdh_form_header('trash',$pid).'<label><input type="checkbox" name="confirm" required> Remove this listing from sale</label><button class="wp-element-button" type="submit">Move to Trash</button></form></details></div>';
    }
    $s.='<h2>'.($item?'Edit product':'New product').'</h2><p>Submit a downloadable product for review. Saving a published listing pauses sales until approval. Send the final product file to the reviewer through your agreed private transfer channel.</p>';
    $s.=wdh_form_header('save',$id);
    foreach(wdh_fields() as $k=>[$title,$type]){
        $v=$item?(string)$item->get_meta('_wdh_'.$k):'';
        if($item && $k==='title')$v=$item->get_name();
        if($item && $k==='price')$v=$item->get_regular_price();
        $s.='<label>'.esc_html($title);
        if($type==='select'){
            $s.='<select name="category" required>';
            foreach(wdh_tags() as $option)$s.='<option '.selected($option,$v,false).'>'.esc_html($option).'</option>';
            $s.='</select>';
        }elseif($type==='textarea')$s.='<textarea name="'.$k.'" maxlength="5000" rows="4" required>'.esc_textarea($v).'</textarea>';
        else $s.='<input name="'.$k.'" type="'.$type.'" value="'.esc_attr($v).'" '.($type==='number'?'min="1" max="99999999" step="1"':($type==='url'?'maxlength="800"':'required maxlength="180"')).($type==='number'?' required':'').'>';
        $s.='</label>';
    }
    $s.='<p>Public images only. Use JPG, PNG or WebP up to 2 MB each. Upload one original cover and three to five screenshots. Leave an existing image blank to keep it.</p>';
    $pics=$item?array_merge([$item->get_image_id()],$item->get_gallery_image_ids()):[];
    for($i=0;$i<6;$i++){
        $name=$i?'Screenshot '.$i:'Cover';$old=$pics[$i]??0;
        if($old)$s.=wp_get_attachment_image($old,'thumbnail');
        $s.='<label>'.$name.($i>=4?' (optional)':'').'<input type="file" name="photo'.$i.'" accept="image/jpeg,image/png,image/webp" '.(!$old&&$i<4?'required':'').'></label>';
        $s.='<label>'.$name.' description<input type="text" maxlength="180" name="alt'.$i.'" value="'.esc_attr($old?get_post_meta($old,'_wp_attachment_image_alt',true):'').'" '.($i<4?'required':'').'></label>';
        if($old&&$i>=4)$s.='<label><input type="checkbox" name="remove'.$i.'"> Remove '.$name.'</label>';
    }
    return $s.'<button class="wp-element-button" type="submit">Submit for review</button></form></section>';
});
function wdh_error($message){
    wp_die(esc_html($message),'Seller Studio',['response'=>400,'back_link'=>true]);
}
add_action('admin_post_wdh_seller',function(){
    if(!wdh_active()||!current_user_can('waris_sell')) wp_die('Seller access required.','',['response'=>403]);
    $id=absint(wdh_text('item'));
    $op=wdh_text('operation');
    if(!in_array($op,['save','trash'],true))wdh_error('Unknown operation.');
    check_admin_referer('wdh_'.$op.'_'.$id,'_wdh');
    $p=$id?wdh_owned($id):new WC_Product_Simple();
    if(!$p)wp_die('Listing unavailable.','',['response'=>403]);
    $studio=wdh_page('studio')?:home_url('/');
    if($op==='trash'){
        if(!$id || !isset($_POST['confirm']) || !defined('EMPTY_TRASH_DAYS') || !EMPTY_TRASH_DAYS)wdh_error('Confirm deletion and ensure the site supports Trash.');
        if(!wp_trash_post($id))wdh_error('The listing could not be removed.');
        wp_safe_redirect(add_query_arg('removed',1,$studio));exit;
    }
    $data=[];
    foreach(wdh_fields() as $key=>[$label,$type]){
        $v=($type==='textarea' && isset($_POST[$key])&&is_string($_POST[$key]))?sanitize_textarea_field(wp_unslash($_POST[$key])):wdh_text($key);
        if($v==='' && $key!=='demo')wdh_error('Required field missing. '.$label);
        if(strlen($v)>($type==='textarea'?20000:3200))wdh_error('Shorten this field. '.$label);
        if($key==='demo' && $v!=='' && (!wp_http_validate_url($v)||wp_parse_url($v,PHP_URL_SCHEME)!=='https'))wdh_error('Enter a public HTTPS demo URL.');
        $data[$key]=$v;
    }
    if(!in_array($data['category'],wdh_tags(),true))wdh_error('Choose a product category.');
    if(!preg_match('/^[1-9][0-9]{0,7}$/D',$data['price']) || get_woocommerce_currency()!=='PKR')wdh_error('Enter a positive whole PKR price and ask the owner to verify the store currency.');
    $term=wdh_term($data['category']);
    $pics=$id?array_merge([$p->get_image_id()],$p->get_gallery_image_ids()):[];
    $new=[];$alts=[];$uploads=[];
    $allowed=['jpg|jpeg'=>'image/jpeg','png'=>'image/png','webp'=>'image/webp'];
    for($i=0;$i<6;$i++){
        $field='photo'.$i;
        if($i>=4 && isset($_POST['remove'.$i])){unset($pics[$i]);continue;}
        $f=$_FILES[$field]??null;
        if($f && $f['error']!==UPLOAD_ERR_NO_FILE){
            if($f['error']!==UPLOAD_ERR_OK || $f['size']>2*1024*1024 || !is_uploaded_file($f['tmp_name']))wdh_error('Each image must upload successfully and be at most 2 MB.');
            $info=wp_getimagesize($f['tmp_name']);
            $type=wp_check_filetype_and_ext($f['tmp_name'],$f['name'],$allowed);
            if(!$info || !$type['ext'] || !$type['type'] || $info['mime']!==$type['type'] || $info[0]*$info[1]>16000000)wdh_error('Upload a valid JPG, PNG or WebP up to 16 megapixels.');
            $uploads[$i]=$field;
        }
        if(empty($pics[$i]) && empty($uploads[$i])){
            if($i<4)wdh_error('Include the cover and at least three screenshots.');
            continue;
        }
        $alts[$i]=wdh_text('alt'.$i);
        if(!$alts[$i])wdh_error('Describe every uploaded image.');
    }
    require_once ABSPATH.'wp-admin/includes/file.php';
    require_once ABSPATH.'wp-admin/includes/image.php';
    require_once ABSPATH.'wp-admin/includes/media.php';
    foreach($uploads as $i=>$field){
        $image=media_handle_upload($field,0,[],['test_form'=>false,'mimes'=>$allowed]);
        if(is_wp_error($image)){
            foreach($new as $aid)wp_delete_attachment($aid,true);
            wdh_error($image->get_error_message());
        }
        $pics[$i]=$image;$new[]=$image;
    }
    ksort($pics);
    foreach($pics as $i=>$aid){
        if(in_array($aid,$new,true) || (int)get_post_field('post_author',$aid)===get_current_user_id())update_post_meta($aid,'_wp_attachment_image_alt',$alts[$i]);
    }
    $p->set_name($data['title']);$p->set_status('pending');$p->set_virtual(true);$p->set_sold_individually(true);
    $p->set_sale_price('');$p->set_regular_price($data['price']);$p->set_price($data['price']);
    $p->set_category_ids([$term]);$p->set_short_description(wdh_plain($data['summary']));
    $body=wdh_sc('waris_actions');
    foreach(['details'=>'What you get','format'=>'Format and version','requirements'=>'Requirements and setup','licence'=>'Licence','support'=>'Support'] as $key=>$title){
        $body.=wdh_h($title,3).wdh_p($data[$key]);
    }
    $p->set_description($body);$p->set_image_id(array_shift($pics));$p->set_gallery_image_ids(array_values($pics));
    foreach($data as $k=>$v)$p->update_meta_data('_wdh_'.$k,$v);
    $p->update_meta_data('_wdh_seller',get_current_user_id());
    $p->update_meta_data('_wdh_approved','no');
    $saved=$p->save();
    if(!$saved)wdh_error('Unable to save this listing.');
    wp_safe_redirect(add_query_arg('saved',1,$studio));exit;
});
add_action('add_meta_boxes_product',function($post){
    if(!get_post_meta($post->ID,'_wdh_category',true))return;
    add_meta_box('wdh_release','Waris release',function($post){
        $p=wc_get_product($post->ID);
        if(!empty(wdh_source($p)['runs'])){echo '<p>AI credits are preview-only. This package does not provision credits.</p>';return;}
        if(!empty(wdh_source($p)['file'])){echo '<p>This download is publicly available. Create a separate listing for paid editions.</p>';return;}
        if($p->get_meta('_wdh_seller'))echo '<p>Seller ID '.absint($p->get_meta('_wdh_seller')).'</p>';
        wp_nonce_field('wdh_approve_'.$post->ID,'wdh_approval');
        echo '<p>Review all content, images, rights and price. Attach a protected file. Replace sample claims before selling.</p><label><input type="checkbox" name="wdh_approved" value="yes" '.checked($p->get_meta('_wdh_approved'),'yes',false).'> Approve for download sales</label>';
    },'product','side','high');
});
add_action('woocommerce_admin_process_product_object',function($p){
    if(current_user_can('manage_woocommerce') && current_user_can('edit_post',$p->get_id()) && wp_verify_nonce(wdh_text('wdh_approval'),'wdh_approve_'.$p->get_id()))
        $p->update_meta_data('_wdh_approved',isset($_POST['wdh_approved'])?'yes':'no');
});
