<?php
defined('ABSPATH') || exit;

function wdh_purchase_box($p,$x){
    ob_start(); ?>
    <section class="wh-buy">
    <?php echo wdh_seller_ui($x); ?>
    <?php if($p->get_meta('_wdh_seller')): ?>
        <?php if($direct=uc_market_product($p)): ?>
          <p>Pay this seller directly. Open the listing to see available Stripe, PayPal or transfer options and verify payment.</p>
          <?php echo wdh_btn($direct.'#purchase','Buy from seller','fill'); ?>
        <?php else: ?><p>Seller checkout is awaiting review. Do not transfer money for this listing.</p><?php endif; ?>
    <?php elseif($x['state']==='sale'):
        $methods=wdh_methods();
        if($methods && wc_get_page_id('checkout')>0): ?>
        <form method="post" class="wh-plans" action="<?php echo esc_url(get_permalink($p->get_id())); ?>">
            <?php wp_nonce_field('wdh_buy_'.$p->get_id(),'wdh_token',false); ?>
            <input type="hidden" name="wdh_buy" value="<?php echo absint($p->get_id()); ?>">
            <fieldset><legend>Choose your plan</legend>
            <?php foreach(wdh_plans($p) as $key=>$plan):
                $price=wc_price(wc_get_price_to_display($p,['price'=>(float)$plan['price']]));
                ?>
                <label class="wh-plan">
                    <input type="radio" required name="wdh_plan" value="<?php echo esc_attr($key); ?>" <?php checked($key,'base'); ?>>
                    <span><b><?php echo esc_html($plan['label']); ?></b><small><?php echo esc_html($plan['terms']); ?></small></span>
                    <strong><?php echo wp_kses_post($price); ?></strong>
                </label>
            <?php endforeach; ?>
            </fieldset>
            <button class="wp-element-button wh-next" type="submit">Continue to checkout <span aria-hidden="true">→</span></button>
            <p class="wh-note">One-time payment · <?php echo esc_html(implode(' or ',array_values($methods))); ?>. Review your full cart at checkout.</p>
        </form>
        <?php else: ?><p class="wh-status">Checkout is paused. Contact the store for availability.</p><?php endif; ?>
    <?php elseif($x['state']==='preview'): ?><p class="wh-status">Preview only · <?php echo esc_html(wp_strip_all_tags($p->get_price_html())); ?></p>
    <?php else: ?><p class="wh-status">Sales are paused for this product.</p><?php endif; ?>
    </section>
    <?php return ob_get_clean();
}
add_filter('template_include',function($template){
    if(!wdh_active() || !is_singular('product') || is_embed() || post_password_required())return $template;
    $p=wc_get_product(get_queried_object_id());
    return wdh_managed($p) ? WDH_DIR.'includes/product.php':$template;
},99);
add_filter('woocommerce_loop_add_to_cart_link',function($html,$p){
    return wdh_managed($p)?'<a class="button wp-element-button" href="'.esc_url($p->get_permalink()).'">'.($p->is_purchasable()?'Choose a plan':'View product').'</a>':$html;
},30,2);

function wdh_plan_stamp($p,$key){
    $plan=wdh_plans($p)[$key]??null;
    return $plan ? hash('sha256',wp_json_encode([$p->get_id(),$key,$plan,$p->get_meta('_wdh_seller'),$p->get_meta('_wdh_public_name')])):'';
}
// Native cart or Store API additions without a selected plan must not bypass the form.
add_filter('woocommerce_add_to_cart_validation',function($pass,$id){
    if(!wdh_managed(wc_get_product($id)))return $pass;
    wc_add_notice('Open the product and choose a plan first.','error');
    return false;
},30,2);
add_action('template_redirect',function(){
    if(!wdh_active() || !is_singular('product') || !isset($_POST['wdh_buy']))return;
    $id=absint(wdh_text('wdh_buy'));
    if(!$id || $id!==get_queried_object_id() || post_password_required() || !wp_verify_nonce(wdh_text('wdh_token'),'wdh_buy_'.$id))
        wp_die('Reload this product before selecting a plan.','Checkout',['response'=>403]);
    $p=wc_get_product($id); $key=wdh_text('wdh_plan');
    if(!wdh_managed($p) || !$p->is_purchasable() || !$p->is_in_stock() || !wdh_methods() || !isset(wdh_plans($p)[$key]) || !WC()->cart)
        wp_die('This plan is unavailable. Please reload the product.','Checkout',['response'=>400,'back_link'=>true]);
    $stamp=wdh_plan_stamp($p,$key);
    $old=[];
    foreach(WC()->cart->get_cart() as $k=>$line){
        if((int)$line['product_id']!==$id)continue;
        if(($line['wdh_stamp']??'')===$stamp){wp_safe_redirect(wc_get_checkout_url());exit;}
        $old[]=$k;
    }
    // WooCommerce's programmatic cart method is used only after the checks above.
    foreach($old as $k) WC()->cart->remove_cart_item($k);
    $added=WC()->cart->add_to_cart($id,1,0,[],['wdh_key'=>$key,'wdh_stamp'=>$stamp]);
    if(!$added)foreach($old as $k) WC()->cart->restore_cart_item($k);
    wp_safe_redirect($added?wc_get_checkout_url():$p->get_permalink());exit;
},7);

