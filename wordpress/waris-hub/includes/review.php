<?php
defined('ABSPATH') || exit;
add_action('admin_menu',function(){
    add_submenu_page('waris-hub','Bank transfer reviews','Payment slips','manage_woocommerce','wdh-slips','wdh_reviews');
    add_submenu_page('woocommerce','Bank transfer reviews','Urbannexcart payment slips','manage_woocommerce','wdh-slips','wdh_reviews');
},20);
function wdh_review_url($id=0){
    return admin_url('admin.php?page=wdh-slips'.($id?'&order_id='.absint($id):''));
}
function wdh_manager($order){
    return $order && current_user_can('manage_woocommerce') && current_user_can('edit_shop_order',$order->get_id());
}
add_action('woocommerce_admin_order_data_after_order_details',function($order){
    if(wdh_manager($order) && wdh_is_order($order) && $order->get_payment_method()==='bacs'){
        $row=wdh_proof_get($order->get_id());
        echo '<p class="form-field form-field-wide">Payment slip · '.esc_html($row['state']??'awaiting upload').' ';
        if($row)echo '<a href="'.esc_url(wdh_review_url($order->get_id())).'">View review</a>';
        echo '</p>';
    }
});
function wdh_reviews(){
    global $wpdb;
    if(!wdh_active() || !current_user_can('manage_woocommerce'))return;
    nocache_headers();
    $id=absint(wdh_query('order_id'));
    echo '<div class="wrap"><h1>Bank transfer reviews</h1>';
    if(wdh_query('done'))echo '<div class="notice notice-success"><p>Review saved. Check the order notes and delivery status.</p></div>';
    if(!$id){
        $page=max(1,absint(wdh_query('pg')));
        $rows=$wpdb->get_results($wpdb->prepare("SELECT order_id,state,updated_at FROM ".wdh_proof_table()." ORDER BY CASE WHEN state='pending' THEN 0 ELSE 1 END, updated_at DESC,order_id DESC LIMIT 31 OFFSET %d",($page-1)*30),ARRAY_A);
        echo '<p>Pending slips appear first. Verify the settled amount and unique transaction reference on your own bank statement before approving.</p><table class="widefat striped"><thead><tr><th>Order</th><th>Order total</th><th>Slip status</th><th>Updated (UTC)</th><th>Action</th></tr></thead><tbody>';
        if(!$rows)echo '<tr><td colspan="5">No payment slips yet.</td></tr>';
        foreach(array_slice($rows,0,30) as $row){
            $order=wc_get_order($row['order_id']);if(!wdh_manager($order))continue;
            echo '<tr><td>#'.esc_html($order->get_order_number()).'</td><td>'.wp_kses_post($order->get_formatted_order_total()).'</td><td>'.esc_html(ucfirst($row['state'])).'</td><td>'.esc_html($row['updated_at']).'</td><td><a href="'.esc_url(wdh_review_url($row['order_id'])).'">Review</a></td></tr>';
        }
        echo '</tbody></table><p>';
        if($page>1)echo '<a href="'.esc_url(add_query_arg('pg',$page-1,wdh_review_url())).'">Previous</a> ';
        if(count($rows)>30)echo '<a href="'.esc_url(add_query_arg('pg',$page+1,wdh_review_url())).'">Next</a>';
        echo '</p></div>';return;
    }
    $order=wc_get_order($id);
    if(!wdh_manager($order))wp_die('Order access required.','',['response'=>403]);
    $row=wdh_proof_get($id,true);
    echo '<p><a href="'.esc_url(wdh_review_url()).'">← All slips</a> · <a href="'.esc_url($order->get_edit_order_url()).'">Open WooCommerce order #'.esc_html($order->get_order_number()).'</a></p>';
    if(!$row){echo '<p>No slip received.</p></div>';return;}
    $data=wdh_unseal($row);
    if(!$data){echo '<p>Slip removed after retention or unreadable. Check saved salts and order notes. Reconcile with the bank.</p></div>';return;}
    echo '<div class="card" style="max-width:760px"><h2>'.esc_html(ucfirst($row['state'])).' · '.wp_kses_post($order->get_formatted_order_total()).'</h2>';
    foreach(['sender'=>'Sender','bank'=>'Sending bank','date'=>'Transfer date','reference'=>'Bank reference','paid'=>'Reported PKR'] as $k=>$label)
        echo '<p><b>'.$label.'</b> &nbsp; '.esc_html($data[$k]).'</p>';
    $url=wp_nonce_url(admin_url('admin-post.php?action=wdh_view_slip&order_id='.$id),'wdh_image_'.$id.'_'.$row['revision']);
    echo '<p><a class="button" target="_blank" rel="noopener noreferrer" href="'.esc_url($url).'">View private slip</a></p>';
    if($row['state']==='pending' && wdh_is_transfer($order)){
        echo '<form method="post" action="'.esc_url(admin_url('admin-post.php')).'"><input type="hidden" name="action" value="wdh_decide"><input type="hidden" name="order_id" value="'.$id.'">';
        wp_nonce_field('wdh_decide_'.$id.'_'.$row['revision']);
        echo '<hr><p><label><input type="checkbox" name="settled" value="yes"> I matched the cleared deposit, amount, date and unused reference in the bank statement.</label></p><button class="button button-primary" name="decision" value="verify">Confirm payment and release order</button>';
        echo '<hr><label>Reason for requesting a correction <select name="reason"><option value="unclear">The slip is unreadable.</option><option value="reference">The bank reference could not be matched.</option><option value="amount">The amount differs from the order total.</option></select></label> <button class="button" name="decision" value="reject">Request new slip</button></form>';
    }
    echo '</div></div>';
}
add_action('admin_post_wdh_view_slip',function(){
    if(!wdh_active() || !current_user_can('manage_woocommerce'))wdh_transfer_error('Store staff only.',403);
    $id=absint(wdh_query('order_id'));$order=wc_get_order($id);
    if(!wdh_manager($order))wdh_transfer_error('Order unavailable.',403);
    $row=wdh_proof_get($id,true);
    if(!$row)wdh_transfer_error('Slip unavailable.',404);
    check_admin_referer('wdh_image_'.$id.'_'.$row['revision']);
    $d=wdh_unseal($row);
    if(!$d)wdh_transfer_error('Slip unavailable.',404);
    nocache_headers();
    header('Content-Type: image/jpeg');
    header('X-Content-Type-Options: nosniff');
    header('Content-Disposition: inline; filename="transfer.jpg"');
    header('Cache-Control: private, no-store, max-age=0');
    header('Referrer-Policy: no-referrer');
    header("Content-Security-Policy: default-src 'none'; sandbox");
    echo base64_decode($d['image'],true);exit;
});
add_action('admin_post_wdh_decide',function(){
    global $wpdb;
    if(!wdh_active() || !current_user_can('manage_woocommerce'))wdh_transfer_error('Store staff only.',403);
    $id=absint(wdh_text('order_id'));$order=wc_get_order($id);
    if(!wdh_manager($order) || !wdh_is_transfer($order))wdh_transfer_error('Order is unavailable for review.',403);
    $row=wdh_proof_get($id,true);
    if(!$row || $row['state']!=='pending')wdh_transfer_error('This slip has already been reviewed.',409);
    check_admin_referer('wdh_decide_'.$id.'_'.$row['revision']);
    $d=wdh_unseal($row);
    $decision=wdh_text('decision');
    if(!$d || !in_array($decision,['verify','reject'],true))wdh_transfer_error('Unable to review this submission.');
    $verify=$decision==='verify';
    if($verify && (wdh_text('settled')!=='yes' || wc_format_decimal($order->get_total(),2)!==wc_format_decimal($d['paid'],2)))
        wdh_transfer_error('Match the bank deposit and confirm the exact order amount first.');
    $table=wdh_proof_table();
    $claimed=$wpdb->update($table,['state'=>'checking'],['order_id'=>$id,'state'=>'pending','revision'=>$row['revision']]);
    if($claimed!==1)wdh_transfer_error('Someone else is reviewing this payment.',409);
    $now=gmdate('Y-m-d H:i:s');
    if($verify){
        $order=wc_get_order($id);
        if(!wdh_is_transfer($order) || wc_format_decimal($order->get_total(),2)!==wc_format_decimal($d['paid'],2) || !$order->payment_complete() || !$order->is_paid()){
            $wpdb->update($table,['state'=>'pending'],['order_id'=>$id,'state'=>'checking']);
            wdh_transfer_error('Payment could not be completed. Review the order, payment record and logs.',409);
        }
        $saved=$wpdb->update($table,['state'=>'verified','updated_at'=>$now],['order_id'=>$id,'state'=>'checking']);
        $order->add_order_note('Bank deposit confirmed by store staff after reconciliation. Slip reviewed.',false,true);
    }else{
        $reasons=['unclear'=>'The slip is unreadable.','reference'=>'The bank reference could not be matched.','amount'=>'The amount differs from the order total.'];
        $saved=$wpdb->update($table,['state'=>'rejected','reference_hash'=>null,'updated_at'=>$now],['order_id'=>$id,'state'=>'checking']);
        if($saved===1){
            $order->add_order_note('A new payment slip is needed. '.($reasons[wdh_text('reason')]??$reasons['unclear']).' Do not send another transfer. Check your order and upload a corrected slip at '.wdh_proof_link($order),true,true);
        }
    }
    if($saved!==1)wdh_transfer_error('Check the order before taking further action. The review status could not be saved.',500);
    wp_safe_redirect(add_query_arg('done',1,wdh_review_url()),303);exit;
});
