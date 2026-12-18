<?php
defined('ABSPATH') || exit;

// A plan changes the licence or support, never the set of downloadable files.
function wdh_managed($p){
    return $p && $p->get_meta('_wdh_category') && ($p->get_meta('_wdh_source') || $p->get_meta('_wdh_seller') || $p->get_meta('_wdh_managed')==='yes');
}
function wdh_plans($p){
    $plans=['base'=>[
        'label'=>$p->get_meta('_wdh_base_name') ?: 'Standard',
        'terms'=>$p->get_meta('_wdh_base_terms') ?: ($p->get_meta('_wdh_licence') ?: 'One-time purchase under the listed licence.'),
        'price'=>(string)$p->get_price('edit')
    ]];
    foreach(['plus','team'] as $k){
        $plan=$p->get_meta('_wdh_plan_'.$k);
        if(is_array($plan) && !empty($plan['label']) && !empty($plan['terms']) && (float)($plan['price']??0)>0) $plans[$k]=$plan;
    }
    return $plans;
}
function wdh_store_name(){
    return wp_strip_all_tags(get_bloginfo('name')) ?: 'Urbannexcart';
}
function wdh_contact($p){
    $name=$p->get_meta('_wdh_public_name');
    $number=$p->get_meta('_wdh_public_phone');
    $consent=$p->get_meta('_wdh_public_consent')==='yes';
    $direct=$name && $consent && preg_match('/^[1-9][0-9]{7,14}$/D',$number);
    $target=$direct?$number:wdh_phone();
    $display=($consent && $name)?$name:wdh_store_name();
    $msg='Hello '.($direct?$display:wdh_store_name()).', I have a question about '.$p->get_name().'. '.get_permalink($p->get_id());
    return ['seller'=>$display,'direct'=>(bool)$direct,'whatsapp'=>$target?'https://wa.me/'.$target.'?text='.rawurlencode($msg):''];
}
function wdh_seller_ui($x,$compact=false){
    $s='<div class="wh-contact'.($compact?' wh-mini':'').'"><span class="wh-avatar" aria-hidden="true">'.esc_html(strtoupper(mb_substr($x['seller'],0,1))).'</span><span><small>'.($x['direct']?'Sold by':'Store').'</small><b>'.esc_html($x['seller']).'</b></span>';
    if($x['whatsapp']){
        $s.='<a class="wh-chat" target="_blank" rel="noopener noreferrer nofollow" href="'.esc_url($x['whatsapp']).'"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 11.8a9 9 0 0 1-13.1 8L3 21l1.3-4.6A9 9 0 1 1 21 11.8Z"/><path stroke-linecap="round" d="M8 8c0 4 4 8 8 8m-8-8 2 2m4 4 2 2"/></svg>'.($x['direct']?'WhatsApp':'Store WhatsApp').'</a>';
    }
    return $s.'</div>';
}
function wdh_offer_fields($p,$admin=false){
    $get=fn($key)=>$p?$p->get_meta('_wdh_'.$key):'';
    $field=static function($key,$label,$value,$kind='text',$extra=''){
        return '<label>'.esc_html($label).'<input name="wh_'.esc_attr($key).'" type="'.$kind.'" value="'.esc_attr($value).'" '.$extra.'></label>';
    };
    $req=$admin?'':' required';
    $s='<fieldset><legend>Public seller contact</legend><p>Use a business number you control. Visitors can see the name and open a chat on WhatsApp.</p>';
    $s.=$field('public_name','Seller or shop name',$get('public_name'),'text','maxlength="65"'.$req);
    $s.=$field('public_phone','WhatsApp with country code (digits only)',$get('public_phone'),'tel','pattern="[1-9][0-9]{7,14}" placeholder="923001234567"'.$req);
    $s.='<label><input type="checkbox" name="wh_consent" value="yes" '.checked($get('public_consent'),'yes',false).$req.'> I have permission to publish these contact details.</label></fieldset>';
    $s.='<fieldset><legend>One-time plans</legend><p>All plans include the same files. Describe differences in usage rights, support or installation. Use the product price for the first plan.</p>';
    $s.=$field('base_name','First plan name',$get('base_name')?:'Standard','text','maxlength="35"');
    $s.=$field('base_terms','First plan terms (defaults to product licence)',$get('base_terms'),'text','maxlength="180"');
    foreach(['plus'=>'Second','team'=>'Third'] as $k=>$heading){
        $row=$get('plan_'.$k);
        $s.='<details '.($row?'open':'').'><summary>'.$heading.' plan (optional)</summary><p>Complete all three fields, or clear all to remove this plan.</p>';
        $s.=$field($k.'_name','Plan name',$row['label']??'','text','maxlength="35"');
        $s.=$field($k.'_price','Full price in PKR',$row['price']??'','number','min="1" max="99999999" step="1"');
        $s.=$field($k.'_terms','What this plan includes',$row['terms']??'','text','maxlength="180"').'</details>';
    }
    return $s.'</fieldset>';
}
function wdh_read_offer($admin=false){
    $v=fn($k)=>wdh_text('wh_'.$k);
    $name=$v('public_name');$phone=$v('public_phone');
    if(!$admin || $name!=='' || $phone!==''){
        if(!$name || strlen($name)>260 || !preg_match('/^[1-9][0-9]{7,14}$/D',$phone) || $v('consent')!=='yes')
            return new WP_Error('seller','Provide a seller name, international WhatsApp digits and publication consent. To use store contact, staff can clear both fields.');
    }
    $d=['public_name'=>$name,'public_phone'=>$phone,'public_consent'=>$name?'yes':'no','base_name'=>$v('base_name')?:'Standard','base_terms'=>$v('base_terms')];
    $names=[strtolower($d['base_name'])];
    foreach(['plus','team'] as $k){
        $label=$v($k.'_name');$price=$v($k.'_price');$terms=$v($k.'_terms');
        $d['plan_'.$k]=[];
        if($label==='' && $price==='' && $terms==='')continue;
        if(!$label || !$terms || !preg_match('/^[1-9][0-9]{0,7}$/D',$price) || in_array(strtolower($label),$names,true))
            return new WP_Error('plan','Use a unique plan name, a positive whole PKR price and terms for each additional plan.');
        $names[]=strtolower($label);
        $d['plan_'.$k]=compact('label','price','terms');
    }
    return $d;
}
add_action('add_meta_boxes_product',function($post){
    add_meta_box('wdh_release','Urbannexcart release and pricing',function($post){
        $p=wc_get_product($post->ID);
        if(!$p || !current_user_can('manage_woocommerce'))return;
        $src=wdh_source($p);
        $locked=!empty($src['file']) || !empty($src['runs']);
        wp_nonce_field('wdh_approve_'.$post->ID,'wdh_approval');
        echo '<style>#wdh_release fieldset{padding:15px;border:1px solid #ccd0d4;margin:15px 0}#wdh_release legend,#wdh_release summary{font-weight:bold}#wdh_release label{display:block;margin:10px 0}#wdh_release input:not([type=checkbox]){display:block;width:100%}#wdh_release summary{cursor:pointer;padding:10px 0}</style>';
        if(!$p->get_meta('_wdh_source')&&!$p->get_meta('_wdh_seller')){
            echo '<p><label><input name="wh_manage" type="checkbox" value="yes" '.checked($p->get_meta('_wdh_managed'),'yes',false).'> List this simple downloadable product in Urbannexcart</label></p><label>Urbannexcart category <select name="wh_category">';
            foreach(wdh_tags() as $cat)echo '<option '.selected($p->get_meta('_wdh_category'),$cat,false).'>'.esc_html($cat).'</option>';
            echo '</select></label>';
        }
        if($p->get_meta('_wdh_seller'))echo '<p>Seller account #'.absint($p->get_meta('_wdh_seller')).'</p>';
        echo '<p>Clear both public contact fields to use the store contact. Review consent before publication.</p>'.wdh_offer_fields($p,true);
        if($p->get_meta('_wdh_seller')){
            echo '<p>Confirm the same product, seller, price and payment destination in the marketplace. Paste the approved product UUID from its /marketplace/ URL.</p>';
            echo '<label>Marketplace product UUID<input name="uc_product" value="'.esc_attr($p->get_meta('_uc_product')).'" maxlength="36"></label><label><input type="checkbox" name="wdh_approved" value="yes" '.checked($p->get_meta('_wdh_approved'),'yes',false).'> Approve this marketplace link</label>';
        }
        elseif($locked)echo '<p>This sample project or AI credit preview cannot be sold. Create a separate paid edition.</p>';
        else echo '<p>Check files, rights, contact details and pricing. Set Simple, Virtual and Downloadable, attach the protected release and enter a price. Replace any sample claims before publishing.</p><label><input type="checkbox" name="wdh_approved" value="yes" '.checked($p->get_meta('_wdh_approved'),'yes',false).'> Approve for download sales</label>';
    },'product','normal','default');
});
add_action('woocommerce_admin_process_product_object',function($p){
    if(!current_user_can('manage_woocommerce') || !current_user_can('edit_post',$p->get_id()) || !wp_verify_nonce(wdh_text('wdh_approval'),'wdh_approve_'.$p->get_id()))return;
    if(!$p->get_meta('_wdh_source') && !$p->get_meta('_wdh_seller')){
        if(wdh_text('wh_manage')!=='yes'){
            if($p->get_meta('_wdh_managed')==='yes'){
                $p->delete_meta_data('_wdh_category');$p->delete_meta_data('_wdh_managed');$p->delete_meta_data('_wdh_approved');
            }
            return;
        }
        $p->update_meta_data('_wdh_managed','yes');
        $p->update_meta_data('_wdh_category',in_array(wdh_text('wh_category'),wdh_tags(),true)?wdh_text('wh_category'):'Digital products');
    }
    $d=wdh_read_offer(true);
    if(is_wp_error($d)){
        $p->update_meta_data('_wdh_approved','no');
        WC_Admin_Meta_Boxes::add_error($d->get_error_message().' Sales paused.');return;
    }
    foreach($d as $k=>$v)$p->update_meta_data('_wdh_'.$k,$v);
    if($p->get_meta('_wdh_seller'))$p->update_meta_data('_uc_product',strtolower(wdh_text('uc_product')));
    $p->set_sold_individually(true);
    $p->update_meta_data('_wdh_approved',wdh_text('wdh_approved')==='yes'?'yes':'no');
},20);