function wdh_current_plan($line){
    $p=$line['data']??false;$key=$line['wdh_key']??'';
    if(!wdh_managed($p) || !$p->is_purchasable() || !$p->is_in_stock() || (int)$line['quantity']!==1 || !$key || empty($line['wdh_stamp']) || !hash_equals(wdh_plan_stamp($p,$key),$line['wdh_stamp']))return null;
    return wdh_plans($p)[$key]??null;
}
add_action('woocommerce_before_calculate_totals',function($cart){
    foreach($cart->get_cart() as $k=>$line){
        if(empty($line['wdh_key']))continue;
        // Read the original Woo price even if totals have been calculated more than once.
        $fresh=wc_get_product($line['product_id']);
        if(!$fresh)continue;
        $line['data']=$fresh;
        $plan=wdh_current_plan($line);
        if(!$plan)continue;
        $cart->cart_contents[$k]['data']->set_price($plan['price']);
    }
},50);
// A fresh product is required for a stable hash after the selected price has been applied.
function wdh_cart_plan($line){
    if(empty($line['wdh_key']) && !wdh_managed($line['data']??false))return false;
    $line['data']=wc_get_product($line['product_id']);
    return wdh_current_plan($line);
}
add_action('woocommerce_check_cart_items',function(){
    if(!WC()->cart)return;
    $seen=[];
    foreach(WC()->cart->get_cart() as $line){
        $plan=wdh_cart_plan($line);
        if($plan===false)continue;
        $id=$line['product_id'];
        if(!$plan || isset($seen[$id])){
            $msg='A plan has changed or is unavailable. Remove the item and choose a plan again.';
            if(!wc_has_notice($msg,'error'))wc_add_notice($msg,'error');
        }
        $seen[$id]=true;
    }
});
add_filter('woocommerce_get_item_data',function($data,$line){
    $plan=wdh_cart_plan($line);
    if($plan)$data[]=['key'=>'Plan','value'=>esc_html($plan['label'])];
    return $data;
},10,2);
add_action('woocommerce_checkout_create_order_line_item',function($item,$key,$line,$order){
    $plan=wdh_cart_plan($line);
    if($plan===false)return;
    if(!$plan || abs((float)$line['data']->get_price()-(float)$plan['price'])>0.00001)
        throw new Exception('The selected plan changed. Return to the product and choose it again.');
    $item->add_meta_data('Plan',$plan['label'],true);
    $item->add_meta_data('Terms',$plan['terms'],true);
    $item->add_meta_data('Seller',wdh_contact($line['data'])['seller'],true);
    $item->add_meta_data('_wdh_selected',$line['wdh_key'],true);
    $item->add_meta_data('_wdh_stamp',$line['wdh_stamp'],true);
},10,4);
function wdh_is_order($order){
    if(!$order || !is_a($order,'WC_Order'))return false;
    foreach($order->get_items() as $item)if($item->get_meta('_wdh_selected'))return true;
    return false;
}
function wdh_check_paid_order($order){
    if(!wdh_is_order($order))return;
    if($order->get_currency()!=='PKR' || (float)$order->get_total()<=0 || !isset(wdh_methods()[$order->get_payment_method()]))
        throw new Exception('Choose an available payment method for a positive PKR total.');
    foreach($order->get_items() as $line){
        $key=$line->get_meta('_wdh_selected');
        if(!$key)continue;
        $p=$line->get_product();
        if(!wdh_managed($p) || !$p->is_purchasable() || (int)$line->get_quantity()!==1 || !$line->get_meta('_wdh_stamp') || !hash_equals(wdh_plan_stamp($p,$key),$line->get_meta('_wdh_stamp')))
            throw new Exception('A product or plan changed. Return to the store and choose it again.');
    }
}
add_action('woocommerce_checkout_create_order','wdh_check_paid_order',90);
add_action('woocommerce_store_api_checkout_order_processed','wdh_check_paid_order',5);
add_action('woocommerce_before_pay_action',function($order){
    if(!wdh_is_order($order))return;
    $check=clone $order;
    $check->set_payment_method(wdh_text('payment_method'));
    try{wdh_check_paid_order($check);}
    catch(Exception $e){wc_add_notice($e->getMessage(),'error');wp_safe_redirect(wc_get_cart_url());exit;}
},5);

// Keep order IDs, billing details and transaction references out of public chat URLs.
add_action('woocommerce_order_item_meta_end',function($item_id,$item,$order,$plain){
    if($plain || !is_a($item,'WC_Order_Item_Product') || !$item->get_meta('_wdh_selected') || !function_exists('is_account_page') || !(is_account_page() || is_order_received_page()))return;
    $p=$item->get_product();
    if(!wdh_managed($p) || $p->get_status()!=='publish')return;
    $x=wdh_contact($p);
    if($x['direct'] && $x['seller']===$item->get_meta('Seller')){
        echo '<p><a rel="noopener noreferrer nofollow" target="_blank" href="'.esc_url($x['whatsapp']).'">Ask '.esc_html($x['seller']).' on WhatsApp</a></p>';
    }
},10,4);
