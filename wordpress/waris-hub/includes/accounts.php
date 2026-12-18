<?php
defined('ABSPATH') || exit;
// Studio owns onboarding. The core customer account and passwords stay in WordPress.
function unc_token_key($token){
    return 'unc_verify_'.hash('sha256',$token);
}
function unc_can_join(){
    return get_option('unc_allow_join')==='yes' && wdh_page('studio');
}
function unc_studio_link(){
    return wdh_page('studio') ?: wc_get_page_permalink('myaccount');
}
function unc_studio_form(){
    $id=get_current_user_id();
    $edit=(bool)$id;
    $token=wdh_query('unc_verify');
    $email=$edit ? wp_get_current_user()->user_email : ($token ? get_transient(unc_token_key($token)) : '');
    $login=$edit?'':wdh_btn(wp_login_url(unc_studio_link()),'Sign in','fill');
    if(!$edit&&!unc_can_join())return $login.'<p>Registration is currently closed.</p>';
    wp_enqueue_script('unc-account',WDH_URL.'accounts.js',[],'4.0.0',true);
    $saved=$edit?get_user_meta($id,'_unc_profile',true):[];
    $selected=$edit?get_user_meta($id,'_unc_profession',false):[];
    $selected=array_map('strval',$selected);
    $type=$saved['kind']??(current_user_can('waris_sell')?'seller':'buyer');
    ob_start(); ?>
    <section class="unc-account"><?php echo $login; ?>
    <?php if(wdh_query('unc_sent'))echo '<p role="status">Check your email for the registration link. It expires in 20 minutes.</p>'; ?>
    <?php if(wdh_query('unc_saved'))echo '<p role="status">Profile saved.</p>'; ?>
    <form class="unc-fields" action="<?php echo esc_url(admin_url('admin-post.php')); ?>" method="post">
    <h2><?php echo $edit?'Professional profile':'Create account'; ?></h2>
    <input type="hidden" name="action" value="unc_identity"><?php wp_nonce_field('unc_identity'); ?>
    <?php if(!$email): ?>
        <p>Verify one email before choosing your account and professional roles.</p>
        <label>Email address<input name="email" type="email" autocomplete="email" required></label>
        <button class="wp-element-button">Send verification link</button>
    <?php else: ?>
        <input type="hidden" name="token" value="<?php echo esc_attr($token); ?>">
        <p><?php echo esc_html($email); ?></p>
        <label>Display name<input name="display" maxlength="70" required value="<?php echo esc_attr($edit?wp_get_current_user()->display_name:''); ?>"></label>
        <?php if(!$edit): ?><label>Username<input name="handle" autocomplete="username" pattern="[a-zA-Z][a-zA-Z0-9_]{3,23}" required></label><?php endif; ?>
        <label>Account type<select name="kind" <?php disabled($edit); ?>><?php foreach(['buyer'=>'Buyer','seller'=>'Seller / Creator','both'=>'Buyer + Seller'] as $k=>$v)echo '<option value="'.esc_attr($k).'" '.selected($type,$k,false).'>'.esc_html($v).'</option>'; ?></select></label>
        <label>Email type (optional)<select name="classification"><?php foreach([''=>'No preference','personal'=>'Personal email','organization'=>'Organization / business email'] as $k=>$v)echo '<option value="'.esc_attr($k).'" '.selected($saved['classification']??'',$k,false).'>'.esc_html($v).'</option>'; ?></select></label>
        <details><summary>Professional roles (required for sellers)</summary>
        <input aria-label="Search roles" type="search" placeholder="Search 35 roles">
        <div class="unc-choices"><?php foreach(wdh_data('professions') as $k=>$v)echo '<label><input type="checkbox" name="professions[]" value="'.absint($k).'" '.checked(in_array((string)$k,$selected,true),true,false).'> '.esc_html($v).'</label>'; ?></div>
        </details><output aria-live="polite"></output>
        <label>Other role (required for Other)<input name="other" maxlength="70" value="<?php echo esc_attr($saved['other']??''); ?>"></label>
        <label>Classification (optional)<select name="entity"><?php foreach(['','Individual','Freelancer','Agency','Company'] as $v)echo '<option value="'.esc_attr($v).'" '.selected($saved['entity']??'',$v,false).'>'.esc_html($v?:'Choose if applicable').'</option>'; ?></select></label>
        <label>Organization name (agency or company)<input name="organization" maxlength="100" value="<?php echo esc_attr($saved['organization']??''); ?>"></label>
        <?php if(!$edit): ?>
        <label>Password<input type="password" autocomplete="new-password" name="pwd" minlength="12" maxlength="128" required></label>
        <small>Use uppercase, lowercase, a number and a symbol.</small>
        <label>Confirm password<input type="password" autocomplete="new-password" name="confirm" required></label>
        <label><input type="checkbox" name="terms" value="yes" required> I agree to the <a href="<?php echo esc_url(wc_get_page_permalink('terms')); ?>">terms and seller rules</a> and <a href="<?php echo esc_url(get_privacy_policy_url()); ?>">privacy policy</a>.</label>
        <?php endif; ?>
        <button class="wp-element-button"><?php echo $edit?'Save profile':'Create account'; ?></button>
    <?php endif; ?>
    </form></section>
    <?php return ob_get_clean();
}
add_action('admin_post_nopriv_unc_identity','unc_save_identity');
add_action('admin_post_unc_identity','unc_save_identity');
function unc_save_identity(){
    check_admin_referer('unc_identity');
    $id=get_current_user_id();
    $token=wdh_text('token');
    $url=unc_studio_link();
    if(!$id&&!unc_can_join())wp_die('Registration is closed.');
    if(!$id&&!$token){
        $email=strtolower(wdh_text('email'));
        if(!is_email($email))wp_die('Enter a valid email address.');
        $rate='unc_rate_'.hash('sha256',$_SERVER['REMOTE_ADDR']??'unknown');
        $hits=(int)get_transient($rate);
        if($hits>=5)wp_die('Wait ten minutes before requesting another link.');
        set_transient($rate,$hits+1,600);
        if(!email_exists($email)){
            $link=bin2hex(random_bytes(32));
            set_transient(unc_token_key($link),$email,1200);
            if(!wp_mail($email,'Complete UrbanNexCart registration','Open within 20 minutes to continue. '.add_query_arg('unc_verify',$link,$url)))wp_die('Email delivery failed. Contact the site owner.');
        }
        wp_safe_redirect(add_query_arg('unc_sent',1,$url));exit;
    }
    $profile=$id?get_user_meta($id,'_unc_profile',true):[];
    $kind=$id?($profile['kind']??(current_user_can('waris_sell')?'seller':'buyer')):wdh_text('kind');
    $entity=wdh_text('entity'); $classification=wdh_text('classification');
    $organization=in_array($entity,['Agency','Company'],true)?wdh_text('organization'):'';
    $other=wdh_text('other');$display=wdh_text('display');
    $ids=$_POST['professions']??[];
    if(!in_array($kind,['buyer','seller','both'],true)||!in_array($entity,['','Individual','Freelancer','Agency','Company'],true)||!in_array($classification,['','personal','organization'],true))wp_die('Choose a valid account type and classification.');
    if(strlen($display)<2||strlen($display)>70||strlen($organization)>100||(in_array($entity,['Agency','Company'],true)&&strlen($organization)<2))wp_die('Check your name and organization.');
    if(!is_array($ids)||count($ids)>35||($kind!=='buyer'&&!$ids))wp_die('Choose your professional roles.');
    foreach($ids as $k)if(!is_string($k)||!isset(wdh_data('professions')[$k]))wp_die('Unknown professional role.');
    if(count($ids)!==count(array_unique($ids)))wp_die('Choose distinct roles.');
    if(!in_array('35',$ids,true))$other='';
    elseif(strlen($other)<2||strlen($other)>70)wp_die('Describe your other role.');
    if(!$id){
        $email=get_transient(unc_token_key($token));
        if(!$email||email_exists($email))wp_die('The link expired or the account exists. Return to Seller Studio.');
        $handle=strtolower(wdh_text('handle'));
        $pwd=wp_unslash($_POST['pwd']??'');
        if(!preg_match('/^[a-z][a-z0-9_]{3,23}$/D',$handle)||in_array($handle,['admin','administrator','support','moderator','urbannexcart'],true)||username_exists($handle))wp_die('Choose another username.');
        if(!is_string($pwd)||!preg_match('/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9\s]).{12,128}$/D',$pwd)||$pwd!==wp_unslash($_POST['confirm']??'')||wdh_text('terms')!=='yes')wp_die('Check password, confirmation and terms.');
        if(!delete_transient(unc_token_key($token)))wp_die('Request a new verification link.');
        $id=wp_insert_user(['user_login'=>$handle,'user_email'=>$email,'user_pass'=>$pwd,'display_name'=>$display,'role'=>'customer']);
        if(is_wp_error($id))wp_die('Account creation failed. Please retry.');
        update_user_meta($id,'_unc_verified_at',time());
        update_user_meta($id,'_unc_terms_at',time());
    }else{
        if(is_wp_error(wp_update_user(['ID'=>$id,'display_name'=>$display])))wp_die('Could not update your profile.');
    }
    update_user_meta($id,'_unc_profile',compact('kind','entity','organization','classification','other'));
    delete_user_meta($id,'_unc_profession');
    foreach($ids as $k)add_user_meta($id,'_unc_profession',$k);
    wp_safe_redirect(is_user_logged_in()?add_query_arg('unc_saved',1,$url):wp_login_url($url));exit;
}
add_action('edit_user_profile',function($user){
    if(!current_user_can('promote_users'))return;
    $p=get_user_meta($user->ID,'_unc_profile',true);
    if(!$p)return;
    echo '<h2>UrbanNexCart application</h2><p>'.esc_html($p['kind'].' · '.$p['organization']).'</p><ul>';
    foreach(get_user_meta($user->ID,'_unc_profession',false) as $k)echo '<li>'.esc_html($k==='35'?$p['other']:(wdh_data('professions')[$k]??'')).'</li>';
    echo '</ul><p>Only assign the UrbanNexCart Seller role after manual approval.</p>';
});
// One reserved display slot on ordinary published posts, subject to an external consent decision.
add_filter('the_content',function($html){
    static $rendered=false;
    if($rendered||is_admin()||is_feed()||!is_singular('post')||!in_the_loop()||!is_main_query()||post_password_required()||get_post_status()!=='publish')return $html;
    if(!defined('UNC_AD_CLIENT')||!defined('UNC_AD_SLOT')||!preg_match('/^ca-pub-\d{16}$/D',UNC_AD_CLIENT)||!preg_match('/^\d+$/D',UNC_AD_SLOT)||!apply_filters('unc_ads_consent',false))return $html;
    $rendered=true;
    return $html.'<aside aria-label="Advertisement"><small>Advertisement</small><script async crossorigin="anonymous" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='.esc_attr(UNC_AD_CLIENT).'"></script><ins class="adsbygoogle" style="display:block" data-ad-client="'.esc_attr(UNC_AD_CLIENT).'" data-ad-slot="'.esc_attr(UNC_AD_SLOT).'" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(window.adsbygoogle=window.adsbygoogle||[]).push({});</script></aside>';
},20);
