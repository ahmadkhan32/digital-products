<?php
defined('ABSPATH') || exit;

function wdh_proof_table(){
    global $wpdb;
    return $wpdb->prefix.'wdh_transfer_proofs';
}
function wdh_install_proofs(){
    global $wpdb;
    $table=wdh_proof_table();
    require_once ABSPATH.'wp-admin/includes/upgrade.php';
    dbDelta("CREATE TABLE $table (
        order_id bigint(20) unsigned NOT NULL,
        reference_hash char(64) DEFAULT NULL,
        state varchar(16) NOT NULL,
        revision char(32) NOT NULL,
        payload longtext NOT NULL,
        updated_at datetime NOT NULL,
        PRIMARY KEY  (order_id),
        UNIQUE KEY reference_hash (reference_hash),
        KEY status_time (state,updated_at)
    ) ".$wpdb->get_charset_collate().';');
    if($wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s',$wpdb->esc_like($table)))===$table)update_option('wdh_proof_version','2.0',false);
    if(!wp_next_scheduled('wdh_purge_proofs'))wp_schedule_event(time()+DAY_IN_SECONDS,'daily','wdh_purge_proofs');
}
function wdh_proof_ready(){
    return get_option('wdh_proof_version')==='2.0' && function_exists('imagecreatefromstring') && function_exists('imagejpeg') && function_exists('openssl_encrypt') && in_array('aes-256-gcm',openssl_get_cipher_methods(),true);
}
function wdh_proof_get($id,$full=false){
    global $wpdb;
    $fields=$full?'*':'order_id,state,revision,updated_at';
    return $wpdb->get_row($wpdb->prepare("SELECT $fields FROM ".wdh_proof_table().' WHERE order_id=%d',$id),ARRAY_A);
}
function wdh_proof_secret(){
    return hash_hkdf('sha256',wp_salt('secure_auth'),32,'waris-proof-v2/'.get_current_blog_id());
}
function wdh_seal($data,$id){
    $iv=random_bytes(12);
    $cipher=openssl_encrypt(wp_json_encode($data),'aes-256-gcm',wdh_proof_secret(),OPENSSL_RAW_DATA,$iv,$tag,'order:'.$id,16);
    if($cipher===false)return false;
    return base64_encode($iv.$tag.$cipher);
}
function wdh_unseal($row){
    $raw=base64_decode($row['payload']??'',true);
    if(!$raw || strlen($raw)<=28)return false;
    $plain=openssl_decrypt(substr($raw,28),'aes-256-gcm',wdh_proof_secret(),OPENSSL_RAW_DATA,substr($raw,0,12),substr($raw,12,16),'order:'.$row['order_id']);
    return $plain?json_decode($plain,true):false;
}
function wdh_is_transfer($order){
    return wdh_is_order($order) && $order->get_payment_method()==='bacs' && $order->get_currency()==='PKR' && $order->has_status('on-hold') && (float)$order->get_total()>0;
}
function wdh_proof_link($order){
    return ($order->get_customer_id()?$order->get_view_order_url():$order->get_checkout_order_received_url()).'#waris-transfer';
}
function wdh_buyer_allowed($order,$key){
    if($order->get_customer_id())return get_current_user_id()===(int)$order->get_customer_id();
    return $key!=='' && hash_equals($order->get_order_key(),$key);
}
function wdh_show_proof($id){
    static $seen=[];
    $id=absint($id);
    $order=wc_get_order($id);
    if(!wdh_is_transfer($order) || isset($seen[$id]) || !wdh_buyer_allowed($order,wdh_query('key')))return;
    $seen[$id]=true;
    $row=wdh_proof_get($id);
    $status=$row['state']??'';
    $revision=$row['revision']??'new';
    echo '<section class="wdh wh-proof" id="waris-transfer"><p class="wdh-kicker">Bank transfer · Order #'.esc_html($order->get_order_number()).'</p>';
    if(in_array($status,['pending','checking','verified'],true)){
        echo '<h2>Payment slip received</h2><p role="status">Your payment is under review. Please do not transfer the money again. We will email you after confirmation.</p></section>';return;
    }
    if(!wdh_proof_ready()){echo '<p>Slip upload is temporarily unavailable. Contact the store about your order before making a transfer.</p></section>';return;}
    if($status==='rejected')echo '<p class="wh-status">The store requested a correction. Check your email, then send a new slip for the same order.</p>';
    if(function_exists('is_view_order_page') && is_view_order_page()){
        echo '<details><summary>View bank instructions</summary>';
        do_action('woocommerce_thankyou_bacs',$id);
        echo '</details>';
    }
    ?>
    <h2>Submit your payment slip</h2>
    <p>Transfer <strong><?php echo wp_kses_post($order->get_formatted_order_total()); ?></strong> to the store account in your order instructions. Use the order number as your reference. The store will check the deposit before releasing your files.</p>
    <form class="wdh-form" method="post" enctype="multipart/form-data" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
        <input type="hidden" name="action" value="wdh_submit_proof">
        <input type="hidden" name="order_id" value="<?php echo $id; ?>">
        <input type="hidden" name="revision" value="<?php echo esc_attr($revision); ?>">
        <?php if(!$order->get_customer_id()): ?><input type="hidden" name="order_key" value="<?php echo esc_attr($order->get_order_key()); ?>"><?php endif; ?>
        <?php wp_nonce_field('wdh_submit_'.$id.'_'.$revision,'wdh_proof_nonce',false); ?>
        <div class="wh-fields">
            <label>Sender’s full name<input name="sender" type="text" autocomplete="name" maxlength="90" required></label>
            <label>Checkout email<input name="email" type="email" autocomplete="email" required></label>
            <label>Sending bank<input name="bank" type="text" maxlength="75" required></label>
            <label>Transaction ID<input name="reference" type="text" minlength="4" maxlength="64" required placeholder="Bank reference number"></label>
            <label>Transfer date<input name="transfer_date" type="date" max="<?php echo esc_attr(current_time('Y-m-d')); ?>" required></label>
            <label>Amount paid (PKR)<input name="paid" type="number" min="0.01" step="0.01" inputmode="decimal" required></label>
        </div>
        <label>Payment slip<input name="slip" type="file" accept="image/jpeg,image/png,image/webp" required></label>
        <small>JPG, PNG or WebP, up to 2 MB and 8 megapixels. Crop out balances and unrelated transactions. Never share a PIN, password or verification code.</small>
        <label><input type="checkbox" name="permission" value="yes" required> I confirm the details and authorize the store to check my transfer.</label>
        <button type="submit" class="wp-element-button wh-next">Send slip for review →</button>
    </form></section>
    <?php
}
add_action('woocommerce_thankyou','wdh_show_proof',25);
add_action('woocommerce_view_order','wdh_show_proof',22);
add_action('woocommerce_email_after_order_table',function($order,$to_admin,$plain){
    if($to_admin || !wdh_is_transfer($order))return;
    $url=wdh_proof_link($order);
    echo $plain?"\nUpload your payment slip or check its status at ".$url."\n":'<p><a href="'.esc_url($url).'">Upload payment slip or check its status</a></p>';
},20,3);
function wdh_transfer_error($msg,$code=400){
    wp_die(esc_html($msg),'Bank transfer',['response'=>$code,'back_link'=>true]);
}
function wdh_read_slip(){
    $f=$_FILES['slip']??[];
    if(($f['error']??1)!==UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name']) || filesize($f['tmp_name'])>2097152)
        wdh_transfer_error('Attach a JPG, PNG or WebP up to 2 MB.');
    $info=wp_getimagesize($f['tmp_name']);
    if(!$info || !in_array($info['mime'],['image/jpeg','image/png','image/webp'],true) || $info[0]*$info[1]>8000000 || min($info[0],$info[1])<40)
        wdh_transfer_error('Choose a readable JPG, PNG or WebP image up to 8 megapixels.');
    $img=@imagecreatefromstring(file_get_contents($f['tmp_name']));
    if(!$img)wdh_transfer_error('The image cannot be read. Please upload a JPG or PNG.');
    // Render onto white, constrain memory and discard metadata and original bytes.
    $scale=min(1,2000/max($info[0],$info[1]));
    $w=max(1,(int)round($info[0]*$scale));$h=max(1,(int)round($info[1]*$scale));
    $canvas=imagecreatetruecolor($w,$h);
    imagefill($canvas,0,0,imagecolorallocate($canvas,255,255,255));
    imagecopyresampled($canvas,$img,0,0,0,0,$w,$h,$info[0],$info[1]);
    ob_start();imagejpeg($canvas,null,88);$jpeg=ob_get_clean();
    if(!$jpeg || strlen($jpeg)>2097152)wdh_transfer_error('Crop or compress this image and try again.');
    return base64_encode($jpeg);
}
function wdh_submit_proof(){
    global $wpdb;
    if(!wdh_active() || !wdh_proof_ready())wdh_transfer_error('Payment uploads are temporarily unavailable.',503);
    $id=absint(wdh_text('order_id'));
    $order=wc_get_order($id);
    if(!wdh_is_transfer($order) || !wdh_buyer_allowed($order,wdh_text('order_key')))wdh_transfer_error('This order is unavailable for payment uploads.',403);
    $row=wdh_proof_get($id);$rev=$row['revision']??'new';
    if($row && $row['state']!=='rejected')wdh_transfer_error('A slip has already been submitted. Reload the order.',409);
    if(!wp_verify_nonce(wdh_text('wdh_proof_nonce'),'wdh_submit_'.$id.'_'.$rev) || wdh_text('revision')!==$rev)
        wdh_transfer_error('Reload the order and try again.',403);
    $email=wdh_text('email');
    if(!is_email($email) || strcasecmp($email,$order->get_billing_email())!==0)wdh_transfer_error('Enter the same email address you used at checkout.',403);
    $sender=wdh_text('sender');$bank=wdh_text('bank');$reference=strtoupper(wdh_text('reference'));$date=wdh_text('transfer_date');$paid=wdh_text('paid');
    if(!$sender || !$bank || strlen($sender)>360 || strlen($bank)>300 || wdh_text('permission')!=='yes')wdh_transfer_error('Complete the sender, bank and confirmation fields.');
    $ref=preg_replace('/[^A-Z0-9]/','',$reference);
    if(!preg_match('~^[A-Z0-9 ./_-]{4,64}$~D',$reference) || strlen($ref)<4)wdh_transfer_error('Enter a bank transaction reference with at least four letters or digits.');
    $d=DateTimeImmutable::createFromFormat('!Y-m-d',$date,wp_timezone());
    if(!$d || $d->format('Y-m-d')!==$date || $date>current_time('Y-m-d') || $date<'2000-01-01')wdh_transfer_error('Enter a valid transfer date that is not in the future.');
    if(!preg_match('/^[0-9]{1,10}(\.[0-9]{1,2})?$/D',$paid) || wc_format_decimal($paid,2)!==wc_format_decimal($order->get_total(),2))wdh_transfer_error('The amount must match the full order total in PKR. Contact the store if you sent another amount.');
    $image=wdh_read_slip();
    $payload=wdh_seal(compact('sender','bank','reference','date','paid','image'),$id);
    if(!$payload)wdh_transfer_error('The slip could not be protected. Please contact support.',503);
    $values=['state'=>'pending','revision'=>bin2hex(random_bytes(16)),'updated_at'=>gmdate('Y-m-d H:i:s'),'reference_hash'=>hash_hmac('sha256',$ref,wdh_proof_secret()),'payload'=>$payload];
    $old=$wpdb->suppress_errors();
    $ok=$row?$wpdb->update(wdh_proof_table(),$values,['order_id'=>$id,'state'=>'rejected','revision'=>$rev]):$wpdb->insert(wdh_proof_table(),['order_id'=>$id]+$values);
    $wpdb->suppress_errors($old);
    if($ok!==1)wdh_transfer_error('This slip could not be saved. Check for a duplicate reference or submission and contact the store before paying again.',409);
    $order->add_order_note('A private transfer slip is awaiting review. Check the actual bank deposit before confirming.');
    wp_mail(get_option('admin_email'),'Bank transfer review for order #'.$order->get_order_number(),'Review the transfer in WordPress: '.admin_url('admin.php?page=wdh-slips&order_id='.$id));
    wp_safe_redirect(wdh_proof_link($order),303);exit;
}
add_action('admin_post_wdh_submit_proof','wdh_submit_proof');
add_action('admin_post_nopriv_wdh_submit_proof','wdh_submit_proof');
add_action('wdh_purge_proofs',function(){
    global $wpdb;
    $table=wdh_proof_table();
    $limit=gmdate('Y-m-d H:i:s',time()-30*DAY_IN_SECONDS);
    $wpdb->query($wpdb->prepare("UPDATE $table SET payload='' WHERE state IN ('verified','rejected','closed') AND updated_at<%s AND payload<>''",$limit));
});
add_action('woocommerce_order_status_changed',function($id,$from,$to){
    if(!in_array($to,['cancelled','failed','refunded','completed','processing'],true))return;
    global $wpdb;
    $wpdb->update(wdh_proof_table(),['state'=>'closed','updated_at'=>gmdate('Y-m-d H:i:s')],['order_id'=>$id,'state'=>'pending']);
},10,3);
add_action('woocommerce_before_delete_order',function($id){
    global $wpdb;
    $wpdb->delete(wdh_proof_table(),['order_id'=>absint($id)]);
});
